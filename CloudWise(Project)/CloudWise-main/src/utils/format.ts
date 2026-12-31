import type { PricingParameter } from "@/config/abes-cloud";

/**
 * Format a numeric value as currency only when both value and currency code
 * are explicitly configured. Never falls back to an invented rate.
 */
export function formatConfiguredCurrency(
  value: number | null,
  currencyCode: string | null,
): string {
  if (value === null || !Number.isFinite(value)) {
    return "Not configured";
  }

  if (!currencyCode) {
    return value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }

  const locale = currencyCode === "INR" ? "en-IN" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: currencyCode === "INR" ? 2 : 6,
  }).format(value);
}

/**
 * Render a pricing parameter safely without inventing values.
 */
export function formatPricingRate(
  param: Pick<PricingParameter, "rate" | "unit">,
  currencyCode: string | null,
): string {
  if (param.rate === null) {
    return `Pending rate (${param.unit})`;
  }
  return `${formatConfiguredCurrency(param.rate, currencyCode)} ${param.unit}`;
}

/**
 * Format a numeric system parameter or return a clear unconfigured label.
 */
export function formatSystemValue(value: number | null, unit: string): string {
  if (value === null || !Number.isFinite(value)) {
    return "Not configured";
  }
  return `${value.toLocaleString("en-US")} ${unit}`;
}

/**
 * Safely compute percentage without division by zero.
 */
export function formatCompletionRatio(configured: number, total: number): string {
  if (total <= 0) return "0%";
  return `${Math.round((configured / total) * 100)}%`;
}
