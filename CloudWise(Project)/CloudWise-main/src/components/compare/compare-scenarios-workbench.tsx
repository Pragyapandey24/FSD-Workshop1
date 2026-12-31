"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Database,
  ExternalLink,
  GitCompareArrows,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  APPLICATION_TYPE_OPTIONS,
  CONTROL_REQUIREMENT_OPTIONS,
  DATA_SECURITY_OPTIONS,
  EXPECTED_TRAFFIC_OPTIONS,
  MAINTENANCE_PREFERENCE_OPTIONS,
  WORKLOAD_VARIABILITY_OPTIONS,
  getOptionLabel,
} from "@/config/advisor-rules";
import type { SavedScenarioRecord } from "@/lib/scenarios-repo";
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

interface CompareScenariosWorkbenchProps {
  dbConfigured: boolean;
  initialIds?: string[];
}

const MAX_COMPARE_COUNT = 4;

const DEPLOYMENT_LABELS: Record<string, string> = {
  public: "Public Cloud",
  private: "Private Cloud",
  hybrid: "Hybrid Cloud",
  community: "Community Cloud",
};

interface ComparisonRow {
  key: string;
  label: string;
  values: string[];
  mono?: boolean;
}

export function CompareScenariosWorkbench({
  dbConfigured,
  initialIds = [],
}: CompareScenariosWorkbenchProps) {
  const [scenarios, setScenarios] = useState<SavedScenarioRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.slice(0, MAX_COMPARE_COUNT),
  );
  const [loading, setLoading] = useState(dbConfigured);
  const [error, setError] = useState<string | null>(null);
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const loadScenarios = useCallback(async () => {
    if (!dbConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/scenarios", { cache: "no-store" });
      const data = (await response.json()) as {
        scenarios?: SavedScenarioRecord[];
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error ?? "Unable to load saved scenarios from Neon PostgreSQL.",
        );
        setScenarios([]);
        return;
      }

      const loaded = data.scenarios ?? [];
      setScenarios(loaded);
      setSelectedIds((prev) => {
        const validPrev = prev.filter((id) =>
          loaded.some((item) => item.id === id),
        );
        return validPrev;
      });
    } catch {
      setError("Network error while loading saved scenarios for comparison.");
      setScenarios([]);
    } finally {
      setLoading(false);
    }
  }, [dbConfigured]);

  useEffect(() => {
    loadScenarios();
  }, [loadScenarios]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_COMPARE_COUNT) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const selectedScenarios = useMemo(
    () =>
      selectedIds
        .map((id) => scenarios.find((s) => s.id === id))
        .filter((s): s is SavedScenarioRecord => Boolean(s)),
    [selectedIds, scenarios],
  );

  const budgetSpread = useMemo(() => {
    if (selectedScenarios.length < 2) return null;
    const budgets = selectedScenarios.map((s) => s.inputs.monthlyBudgetInr);
    const min = Math.min(...budgets);
    const max = Math.max(...budgets);
    return {
      min,
      max,
      delta: max - min,
    };
  }, [selectedScenarios]);

  const comparisonRows: ComparisonRow[] = useMemo(() => {
    if (selectedScenarios.length < 2) return [];

    return [
      {
        key: "serviceModel",
        label: "Recommended Service Model",
        values: selectedScenarios.map((s) =>
          s.recommendedServiceModel.toUpperCase(),
        ),
      },
      {
        key: "deploymentModel",
        label: "Recommended Deployment Model",
        values: selectedScenarios.map(
          (s) =>
            DEPLOYMENT_LABELS[s.recommendedDeploymentModel] ??
            s.recommendedDeploymentModel,
        ),
      },
      {
        key: "rules",
        label: "Triggered Rule IDs",
        values: selectedScenarios.map(
          (s) => s.triggeredRuleIds.join(", ") || "—",
        ),
        mono: true,
      },
      {
        key: "serverless",
        label: "Serverless Approach (under PaaS)",
        values: selectedScenarios.map((s) =>
          s.recommendation.serverlessNote.applicable
            ? "Applicable (AR-01)"
            : "Not triggered",
        ),
      },
      {
        key: "budget",
        label: "Recorded Monthly Budget (INR)",
        values: selectedScenarios.map((s) =>
          formatConfiguredCurrency(s.inputs.monthlyBudgetInr, "INR"),
        ),
        mono: true,
      },
      {
        key: "applicationType",
        label: "Application Type",
        values: selectedScenarios.map((s) =>
          getOptionLabel(APPLICATION_TYPE_OPTIONS, s.inputs.applicationType),
        ),
      },
      {
        key: "expectedTraffic",
        label: "Expected Traffic",
        values: selectedScenarios.map((s) =>
          getOptionLabel(EXPECTED_TRAFFIC_OPTIONS, s.inputs.expectedTraffic),
        ),
      },
      {
        key: "controlRequirement",
        label: "Infrastructure Control",
        values: selectedScenarios.map((s) =>
          getOptionLabel(
            CONTROL_REQUIREMENT_OPTIONS,
            s.inputs.controlRequirement,
          ),
        ),
      },
      {
        key: "maintenancePreference",
        label: "Maintenance Preference",
        values: selectedScenarios.map((s) =>
          getOptionLabel(
            MAINTENANCE_PREFERENCE_OPTIONS,
            s.inputs.maintenancePreference,
          ),
        ),
      },
      {
        key: "workloadVariability",
        label: "Workload Variability",
        values: selectedScenarios.map((s) =>
          getOptionLabel(
            WORKLOAD_VARIABILITY_OPTIONS,
            s.inputs.workloadVariability,
          ),
        ),
      },
      {
        key: "dataSecurity",
        label: "Data Security & Residency",
        values: selectedScenarios.map((s) =>
          getOptionLabel(DATA_SECURITY_OPTIONS, s.inputs.dataSecurity),
        ),
      },
      {
        key: "conflicts",
        label: "Input Trade-Off Warnings",
        values: selectedScenarios.map((s) =>
          s.recommendation.conflictNotes.length > 0
            ? `${s.recommendation.conflictNotes.length} warning(s)`
            : "None",
        ),
      },
    ];
  }, [selectedScenarios]);

  const visibleRows = useMemo(() => {
    if (!differencesOnly) return comparisonRows;
    return comparisonRows.filter((row) => new Set(row.values).size > 1);
  }, [comparisonRows, differencesOnly]);

  if (!dbConfigured) {
    return (
      <Card className="border-amber-200/90 bg-amber-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-amber-950">
            <Database className="h-4 w-4 text-amber-700" />
            Neon PostgreSQL Required for Scenario Comparison
          </CardTitle>
          <CardDescription className="text-amber-900/90">
            Compare Scenarios loads real records from{" "}
            <code className="font-mono">/api/scenarios</code>. Because{" "}
            <code className="font-mono">DATABASE_URL</code> is not configured in{" "}
            <code className="font-mono">.env.local</code>, no mock scenarios are
            displayed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs leading-relaxed text-amber-950">
          <p>
            Once you add your Neon PostgreSQL{" "}
            <code className="font-mono">DATABASE_URL</code> in{" "}
            <code className="font-mono">.env.local</code>, restart{" "}
            <code className="font-mono">npm run dev</code>, and save at least
            two scenarios in Cloud Advisor, this page will render the full
            side-by-side comparison matrix automatically.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/scenarios"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              View Neon Setup Steps
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/advisor"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-medium text-amber-900 hover:bg-amber-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Open Cloud Advisor
            </Link>
            <Link
              href="/api/health"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-medium text-amber-900 hover:bg-amber-50"
            >
              Check /api/health
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Scenario Selector */}
      <Card>
        <CardHeader className="flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              Select Saved Scenarios to Compare ({selectedIds.length} /{" "}
              {MAX_COMPARE_COUNT})
            </CardTitle>
            <CardDescription>
              Pick between 2 and {MAX_COMPARE_COUNT} scenarios saved in Neon
              PostgreSQL to inspect inputs, recommendations, and trade-offs side
              by side.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Clear Selection
              </button>
            )}
            <button
              type="button"
              onClick={loadScenarios}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loading && "animate-spin")}
              />
              Refresh
            </button>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              Loading saved scenarios from Neon PostgreSQL...
            </div>
          ) : scenarios.length < 2 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <GitCompareArrows className="h-6 w-6 text-slate-400" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  At least 2 saved scenarios are needed
                </p>
                <p className="max-w-md text-xs text-slate-500">
                  Currently found {scenarios.length} saved{" "}
                  {scenarios.length === 1 ? "scenario" : "scenarios"} in Neon
                  PostgreSQL. Run and save analyses in Cloud Advisor to compare
                  them here.
                </p>
              </div>
              <Link
                href="/advisor"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                Open Cloud Advisor
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {scenarios.map((scenario) => {
                const isSelected = selectedIds.includes(scenario.id);
                const disabled =
                  !isSelected && selectedIds.length >= MAX_COMPARE_COUNT;

                return (
                  <button
                    key={scenario.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleSelection(scenario.id)}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                      isSelected
                        ? "border-sky-400 bg-sky-50/60 ring-1 ring-sky-200"
                        : disabled
                          ? "cursor-not-allowed border-slate-100 bg-slate-50 opacity-55"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60",
                    )}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {scenario.name}
                      </p>
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                          isSelected
                            ? "border-sky-600 bg-sky-600 text-white"
                            : "border-slate-300 bg-white",
                        )}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="info">
                        {scenario.recommendedServiceModel.toUpperCase()}
                      </Badge>
                      <Badge variant="success">
                        {DEPLOYMENT_LABELS[scenario.recommendedDeploymentModel] ??
                          scenario.recommendedDeploymentModel}
                      </Badge>
                      <Badge variant="neutral">
                        {formatConfiguredCurrency(
                          scenario.inputs.monthlyBudgetInr,
                          "INR",
                        )}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comparison Matrix */}
      {selectedScenarios.length >= 2 && (
        <Card>
          <CardHeader className="flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">
                Side-by-Side Comparison Matrix
              </CardTitle>
              <CardDescription>
                Comparing {selectedScenarios.length} saved workload scenarios.
                Recorded INR budgets are user-entered planning values (not
                calculated from unconfigured ABES Cloud rates).
              </CardDescription>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(event) => setDifferencesOnly(event.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Highlight differences only
            </label>
          </CardHeader>

          <CardContent className="space-y-4 pt-4">
            {budgetSpread && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <p className="text-slate-500">Lowest Recorded Budget</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                    {formatConfiguredCurrency(budgetSpread.min, "INR")}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <p className="text-slate-500">Highest Recorded Budget</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                    {formatConfiguredCurrency(budgetSpread.max, "INR")}
                  </p>
                </div>
                <div className="rounded-lg border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs">
                  <p className="text-sky-800">Budget Spread (Δ)</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-sky-950">
                    {formatConfiguredCurrency(budgetSpread.delta, "INR")}
                  </p>
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-slate-200/80">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-slate-200/80 bg-slate-50">
                  <tr>
                    <th className="w-56 px-4 py-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Dimension
                    </th>
                    {selectedScenarios.map((scenario) => (
                      <th key={scenario.id} className="px-4 py-3 align-top">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-900">
                            {scenario.name}
                          </p>
                          <Link
                            href={`/advisor?scenarioId=${encodeURIComponent(scenario.id)}`}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 hover:text-sky-800"
                          >
                            Reopen
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={selectedScenarios.length + 1}
                        className="px-4 py-8 text-center text-xs text-slate-500"
                      >
                        All compared fields are identical across the selected
                        scenarios.
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => {
                      const differs = new Set(row.values).size > 1;
                      return (
                        <tr
                          key={row.key}
                          className={cn(differs && "bg-sky-50/30")}
                        >
                          <td className="px-4 py-3 font-medium text-slate-700">
                            {row.label}
                          </td>
                          {row.values.map((val, idx) => (
                            <td
                              key={`${row.key}-${selectedScenarios[idx].id}`}
                              className={cn(
                                "px-4 py-3 text-slate-800",
                                row.mono && "font-mono text-[11px]",
                              )}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
