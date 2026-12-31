import { NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured } from "@/lib/db";
import {
  deleteScenarioById,
  getScenarioById,
  isValidUuid,
} from "@/lib/scenarios-repo";

export const dynamic = "force-dynamic";

function handleDbError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { code: error.code, error: error.message },
      { status: 503 },
    );
  }
  console.error("[/api/scenarios/[id]] Database operation failed");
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
 * GET /api/scenarios/[id]
 * Fetches a single saved scenario by UUID for viewing or reopening.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isDatabaseConfigured()) {
    return handleDbError(new DatabaseNotConfiguredError());
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid scenario ID format." },
      { status: 400 },
    );
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return NextResponse.json(
        { error: "Saved scenario not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ scenario }, { status: 200 });
  } catch (error) {
    return handleDbError(error);
  }
}

/**
 * DELETE /api/scenarios/[id]
 * Deletes a saved scenario from Neon PostgreSQL.
 */
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isDatabaseConfigured()) {
    return handleDbError(new DatabaseNotConfiguredError());
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid scenario ID format." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteScenarioById(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Saved scenario not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ deletedId: id }, { status: 200 });
  } catch (error) {
    return handleDbError(error);
  }
}
