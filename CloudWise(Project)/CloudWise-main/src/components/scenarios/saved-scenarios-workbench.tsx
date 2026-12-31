"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { CloudServiceModelId } from "@/config/abes-cloud";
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

interface SavedScenariosWorkbenchProps {
  dbConfigured: boolean;
}

type ModelFilter = "all" | CloudServiceModelId;

const DEPLOYMENT_LABELS: Record<string, string> = {
  public: "Public Cloud",
  private: "Private Cloud",
  hybrid: "Hybrid Cloud",
  community: "Community Cloud",
};

export function SavedScenariosWorkbench({
  dbConfigured,
}: SavedScenariosWorkbenchProps) {
  const [scenarios, setScenarios] = useState<SavedScenarioRecord[]>([]);
  const [loading, setLoading] = useState(dbConfigured);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [modelFilter, setModelFilter] = useState<ModelFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchScenarios = useCallback(
    async (query: string, model: ModelFilter) => {
      if (!dbConfigured) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (model !== "all") params.set("serviceModel", model);

        const response = await fetch(`/api/scenarios?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          scenarios?: SavedScenarioRecord[];
          error?: string;
        };

        if (!response.ok) {
          setError(
            data.error ?? "Failed to load saved scenarios from Neon PostgreSQL.",
          );
          setScenarios([]);
          return;
        }

        setScenarios(data.scenarios ?? []);
      } catch {
        setError("Network error while fetching saved scenarios.");
        setScenarios([]);
      } finally {
        setLoading(false);
      }
    },
    [dbConfigured],
  );

  useEffect(() => {
    fetchScenarios(activeQuery, modelFilter);
  }, [activeQuery, modelFilter, fetchScenarios]);

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    setError(null);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/scenarios/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Failed to delete scenario.");
        return;
      }

      setScenarios((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (expandedId === id) setExpandedId(null);
      setStatusMessage(`Deleted scenario "${name}" from Neon PostgreSQL.`);
    } catch {
      setError("Network error while deleting scenario.");
    } finally {
      setDeletingId(null);
    }
  };

  if (!dbConfigured) {
    return (
      <div className="space-y-5">
        <Card className="border-amber-200/90 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-amber-950">
              <Database className="h-4 w-4 text-amber-700" />
              Neon PostgreSQL Configuration Required
            </CardTitle>
            <CardDescription className="text-amber-900/90">
              The real Neon PostgreSQL driver, schema, and REST API routes are
              implemented, but <code className="font-mono">DATABASE_URL</code>{" "}
              is not set in this environment. No mock data or fake persistence
              is used.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs leading-relaxed text-amber-950">
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Create a free PostgreSQL project on Neon and copy its connection
                string (with <code className="font-mono">sslmode=require</code>
                ).
              </li>
              <li>
                Copy <code className="font-mono">.env.example</code> to{" "}
                <code className="font-mono">.env.local</code> in the project
                root and paste your connection string into{" "}
                <code className="font-mono">DATABASE_URL</code>.
              </li>
              <li>
                Restart <code className="font-mono">npm run dev</code>. On the
                first request, CloudWise automatically executes{" "}
                <code className="font-mono">CREATE TABLE IF NOT EXISTS</code>{" "}
                matching <code className="font-mono">db/schema.sql</code>.
              </li>
            </ol>

            <div className="rounded-lg border border-amber-200 bg-white px-4 py-3 font-mono text-[11px] text-slate-800">
              DATABASE_URL=&quot;postgresql://&lt;user&gt;:&lt;password&gt;@&lt;endpoint&gt;.neon.tech/&lt;database&gt;?sslmode=require&quot;
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/advisor"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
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

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Ready Database Endpoints</CardTitle>
            <CardDescription>
              All operations execute real parameterized SQL against Neon
              PostgreSQL once <code className="font-mono">DATABASE_URL</code> is
              configured.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
              GET /api/scenarios?q=&amp;serviceModel=
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
              POST /api/scenarios
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
              GET /api/scenarios/[id]
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
              DELETE /api/scenarios/[id]
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setActiveQuery(searchInput);
            }}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search by scenario name, notes, app type, or model..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-xs focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Search
            </button>
            {activeQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setActiveQuery("");
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </form>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "iaas", "paas", "saas"] as ModelFilter[]).map((model) => (
              <button
                key={model}
                type="button"
                onClick={() => setModelFilter(model)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium uppercase transition-colors",
                  modelFilter === model
                    ? "bg-sky-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70",
                )}
              >
                {model === "all" ? "All Models" : model}
              </button>
            ))}

            <button
              type="button"
              onClick={() => fetchScenarios(activeQuery, modelFilter)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              title="Refresh from Neon PostgreSQL"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loading && "animate-spin")}
              />
              Refresh
            </button>
          </div>
        </div>
      </Card>

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2.5 py-14 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
          Loading saved scenarios from Neon PostgreSQL...
        </Card>
      ) : scenarios.length === 0 ? (
        <Card className="p-10 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
              <Database className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {activeQuery || modelFilter !== "all"
                ? "No matching scenarios found"
                : "No saved scenarios yet"}
            </h2>
            <p className="text-xs leading-relaxed text-slate-500">
              {activeQuery || modelFilter !== "all"
                ? "Try clearing your search query or switching the service model filter."
                : "Run the Cloud Advisor questionnaire and click Save Scenario to persist your first workload analysis in Neon PostgreSQL."}
            </p>
            <Link
              href="/advisor"
              className="mt-1 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              Open Cloud Advisor
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {scenarios.map((scenario) => {
            const isExpanded = expandedId === scenario.id;
            const isConfirming = confirmDeleteId === scenario.id;
            const isDeleting = deletingId === scenario.id;
            const formattedBudget = formatConfiguredCurrency(
              scenario.inputs.monthlyBudgetInr,
              "INR",
            );

            return (
              <Card key={scenario.id} className="overflow-hidden">
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {scenario.name}
                      </h3>
                      <Badge variant="info">
                        {scenario.recommendedServiceModel.toUpperCase()}
                      </Badge>
                      <Badge variant="success">
                        {DEPLOYMENT_LABELS[scenario.recommendedDeploymentModel] ??
                          scenario.recommendedDeploymentModel}
                      </Badge>
                      <Badge variant="neutral">{formattedBudget}/mo</Badge>
                    </div>

                    {scenario.notes && (
                      <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
                        {scenario.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span>
                        Saved{" "}
                        {new Date(scenario.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                      <span className="font-mono">
                        Rules: {scenario.triggeredRuleIds.join(", ") || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : scenario.id)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      {isExpanded ? "Hide Details" : "View Details"}
                    </button>

                    <Link
                      href={`/advisor?scenarioId=${encodeURIComponent(scenario.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
                    >
                      Reopen in Advisor
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() =>
                            handleDelete(scenario.id, scenario.name)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {isDeleting && (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          )}
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(scenario.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 p-5">
                    <div>
                      <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                        Saved Cloud Advisor Inputs (All 7 Fields)
                      </p>
                      <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Application Type
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              APPLICATION_TYPE_OPTIONS,
                              scenario.inputs.applicationType,
                            )}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Expected Traffic
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              EXPECTED_TRAFFIC_OPTIONS,
                              scenario.inputs.expectedTraffic,
                            )}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Monthly Budget (INR)
                          </p>
                          <p className="mt-0.5 font-mono font-medium text-slate-800">
                            {formattedBudget}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Control Requirement
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              CONTROL_REQUIREMENT_OPTIONS,
                              scenario.inputs.controlRequirement,
                            )}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Maintenance Preference
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              MAINTENANCE_PREFERENCE_OPTIONS,
                              scenario.inputs.maintenancePreference,
                            )}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                          <p className="text-[11px] text-slate-400">
                            Workload Variability
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              WORKLOAD_VARIABILITY_OPTIONS,
                              scenario.inputs.workloadVariability,
                            )}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3 sm:col-span-2">
                          <p className="text-[11px] text-slate-400">
                            Data Security Requirement
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {getOptionLabel(
                              DATA_SECURITY_OPTIONS,
                              scenario.inputs.dataSecurity,
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-3 text-xs md:grid-cols-2">
                      <div className="rounded-lg border border-slate-200/80 bg-white p-3.5">
                        <p className="mb-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                          Service Model Reasons
                        </p>
                        <ul className="list-disc space-y-1 pl-4 text-slate-700">
                          {scenario.recommendation.primaryServiceReasons.map(
                            (reason) => (
                              <li key={reason}>{reason}</li>
                            ),
                          )}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-white p-3.5">
                        <p className="mb-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                          Deployment Model Reasons
                        </p>
                        <ul className="list-disc space-y-1 pl-4 text-slate-700">
                          {scenario.recommendation.primaryDeploymentReasons.map(
                            (reason) => (
                              <li key={reason}>{reason}</li>
                            ),
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
