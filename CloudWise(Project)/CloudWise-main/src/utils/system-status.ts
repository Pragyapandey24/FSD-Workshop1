import { ABES_CLOUD_CONFIG, type PricingParameter } from "@/config/abes-cloud";

export interface PricingCategorySummary {
  category: PricingParameter["category"];
  label: string;
  configured: number;
  total: number;
}

export interface ConfigReadinessSummary {
  pricingConfigured: number;
  pricingTotal: number;
  pricingByCategory: PricingCategorySummary[];
  autoScalingConfigured: number;
  autoScalingTotal: number;
  criteriaWeightsConfigured: number;
  criteriaWeightsTotal: number;
  currencyConfigured: boolean;
  isPricingReady: boolean;
}

export interface DatabaseEnvStatus {
  provider: "Neon PostgreSQL";
  envVarName: "DATABASE_URL";
  isConfigured: boolean;
  connectionVerified: false;
  label: string;
}

const CATEGORY_LABELS: Record<PricingParameter["category"], string> = {
  compute: "Compute",
  storage: "Storage",
  networking: "Networking",
  database: "Database",
  paas: "PaaS",
  serverless: "Serverless",
};

/**
 * Compute real readiness metrics directly from the central ABES Cloud config.
 */
export function getConfigReadinessSummary(): ConfigReadinessSummary {
  const categories = Object.keys(
    ABES_CLOUD_CONFIG.pricing,
  ) as PricingParameter["category"][];

  const pricingByCategory: PricingCategorySummary[] = categories.map(
    (category) => {
      const items = ABES_CLOUD_CONFIG.pricing[category];
      const configured = items.filter((item) => item.rate !== null).length;
      return {
        category,
        label: CATEGORY_LABELS[category],
        configured,
        total: items.length,
      };
    },
  );

  const pricingConfigured = pricingByCategory.reduce(
    (sum, item) => sum + item.configured,
    0,
  );
  const pricingTotal = pricingByCategory.reduce(
    (sum, item) => sum + item.total,
    0,
  );

  const autoScalingParams = ABES_CLOUD_CONFIG.systemParameters.autoScaling;
  const autoScalingConfigured = autoScalingParams.filter(
    (item) => item.value !== null,
  ).length;

  const criteria = ABES_CLOUD_CONFIG.decisionCriteria;
  const criteriaWeightsConfigured = criteria.filter(
    (item) => item.weight !== null,
  ).length;

  const currencyConfigured = Boolean(ABES_CLOUD_CONFIG.provider.currencyCode);

  return {
    pricingConfigured,
    pricingTotal,
    pricingByCategory,
    autoScalingConfigured,
    autoScalingTotal: autoScalingParams.length,
    criteriaWeightsConfigured,
    criteriaWeightsTotal: criteria.length,
    currencyConfigured,
    isPricingReady: pricingConfigured === pricingTotal && currencyConfigured,
  };
}

/**
 * Check Neon PostgreSQL environment presence on the server ONLY.
 * Never exposes or logs the connection string value.
 */
export function getDatabaseEnvStatus(): DatabaseEnvStatus {
  const raw = process.env.DATABASE_URL;
  const isConfigured = Boolean(raw && raw.trim().length > 0);

  return {
    provider: ABES_CLOUD_CONFIG.database.provider,
    envVarName: ABES_CLOUD_CONFIG.database.envVarName,
    isConfigured,
    // Connection pooling and live queries are intentionally deferred until later.
    connectionVerified: false,
    label: isConfigured
      ? "Env configured (driver pending)"
      : "Not connected yet",
  };
}

export function getAllPricingParameters(): PricingParameter[] {
  return Object.values(ABES_CLOUD_CONFIG.pricing).flat();
}
