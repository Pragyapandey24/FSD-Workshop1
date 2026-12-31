import {
  ABES_CLOUD_CONFIG,
  type AbesCloudConfig,
  type PricingParameter,
} from "@/config/abes-cloud";

export type PricingCategory = PricingParameter["category"];

export type CalculatorUsageState = Record<string, string>;

export type CalculatorFieldErrors = Record<string, string>;

export interface CategoryMeta {
  id: PricingCategory;
  label: string;
  description: string;
}

export interface CalculatorLineItemResult {
  id: string;
  label: string;
  category: PricingCategory;
  quantity: number;
  unit: string;
  rate: number;
  subtotalInr: number;
  formulaLabel: string;
}

export interface CalculatorResult {
  lineItems: CalculatorLineItemResult[];
  subtotalBeforeMultiplierInr: number;
  overheadPercentApplied: number | null;
  overheadAmountInr: number;
  totalInr: number;
  currencyCode: string;
}

export interface CalculatorReadiness {
  totalFields: number;
  configuredFields: PricingParameter[];
  pendingFields: PricingParameter[];
  enteredPositiveIds: string[];
  missingRatesForEntered: PricingParameter[];
  hasAnyOfficialRate: boolean;
  canCalculate: boolean;
  blockReasons: string[];
}

export const PRICING_CATEGORY_META: CategoryMeta[] = [
  {
    id: "compute",
    label: "Compute",
    description: "IaaS virtual CPU, memory, and dedicated host usage rates.",
  },
  {
    id: "storage",
    label: "Storage",
    description: "Block volumes, object storage buckets, and snapshot backups.",
  },
  {
    id: "networking",
    label: "Networking",
    description: "Outbound egress transfer, load balancers, and reserved IPv4.",
  },
  {
    id: "database",
    label: "Database",
    description: "Managed relational database compute, memory, and storage.",
  },
  {
    id: "paas",
    label: "PaaS",
    description: "Managed application instance hours and optional runtime factor.",
  },
  {
    id: "serverless",
    label: "Serverless (PaaS Approach)",
    description:
      "Optional event-driven compute pricing used under PaaS (not a fourth service model).",
  },
];

export const PLATFORM_OVERHEAD_FIELD_ID = "paas.platform_overhead_percent";

export function getAllPricingFields(
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): PricingParameter[] {
  return PRICING_CATEGORY_META.flatMap((meta) => config.pricing[meta.id]);
}

export function buildInitialCalculatorState(
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): CalculatorUsageState {
  const state: CalculatorUsageState = {};
  for (const field of getAllPricingFields(config)) {
    state[field.id] = "";
  }
  return state;
}

/**
 * Validate all usage inputs entered by the user.
 * Empty fields are treated as unused (0). Non-empty entries must be valid
 * non-negative finite numbers. At least one field must be > 0 to validate usage.
 */
export function validateCalculatorUsage(
  usage: CalculatorUsageState,
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): {
  valid: boolean;
  errors: CalculatorFieldErrors;
  parsedQuantities: Record<string, number>;
  hasPositiveQuantity: boolean;
} {
  const errors: CalculatorFieldErrors = {};
  const parsedQuantities: Record<string, number> = {};
  let hasPositiveQuantity = false;

  for (const field of getAllPricingFields(config)) {
    const raw = (usage[field.id] ?? "").trim();
    if (!raw) {
      parsedQuantities[field.id] = 0;
      continue;
    }

    const num = Number(raw);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      errors[field.id] = `Enter a valid number for ${field.label}.`;
      continue;
    }

    if (num < 0) {
      errors[field.id] = `${field.label} cannot be negative.`;
      continue;
    }

    parsedQuantities[field.id] = num;
    if (num > 0) {
      hasPositiveQuantity = true;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsedQuantities,
    hasPositiveQuantity,
  };
}

/**
 * Evaluate whether actual cost calculation is allowed using ONLY real,
 * non-null official ABES Cloud rates.
 */
