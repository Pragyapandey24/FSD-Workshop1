import { getNeonSql } from "@/lib/db";
import type {
  CloudDeploymentModelId,
  CloudServiceModelId,
} from "@/config/abes-cloud";
import type {
  ApplicationType,
  ControlRequirement,
  DataSecurityRequirement,
  ExpectedTraffic,
  MaintenancePreference,
  WorkloadVariability,
} from "@/config/advisor-rules";
import type {
  AdvisorRecommendation,
  ValidatedAdvisorInput,
} from "@/utils/advisor-engine";

export interface SavedScenarioRecord {
  id: string;
  name: string;
  notes: string | null;
  inputs: ValidatedAdvisorInput;
  recommendedServiceModel: CloudServiceModelId;
  recommendedDeploymentModel: CloudDeploymentModelId;
  triggeredRuleIds: string[];
  recommendation: AdvisorRecommendation;
  createdAt: string;
  updatedAt: string;
}

interface ScenarioDbRow {
  id: string;
  name: string;
  notes: string | null;
  application_type: ApplicationType;
  expected_traffic: ExpectedTraffic;
  monthly_budget_inr: string | number;
  control_requirement: ControlRequirement;
  maintenance_preference: MaintenancePreference;
  data_security: DataSecurityRequirement;
  workload_variability: WorkloadVariability;
  recommended_service_model: CloudServiceModelId;
  recommended_deployment_model: CloudDeploymentModelId;
  triggered_rule_ids: string[] | null;
  recommendation_json: AdvisorRecommendation | string;
  created_at: string | Date;
  updated_at: string | Date;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

let tableInitialized = false;

/**
 * Ensures the saved_scenarios table exists in Neon PostgreSQL using an
 * idempotent CREATE TABLE IF NOT EXISTS statement.
 */
export async function ensureScenariosTable(): Promise<void> {
  const sql = getNeonSql();
  if (tableInitialized) return;

  await sql`
    CREATE TABLE IF NOT EXISTS saved_scenarios (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(120) NOT NULL,
      notes TEXT,
      application_type VARCHAR(64) NOT NULL,
      expected_traffic VARCHAR(64) NOT NULL,
      monthly_budget_inr NUMERIC(14, 2) NOT NULL CHECK (monthly_budget_inr >= 0),
      control_requirement VARCHAR(64) NOT NULL,
      maintenance_preference VARCHAR(64) NOT NULL,
      data_security VARCHAR(64) NOT NULL,
      workload_variability VARCHAR(64) NOT NULL,
      recommended_service_model VARCHAR(16) NOT NULL CHECK (recommended_service_model IN ('iaas', 'paas', 'saas')),
      recommended_deployment_model VARCHAR(16) NOT NULL CHECK (recommended_deployment_model IN ('public', 'private', 'hybrid', 'community')),
      triggered_rule_ids TEXT[] NOT NULL DEFAULT '{}',
      recommendation_json JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_saved_scenarios_created_at
    ON saved_scenarios (created_at DESC)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_saved_scenarios_service_model
    ON saved_scenarios (recommended_service_model)
  `;

  tableInitialized = true;
}

function mapRow(row: ScenarioDbRow): SavedScenarioRecord {
  const recommendation =
    typeof row.recommendation_json === "string"
      ? (JSON.parse(row.recommendation_json) as AdvisorRecommendation)
      : row.recommendation_json;

  return {
    id: row.id,
    name: row.name,
    notes: row.notes,
    inputs: {
      applicationType: row.application_type,
      expectedTraffic: row.expected_traffic,
      monthlyBudgetInr: Number(row.monthly_budget_inr),
      controlRequirement: row.control_requirement,
      maintenancePreference: row.maintenance_preference,
      dataSecurity: row.data_security,
      workloadVariability: row.workload_variability,
    },
    recommendedServiceModel: row.recommended_service_model,
    recommendedDeploymentModel: row.recommended_deployment_model,
    triggeredRuleIds: Array.isArray(row.triggered_rule_ids)
      ? row.triggered_rule_ids
      : [],
    recommendation,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export async function listScenarios(options?: {
  query?: string;
  serviceModel?: CloudServiceModelId | "all";
}): Promise<SavedScenarioRecord[]> {
  await ensureScenariosTable();
  const sql = getNeonSql();

  const search = options?.query?.trim() ?? "";
  const serviceModel = options?.serviceModel ?? "all";
  const hasSearch = search.length > 0;
  const hasModel = serviceModel !== "all";
  const pattern = `%${search}%`;

  let rows: ScenarioDbRow[];

  if (hasSearch && hasModel) {
    rows = (await sql`
      SELECT
        id, name, notes,
        application_type, expected_traffic, monthly_budget_inr,
        control_requirement, maintenance_preference, data_security, workload_variability,
        recommended_service_model, recommended_deployment_model,
        triggered_rule_ids, recommendation_json, created_at, updated_at
      FROM saved_scenarios
      WHERE recommended_service_model = ${serviceModel}
        AND (
          name ILIKE ${pattern}
          OR COALESCE(notes, '') ILIKE ${pattern}
          OR application_type ILIKE ${pattern}
          OR recommended_deployment_model ILIKE ${pattern}
          OR recommended_service_model ILIKE ${pattern}
        )
      ORDER BY created_at DESC
    `) as ScenarioDbRow[];
  } else if (hasSearch) {
    rows = (await sql`
      SELECT
        id, name, notes,
        application_type, expected_traffic, monthly_budget_inr,
        control_requirement, maintenance_preference, data_security, workload_variability,
        recommended_service_model, recommended_deployment_model,
        triggered_rule_ids, recommendation_json, created_at, updated_at
      FROM saved_scenarios
      WHERE
        name ILIKE ${pattern}
        OR COALESCE(notes, '') ILIKE ${pattern}
        OR application_type ILIKE ${pattern}
        OR recommended_deployment_model ILIKE ${pattern}
        OR recommended_service_model ILIKE ${pattern}
      ORDER BY created_at DESC
    `) as ScenarioDbRow[];
  } else if (hasModel) {
    rows = (await sql`
      SELECT
        id, name, notes,
        application_type, expected_traffic, monthly_budget_inr,
        control_requirement, maintenance_preference, data_security, workload_variability,
        recommended_service_model, recommended_deployment_model,
        triggered_rule_ids, recommendation_json, created_at, updated_at
      FROM saved_scenarios
      WHERE recommended_service_model = ${serviceModel}
      ORDER BY created_at DESC
    `) as ScenarioDbRow[];
  } else {
    rows = (await sql`
      SELECT
        id, name, notes,
        application_type, expected_traffic, monthly_budget_inr,
        control_requirement, maintenance_preference, data_security, workload_variability,
        recommended_service_model, recommended_deployment_model,
        triggered_rule_ids, recommendation_json, created_at, updated_at
      FROM saved_scenarios
      ORDER BY created_at DESC
    `) as ScenarioDbRow[];
  }

  return rows.map(mapRow);
}

export async function getScenarioById(
  id: string,
): Promise<SavedScenarioRecord | null> {
  await ensureScenariosTable();
  const sql = getNeonSql();

  const rows = (await sql`
    SELECT
      id, name, notes,
      application_type, expected_traffic, monthly_budget_inr,
      control_requirement, maintenance_preference, data_security, workload_variability,
      recommended_service_model, recommended_deployment_model,
      triggered_rule_ids, recommendation_json, created_at, updated_at
    FROM saved_scenarios
    WHERE id = ${id}
    LIMIT 1
  `) as ScenarioDbRow[];

  if (rows.length === 0) return null;
  return mapRow(rows[0]);
}

export async function createScenario(payload: {
  name: string;
  notes: string | null;
  inputs: ValidatedAdvisorInput;
  recommendation: AdvisorRecommendation;
}): Promise<SavedScenarioRecord> {
  await ensureScenariosTable();
  const sql = getNeonSql();

  const serializedRecommendation = JSON.stringify(payload.recommendation);

  const rows = (await sql`
    INSERT INTO saved_scenarios (
      name,
      notes,
      application_type,
      expected_traffic,
      monthly_budget_inr,
      control_requirement,
      maintenance_preference,
      data_security,
      workload_variability,
      recommended_service_model,
      recommended_deployment_model,
      triggered_rule_ids,
      recommendation_json
    )
    VALUES (
      ${payload.name},
      ${payload.notes},
      ${payload.inputs.applicationType},
      ${payload.inputs.expectedTraffic},
      ${payload.inputs.monthlyBudgetInr},
      ${payload.inputs.controlRequirement},
      ${payload.inputs.maintenancePreference},
      ${payload.inputs.dataSecurity},
      ${payload.inputs.workloadVariability},
      ${payload.recommendation.recommendedServiceModel},
      ${payload.recommendation.recommendedDeploymentModel},
      ${payload.recommendation.triggeredRuleIds},
      ${serializedRecommendation}::jsonb
    )
    RETURNING
      id, name, notes,
      application_type, expected_traffic, monthly_budget_inr,
      control_requirement, maintenance_preference, data_security, workload_variability,
      recommended_service_model, recommended_deployment_model,
      triggered_rule_ids, recommendation_json, created_at, updated_at
  `) as ScenarioDbRow[];

  return mapRow(rows[0]);
}

export async function deleteScenarioById(id: string): Promise<boolean> {
  await ensureScenariosTable();
  const sql = getNeonSql();

  const rows = (await sql`
    DELETE FROM saved_scenarios
    WHERE id = ${id}
    RETURNING id
  `) as Array<{ id: string }>;

  return rows.length > 0;
}
