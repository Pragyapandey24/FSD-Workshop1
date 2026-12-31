import { NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured } from "@/lib/db";
import { createScenario, listScenarios } from "@/lib/scenarios-repo";
import type { CloudServiceModelId } from "@/config/abes-cloud";
import {
  evaluateCloudAdvisor,
  validateAdvisorInput,
  type AdvisorFormState,
} from "@/utils/advisor-engine";

export const dynamic = "force-dynamic";

const ALLOWED_SERVICE_MODELS = new Set<CloudServiceModelId>([
  "iaas",
  "paas",
  "saas",
]);

function handleDbError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { code: error.code, error: error.message },
      { status: 503 },
    );
  }
  console.error("[/api/scenarios] Database operation failed");
  return NextResponse.json(
    {
      code: "DB_ERROR",
      error:
        "Unable to complete database operation. Verify your Neon PostgreSQL DATABASE_URL and network access.",
    },
    { status: 500 },
  );
}

/**
 * GET /api/scenarios
 * Lists saved workload scenarios from Neon PostgreSQL.
 * Optional query params: q (search text), serviceModel (iaas|paas|saas|all)
 */
export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return handleDbError(new DatabaseNotConfiguredError());
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q") ?? "";
    const rawModel = (searchParams.get("serviceModel") ?? "all").toLowerCase();

    const serviceModel = ALLOWED_SERVICE_MODELS.has(
      rawModel as CloudServiceModelId,
    )
      ? (rawModel as CloudServiceModelId)
      : "all";

    const scenarios = await listScenarios({ query, serviceModel });
    return NextResponse.json(
      { scenarios, count: scenarios.length },
      { status: 200 },
    );
  } catch (error) {
    return handleDbError(error);
  }
}

/**
 * POST /api/scenarios
 * Validates all 7 Cloud Advisor inputs server-side, recomputes the
 * deterministic recommendation, and persists the scenario to Neon PostgreSQL.
 */
export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return handleDbError(new DatabaseNotConfiguredError());
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  if (rawName.length < 2 || rawName.length > 120) {
    return NextResponse.json(
      { error: "Scenario name must be between 2 and 120 characters." },
      { status: 400 },
    );
  }

  const rawNotes = typeof body.notes === "string" ? body.notes.trim() : "";
  if (rawNotes.length > 500) {
    return NextResponse.json(
      { error: "Notes cannot exceed 500 characters." },
      { status: 400 },
    );
  }

  const rawInputs = (body.inputs ?? {}) as Record<string, unknown>;
  const formState: AdvisorFormState = {
    applicationType:
      typeof rawInputs.applicationType === "string"
        ? (rawInputs.applicationType as AdvisorFormState["applicationType"])
        : "",
    expectedTraffic:
      typeof rawInputs.expectedTraffic === "string"
        ? (rawInputs.expectedTraffic as AdvisorFormState["expectedTraffic"])
        : "",
    monthlyBudgetInr:
      rawInputs.monthlyBudgetInr !== undefined &&
      rawInputs.monthlyBudgetInr !== null
        ? String(rawInputs.monthlyBudgetInr)
        : "",
    controlRequirement:
      typeof rawInputs.controlRequirement === "string"
        ? (rawInputs.controlRequirement as AdvisorFormState["controlRequirement"])
        : "",
    maintenancePreference:
      typeof rawInputs.maintenancePreference === "string"
        ? (rawInputs.maintenancePreference as AdvisorFormState["maintenancePreference"])
        : "",
    dataSecurity:
      typeof rawInputs.dataSecurity === "string"
        ? (rawInputs.dataSecurity as AdvisorFormState["dataSecurity"])
        : "",
    workloadVariability:
      typeof rawInputs.workloadVariability === "string"
        ? (rawInputs.workloadVariability as AdvisorFormState["workloadVariability"])
        : "",
  };

  const validation = validateAdvisorInput(formState);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      {
        error: "All seven Cloud Advisor questionnaire inputs must be valid.",
        fieldErrors: validation.errors,
      },
      { status: 400 },
    );
  }

  try {
    // Recompute deterministically on the server so persisted outputs match inputs.
    const recommendation = evaluateCloudAdvisor(validation.data);
    const created = await createScenario({
      name: rawName,
      notes: rawNotes.length > 0 ? rawNotes : null,
      inputs: validation.data,
      recommendation,
    });

    return NextResponse.json({ scenario: created }, { status: 201 });
  } catch (error) {
    return handleDbError(error);
  }
}
