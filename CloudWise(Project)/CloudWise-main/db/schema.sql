-- CloudWise Saved Scenarios Schema (Neon PostgreSQL)
-- Run manually if desired; the server also executes CREATE TABLE IF NOT EXISTS
-- idempotently on first connected query via src/lib/scenarios-repo.ts.

CREATE TABLE IF NOT EXISTS saved_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  notes TEXT,

  -- All 7 Cloud Advisor questionnaire inputs
  application_type VARCHAR(64) NOT NULL,
  expected_traffic VARCHAR(64) NOT NULL,
  monthly_budget_inr NUMERIC(14, 2) NOT NULL CHECK (monthly_budget_inr >= 0),
  control_requirement VARCHAR(64) NOT NULL,
  maintenance_preference VARCHAR(64) NOT NULL,
  data_security VARCHAR(64) NOT NULL,
  workload_variability VARCHAR(64) NOT NULL,

  -- Deterministic Cloud Advisor recommendation outputs
  recommended_service_model VARCHAR(16) NOT NULL CHECK (recommended_service_model IN ('iaas', 'paas', 'saas')),
  recommended_deployment_model VARCHAR(16) NOT NULL CHECK (recommended_deployment_model IN ('public', 'private', 'hybrid', 'community')),
  triggered_rule_ids TEXT[] NOT NULL DEFAULT '{}',
  recommendation_json JSONB NOT NULL,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_saved_scenarios_created_at
  ON saved_scenarios (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_saved_scenarios_service_model
  ON saved_scenarios (recommended_service_model);

CREATE INDEX IF NOT EXISTS idx_saved_scenarios_name_lower
  ON saved_scenarios (LOWER(name));
