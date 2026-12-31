"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  FileCode2,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import {
  PRICING_CATEGORY_META,
  buildInitialCalculatorState,
  calculateConfiguredCosts,
  evaluateCalculatorReadiness,
  getAllPricingFields,
  getUsageUnitLabel,
  validateCalculatorUsage,
  type CalculatorFieldErrors,
  type CalculatorResult,
  type CalculatorUsageState,
  type PricingCategory,
} from "@/utils/cost-calculator";
import { formatConfiguredCurrency } from "@/utils/format";
import { cn } from "@/utils/cn";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type FilterOption = "all" | PricingCategory;

export function CostCalculatorWorkbench() {
  const allFields = useMemo(() => getAllPricingFields(ABES_CLOUD_CONFIG), []);
  const [usage, setUsage] = useState<CalculatorUsageState>(() =>
    buildInitialCalculatorState(ABES_CLOUD_CONFIG),
  );
  const [errors, setErrors] = useState<CalculatorFieldErrors>({});
  const [activeCategory, setActiveCategory] = useState<FilterOption>("all");
  const [pendingOnly, setPendingOnly] = useState(false);
  const [validationMessage, setValidationMessage] = useState<{
    tone: "error" | "warning" | "info";
    text: string;
  } | null>(null);
  const [result, setResult] = useState<CalculatorResult | null>(null);

  const readiness = useMemo(
    () => evaluateCalculatorReadiness(usage, errors, ABES_CLOUD_CONFIG),
    [usage, errors],
  );

  const visibleCategories = useMemo(() => {
    return PRICING_CATEGORY_META.filter((cat) => {
      if (activeCategory !== "all" && cat.id !== activeCategory) return false;
      if (pendingOnly) {
        return ABES_CLOUD_CONFIG.pricing[cat.id].some(
          (field) => field.rate === null,
        );
      }
      return true;
    });
  }, [activeCategory, pendingOnly]);

  const handleUsageChange = (fieldId: string, value: string) => {
    setUsage((prev) => ({ ...prev, [fieldId]: value }));
    setResult(null);
    setValidationMessage(null);

    const trimmed = value.trim();
    if (!trimmed) {
      if (errors[fieldId]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[fieldId];
          return next;
        });
      }
      return;
    }

    const parsed = Number(trimmed);
    const fieldLabel =
      allFields.find((field) => field.id === fieldId)?.label ?? "Field";

    if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
      setErrors((prev) => ({
        ...prev,
        [fieldId]: `Enter a valid number for ${fieldLabel}.`,
      }));
    } else if (parsed < 0) {
      setErrors((prev) => ({
        ...prev,
        [fieldId]: `${fieldLabel} cannot be negative.`,
      }));
    } else if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const handleValidateOnly = () => {
    const validation = validateCalculatorUsage(usage, ABES_CLOUD_CONFIG);
    setErrors(validation.errors);
    setResult(null);

    if (!validation.valid) {
      setValidationMessage({
        tone: "error",
        text: `Found ${Object.keys(validation.errors).length} invalid numeric usage input(s). Please correct the highlighted fields.`,
      });
      return;
    }

    if (!validation.hasPositiveQuantity) {
      setValidationMessage({
        tone: "warning",
        text: "All numeric entries are valid, but no positive usage quantity has been entered yet.",
      });
      return;
    }

    const nextReadiness = evaluateCalculatorReadiness(
      usage,
      validation.errors,
      ABES_CLOUD_CONFIG,
    );

    if (nextReadiness.missingRatesForEntered.length > 0) {
      setValidationMessage({
        tone: "warning",
        text: `Usage inputs are valid, but cost calculation remains locked because ${nextReadiness.missingRatesForEntered.length} entered field(s) are still missing official ABES Cloud rates.`,
      });
      return;
    }

    setValidationMessage({
      tone: "info",
      text: "Usage inputs are valid and all entered fields have official rates configured. You can calculate costs now.",
    });
  };

  const handleCalculate = () => {
    const validation = validateCalculatorUsage(usage, ABES_CLOUD_CONFIG);
    setErrors(validation.errors);

    if (!validation.valid) {
      setResult(null);
      setValidationMessage({
        tone: "error",
        text: "Fix invalid usage inputs before running cost calculations.",
      });
      return;
    }

    const computed = calculateConfiguredCosts(usage, ABES_CLOUD_CONFIG);
    if (!computed) {
      setResult(null);
      setValidationMessage({
        tone: "warning",
        text: "Calculation blocked because one or more required official ABES Cloud rates are still unset.",
      });
      return;
    }

    setResult(computed);
    setValidationMessage(null);
  };

  const handleReset = () => {
    setUsage(buildInitialCalculatorState(ABES_CLOUD_CONFIG));
    setErrors({});
    setValidationMessage(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Live Pricing Readiness Strip */}
      <section
        aria-label="Cost calculator readiness"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200/80 bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </div>
            <Badge
              variant={
                readiness.pendingFields.length === 0 ? "success" : "warning"
              }
            >
              {readiness.pendingFields.length === 0 ? "Complete" : "Pending"}
            </Badge>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Pending Official Rates
            </p>
            <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
              {readiness.pendingFields.length} / {readiness.totalFields}
            </p>
            <p className="text-[11px] text-slate-500">
              Awaiting ABES Cloud rate card
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <Badge
              variant={readiness.hasAnyOfficialRate ? "success" : "neutral"}
            >
              {readiness.hasAnyOfficialRate ? "Active" : "None Set"}
            </Badge>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Configured Rates
            </p>
            <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
              {readiness.configuredFields.length} / {readiness.totalFields}
            </p>
            <p className="text-[11px] text-slate-500">
              Fields ready for real multiplication
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50 text-sky-700">
              <FileCode2 className="h-4 w-4" />
            </div>
            <Badge variant="info">
              {ABES_CLOUD_CONFIG.provider.currencyCode ?? "Unset"}
            </Badge>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Billing Currency
            </p>
            <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
              {ABES_CLOUD_CONFIG.provider.currencySymbol ?? "—"}{" "}
              {ABES_CLOUD_CONFIG.provider.currencyCode ?? ""}
            </p>
            <p className="text-[11px] text-slate-500">
              Central config: abes-cloud.ts
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700">
              {readiness.canCalculate ? (
                <Calculator className="h-4 w-4 text-emerald-600" />
              ) : (
                <Lock className="h-4 w-4 text-amber-700" />
              )}
            </div>
            <Badge variant={readiness.canCalculate ? "success" : "warning"} dot>
              {readiness.canCalculate ? "Unlocked" : "Locked"}
            </Badge>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Cost Calculation
            </p>
            <p className="text-2xl font-semibold tracking-tight text-slate-900">
              {readiness.canCalculate ? "Enabled" : "Disabled"}
            </p>
            <p className="text-[11px] text-slate-500">
              {readiness.canCalculate
                ? "All entered fields have real rates"
                : "Blocked until official rates exist"}
            </p>
          </div>
        </Card>
      </section>

      {/* Honest Missing Rates Banner */}
      {!readiness.hasAnyOfficialRate ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-200/90 bg-amber-50/80 px-4 py-4 text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1 text-xs leading-relaxed">
            <p className="text-sm font-semibold">
              Cost calculations are disabled until official ABES Cloud rates are
              configured
            </p>
            <p className="text-amber-900">
              All <strong>{readiness.totalFields} pricing fields</strong> in{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] text-amber-950">
                src/config/abes-cloud.ts
              </code>{" "}
              are currently{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] text-amber-950">
                null
              </code>
              . You can configure and validate usage quantities right now, and
              the <strong>Calculate Cost (₹)</strong> action will stay disabled
              until real official rates are supplied—no fake or estimated prices
              are ever used.
            </p>
          </div>
        </div>
      ) : (
        readiness.pendingFields.length > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-sky-200/90 bg-sky-50/70 px-4 py-3.5 text-sky-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <p className="text-xs leading-relaxed">
              {readiness.configuredFields.length} of {readiness.totalFields}{" "}
              official rates are loaded. Calculations remain locked whenever any
              positive usage quantity references one of the{" "}
              {readiness.pendingFields.length} pending fields.
            </p>
          </div>
        )
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              activeCategory === "all"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
            )}
          >
            All ({allFields.length})
          </button>
          {PRICING_CATEGORY_META.map((cat) => {
            const count = ABES_CLOUD_CONFIG.pricing[cat.id].length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  activeCategory === cat.id
                    ? "bg-sky-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
                )}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 self-start text-xs font-medium text-slate-600 select-none sm:self-center">
          <input
            type="checkbox"
            checked={pendingOnly}
            onChange={(event) => setPendingOnly(event.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
          Pending rates only ({readiness.pendingFields.length})
        </label>
      </div>

      {/* Validation Status Alert */}
      {validationMessage && (
        <div
          role={validationMessage.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed",
            validationMessage.tone === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : validationMessage.tone === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-sky-200 bg-sky-50 text-sky-900",
          )}
        >
          {validationMessage.tone === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <p>{validationMessage.text}</p>
        </div>
      )}

      {/* All 16 Configurable Pricing Fields */}
      <div className="space-y-5">
        {visibleCategories.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No pending pricing fields match the selected category filter.
            </p>
          </Card>
        ) : (
          visibleCategories.map((category) => {
            const fields = ABES_CLOUD_CONFIG.pricing[category.id].filter(
              (field) => (!pendingOnly ? true : field.rate === null),
            );
            const categoryPending = ABES_CLOUD_CONFIG.pricing[
              category.id
            ].filter((field) => field.rate === null).length;

            return (
              <Card key={category.id}>
                <CardHeader className="flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-base">{category.label}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </div>
                  <Badge
                    variant={categoryPending > 0 ? "warning" : "success"}
                    dot
                  >
                    {categoryPending > 0
                      ? `${categoryPending} pending rate${categoryPending === 1 ? "" : "s"}`
                      : "All rates set"}
                  </Badge>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="divide-y divide-slate-100">
                    {fields.map((field) => {
                      const isPending = field.rate === null;
                      const fieldError = errors[field.id];
                      const usageLabel = getUsageUnitLabel(field);

                      return (
                        <div
                          key={field.id}
                          className="grid gap-4 py-4 first:pt-1 last:pb-1 lg:grid-cols-12 lg:items-start"
                        >
                          {/* Field Metadata */}
                          <div className="space-y-1.5 lg:col-span-5">
                            <div className="flex flex-wrap items-center gap-2">
                              <label
                                htmlFor={field.id}
                                className="text-sm font-semibold text-slate-900"
                              >
                                {field.label}
                              </label>
                              <Badge
                                variant={isPending ? "warning" : "success"}
                              >
                                {isPending
                                  ? "Pending Official Rate"
                                  : "Configured"}
                              </Badge>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-600">
                              {field.description}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {field.id} · {field.unit}
                            </p>
                          </div>

                          {/* Official Rate Status */}
                          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 lg:col-span-3">
                            <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                              Official Rate
                            </p>
                            {isPending ? (
                              <div className="mt-1 space-y-0.5">
                                <p className="text-xs font-semibold text-amber-800">
                                  Not configured (null)
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {field.sourceNote}
                                </p>
                              </div>
                            ) : (
                              <p className="mt-1 font-mono text-sm font-semibold text-emerald-700">
                                {formatConfiguredCurrency(
                                  field.rate,
                                  ABES_CLOUD_CONFIG.provider.currencyCode,
                                )}{" "}
                                <span className="text-[11px] font-normal text-slate-500">
                                  {field.unit}
                                </span>
                              </p>
                            )}
                          </div>

                          {/* Configurable Usage Input */}
                          <div className="space-y-1.5 lg:col-span-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-medium text-slate-600">
                                Usage Quantity
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {usageLabel}
                              </span>
                            </div>
                            <input
                              id={field.id}
                              name={field.id}
                              type="number"
                              inputMode="decimal"
                              min="0"
                              step="any"
                              placeholder={`0 (${usageLabel})`}
                              value={usage[field.id] ?? ""}
                              onChange={(event) =>
                                handleUsageChange(field.id, event.target.value)
                              }
                              aria-invalid={Boolean(fieldError)}
                              aria-describedby={
                                fieldError ? `${field.id}-error` : undefined
                              }
                              className={cn(
                                "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition-colors focus:ring-2 focus:outline-none",
                                fieldError
                                  ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                                  : "border-slate-200 hover:border-slate-300 focus:border-sky-500 focus:ring-sky-100",
                              )}
                            />
                            {fieldError && (
                              <p
                                id={`${field.id}-error`}
                                className="flex items-center gap-1 text-[11px] font-medium text-rose-600"
                              >
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                {fieldError}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Action Bar */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-900">
              {readiness.canCalculate
                ? "Ready to calculate with official ABES Cloud rates"
                : "Cost calculation is disabled"}
            </p>
            <p>
              {readiness.canCalculate
                ? "Click Calculate Cost (₹) to compute line-item totals from your entered usage quantities."
                : readiness.blockReasons[0]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Usage
            </button>
            <button
              type="button"
              onClick={handleValidateOnly}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-xs transition-colors hover:border-sky-300 hover:bg-sky-50/60"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
              Validate Usage Inputs
            </button>
            <button
              type="button"
              disabled={!readiness.canCalculate}
              onClick={handleCalculate}
              title={
                readiness.canCalculate
                  ? "Calculate cost using official ABES Cloud rates"
                  : readiness.blockReasons.join(" ")
              }
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium shadow-xs transition-colors",
                readiness.canCalculate
                  ? "bg-slate-900 text-white hover:bg-slate-800"
                  : "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400",
              )}
            >
              {readiness.canCalculate ? (
                <Calculator className="h-3.5 w-3.5 text-sky-300" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              Calculate Cost (₹)
            </button>
          </div>
        </div>
      </Card>

      {/* Missing Rate Explanation Summary */}
      {!readiness.canCalculate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Why Cost Calculation Is Blocked
            </CardTitle>
            <CardDescription>
              Exact checklist of missing official pricing fields and input
              prerequisites.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-xs text-slate-700">
              {readiness.blockReasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/60 px-3.5 py-2.5"
                >
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            {readiness.pendingFields.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Pending Official Pricing Fields in src/config/abes-cloud.ts (
                  {readiness.pendingFields.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {readiness.pendingFields.map((field) => {
                    const isEntered = readiness.enteredPositiveIds.includes(
                      field.id,
                    );
                    return (
                      <span
                        key={field.id}
                        className={cn(
                          "rounded-md border px-2 py-1 font-mono text-[11px]",
                          isEntered
                            ? "border-rose-300 bg-rose-50 font-semibold text-rose-800"
                            : "border-slate-200 bg-slate-50 text-slate-600",
                        )}
                      >
                        {field.id}
                      </span>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500">
                  Note: Hourly fields use explicit unit quantities (for example,{" "}
                  <code className="font-mono">vCPU-hour</code> or{" "}
                  <code className="font-mono">GB-hour</code>) so CloudWise
                  never assumes unverified monthly hours.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Real Results Panel (only ever renders when official rates are configured) */}
      {result && (
        <Card className="border-emerald-200">
          <CardHeader className="flex-col gap-2 border-b border-emerald-100 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base text-emerald-950">
                Estimated Cost Breakdown ({result.currencyCode})
              </CardTitle>
              <CardDescription>
                Calculated directly from official rates in{" "}
                <code className="font-mono">src/config/abes-cloud.ts</code>.
              </CardDescription>
            </div>
            <Badge variant="success" dot>
              Official Rates Used
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Resource</th>
                    <th className="px-4 py-2.5">Quantity × Rate</th>
                    <th className="px-4 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {result.lineItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-slate-900">
                          {item.label}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {item.id}
                        </p>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">
                        {item.formulaLabel} ({item.unit})
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-900">
                        {formatConfiguredCurrency(
                          item.subtotalInr,
                          result.currencyCode,
                        )}
                      </td>
                    </tr>
                  ))}
                  {result.overheadPercentApplied !== null && (
                    <tr className="bg-slate-50/60">
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        Managed Runtime Multiplier (
                        {result.overheadPercentApplied}%)
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">
                        Applied to Compute &amp; PaaS base
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-900">
                        {formatConfiguredCurrency(
                          result.overheadAmountInr,
                          result.currencyCode,
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50">
                  <tr>
                    <td
                      colSpan={2}
                      className="px-4 py-3 text-sm font-semibold text-slate-900"
                    >
                      Total Cost
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-base font-semibold text-emerald-700">
                      {formatConfiguredCurrency(
                        result.totalInr,
                        result.currencyCode,
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