export function evaluateCalculatorReadiness(
  usage: CalculatorUsageState,
  validationErrors: CalculatorFieldErrors,
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): CalculatorReadiness {
  const allFields = getAllPricingFields(config);
  const configuredFields = allFields.filter((f) => f.rate !== null);
  const pendingFields = allFields.filter((f) => f.rate === null);

  const enteredPositiveIds = allFields
    .filter((f) => {
      const raw = (usage[f.id] ?? "").trim();
      const num = Number(raw);
      return raw !== "" && Number.isFinite(num) && num > 0;
    })
    .map((f) => f.id);

  const missingRatesForEntered = pendingFields.filter((f) =>
    enteredPositiveIds.includes(f.id),
  );

  const hasAnyOfficialRate = configuredFields.length > 0;
  const blockReasons: string[] = [];

  if (!hasAnyOfficialRate) {
    blockReasons.push(
      `No official ABES Cloud pricing rates are configured yet (${configuredFields.length}/${allFields.length} set in src/config/abes-cloud.ts).`,
    );
  }

  if (missingRatesForEntered.length > 0) {
    blockReasons.push(
      `${missingRatesForEntered.length} entered usage ${
        missingRatesForEntered.length === 1 ? "field is" : "fields are"
      } missing official pricing rates: ${missingRatesForEntered
        .map((f) => f.label)
        .join(", ")}.`,
    );
  }

  if (!config.provider.currencyCode) {
    blockReasons.push("Billing currency code is not configured.");
  }

  if (Object.keys(validationErrors).length > 0) {
    blockReasons.push("Fix invalid numeric usage values before calculating.");
  }

  if (enteredPositiveIds.length === 0) {
    blockReasons.push(
      "Enter a positive usage quantity in at least one pricing field.",
    );
  }

  const canCalculate =
    hasAnyOfficialRate &&
    missingRatesForEntered.length === 0 &&
    Boolean(config.provider.currencyCode) &&
    Object.keys(validationErrors).length === 0 &&
    enteredPositiveIds.length > 0;

  return {
    totalFields: allFields.length,
    configuredFields,
    pendingFields,
    enteredPositiveIds,
    missingRatesForEntered,
    hasAnyOfficialRate,
    canCalculate,
    blockReasons,
  };
}

/**
 * Pure calculation engine strictly gated on real official ABES Cloud rates.
 * Returns null if ANY entered line item lacks a configured rate.
 * Never invents fallback rates, default monthly hours, or estimates.
 */
export function calculateConfiguredCosts(
  usage: CalculatorUsageState,
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): CalculatorResult | null {
  const validation = validateCalculatorUsage(usage, config);
  if (!validation.valid || !validation.hasPositiveQuantity) {
    return null;
  }

  const readiness = evaluateCalculatorReadiness(
    usage,
    validation.errors,
    config,
  );
  if (!readiness.canCalculate || !config.provider.currencyCode) {
    return null;
  }

  const allFields = getAllPricingFields(config);
  const lineItems: CalculatorLineItemResult[] = [];
  let computeAndPaasBase = 0;

  for (const field of allFields) {
    if (field.id === PLATFORM_OVERHEAD_FIELD_ID) {
      continue;
    }

    const quantity = validation.parsedQuantities[field.id] ?? 0;
    if (quantity <= 0) continue;

    if (field.rate === null) {
      return null;
    }

    const subtotalInr = quantity * field.rate;
    lineItems.push({
      id: field.id,
      label: field.label,
      category: field.category,
      quantity,
      unit: field.unit,
      rate: field.rate,
      subtotalInr,
      formulaLabel: `${quantity.toLocaleString("en-IN")} × ${field.rate}`,
    });

    if (field.category === "compute" || field.category === "paas") {
      computeAndPaasBase += subtotalInr;
    }
  }

  const subtotalBeforeMultiplierInr = lineItems.reduce(
    (sum, item) => sum + item.subtotalInr,
    0,
  );

  const overheadField = allFields.find(
    (field) => field.id === PLATFORM_OVERHEAD_FIELD_ID,
  );
  const overheadQty = validation.parsedQuantities[PLATFORM_OVERHEAD_FIELD_ID] ?? 0;
  let overheadPercentApplied: number | null = null;
  let overheadAmountInr = 0;

  if (
    overheadField &&
    overheadField.rate !== null &&
    overheadQty > 0 &&
    computeAndPaasBase > 0
  ) {
    overheadPercentApplied = overheadField.rate;
    overheadAmountInr = computeAndPaasBase * (overheadField.rate / 100) * overheadQty;
  }

  return {
    lineItems,
    subtotalBeforeMultiplierInr,
    overheadPercentApplied,
    overheadAmountInr,
    totalInr: subtotalBeforeMultiplierInr + overheadAmountInr,
    currencyCode: config.provider.currencyCode,
  };
}

/**
 * Derive an explicit, unit-matched usage label without assuming hours/month.
 */
export function getUsageUnitLabel(field: PricingParameter): string {
  if (field.id === PLATFORM_OVERHEAD_FIELD_ID) {
    return "multiplier count (0 or 1)";
  }
  return field.unit.replace(/^per\s+/i, "");
}
