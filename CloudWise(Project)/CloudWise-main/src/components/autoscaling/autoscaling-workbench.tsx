"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Info,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
} from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import {
  TRAFFIC_PATTERNS,
  getAutoscalingConfigBinding,
  getInitialAutoscalingForm,
  runAutoscalingSimulation,
  validateAutoscalingConfig,
  type AutoscalingFieldErrors,
  type AutoscalingFormState,
  type ScalingDecisionType,
  type SimulationResult,
} from "@/utils/autoscaling-engine";
import { cn } from "@/utils/cn";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScalingCharts } from "@/components/autoscaling/scaling-charts";

type TimelineFilter = "all" | "scaling" | "cooldown" | "bounds";

const DECISION_META: Record<
  ScalingDecisionType,
  { label: string; variant: BadgeVariant }
> = {
  scale_out: { label: "Scale Out (+1)", variant: "info" },
  scale_in: { label: "Scale In (−1)", variant: "success" },
  cooldown_hold: { label: "Cooldown Hold", variant: "warning" },
  at_max_cap: { label: "At Max Cap", variant: "warning" },
  at_min_cap: { label: "At Min Floor", variant: "neutral" },
  steady: { label: "Hold Steady", variant: "pending" },
};

export function AutoscalingWorkbench() {
  const configBinding = useMemo(
    () => getAutoscalingConfigBinding(ABES_CLOUD_CONFIG),
    [],
  );
  const initialForm = useMemo(
    () => getInitialAutoscalingForm(ABES_CLOUD_CONFIG),
    [],
  );
  const [formState, setFormState] = useState<AutoscalingFormState>(initialForm);
  const [errors, setErrors] = useState<AutoscalingFieldErrors>({});
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>("all");
  const [result, setResult] = useState<SimulationResult>(() => {
    const initial = validateAutoscalingConfig(initialForm);
    return runAutoscalingSimulation(initial.config!);
  });

  const handleFieldChange = <K extends keyof AutoscalingFormState>(
    field: K,
    value: AutoscalingFormState[K],
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleRunSimulation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAutoscalingConfig(formState);
    if (!validation.valid || !validation.config) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setResult(runAutoscalingSimulation(validation.config));
  };

  const handleReset = () => {
    setFormState(initialForm);
    setErrors({});
    setTimelineFilter("all");
    const initial = validateAutoscalingConfig(initialForm);
    setResult(runAutoscalingSimulation(initial.config!));
  };

  const filteredPoints = useMemo(() => {
    return result.points.filter((pt) => {
      if (timelineFilter === "all") return true;
      if (timelineFilter === "scaling") {
        return pt.decision === "scale_out" || pt.decision === "scale_in";
      }
      if (timelineFilter === "cooldown") {
        return pt.decision === "cooldown_hold";
      }
      return pt.decision === "at_max_cap" || pt.decision === "at_min_cap";
    });
  }, [result.points, timelineFilter]);

  return (
    <div className="space-y-6">
      {/* Honesty / Determinism Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-sky-200/90 bg-sky-50/70 px-4 py-3 text-xs leading-relaxed text-sky-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <p>
          All traffic curves and scaling events use{" "}
          <strong>deterministic, rule-based formulas</strong> (no random
          numbers). Bound to{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
            src/config/abes-cloud.ts
          </code>{" "}
          ({configBinding.configuredCount}/{configBinding.totalCount} official
          ABES defaults set—unset fields use editable simulation parameters, and
          INR cost-per-spike calculations remain deferred until official compute
          rates are loaded).
        </p>
      </div>

      {/* Controls Card */}
      <Card>
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="text-base">Simulation Policy &amp; Load</CardTitle>
          <CardDescription>
            Choose a traffic pattern, instance bounds, CPU thresholds, and
            cooldown period, then run the 24-minute simulation.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-5">
          <form onSubmit={handleRunSimulation} noValidate className="space-y-6">
            {/* Traffic Pattern Selector */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Traffic Pattern
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                {TRAFFIC_PATTERNS.map((pattern) => {
                  const selected = formState.pattern === pattern.id;
                  return (
                    <button
                      key={pattern.id}
                      type="button"
                      onClick={() => handleFieldChange("pattern", pattern.id)}
                      aria-pressed={selected}
                      className={cn(
                        "flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all",
                        selected
                          ? "border-sky-400 bg-sky-50/70 ring-1 ring-sky-200"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60",
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {pattern.label}
                        </span>
                        <Badge variant={selected ? "info" : "neutral"}>
                          {selected ? "Selected" : "Select"}
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {pattern.description}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {pattern.formulaNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Numeric Policy Parameters */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="minInstances"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Minimum Instances
                </label>
                <input
                  id="minInstances"
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={formState.minInstances}
                  onChange={(e) =>
                    handleFieldChange("minInstances", e.target.value)
                  }
                  aria-invalid={Boolean(errors.minInstances)}
                  className={cn(
                    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:ring-2 focus:outline-none",
                    errors.minInstances
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
                {errors.minInstances && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.minInstances}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="maxInstances"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Maximum Instances
                </label>
                <input
                  id="maxInstances"
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={formState.maxInstances}
                  onChange={(e) =>
                    handleFieldChange("maxInstances", e.target.value)
                  }
                  aria-invalid={Boolean(errors.maxInstances)}
                  className={cn(
                    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:ring-2 focus:outline-none",
                    errors.maxInstances
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
                {errors.maxInstances && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.maxInstances}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="scaleOutThreshold"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Scale-Out CPU (%)
                </label>
                <input
                  id="scaleOutThreshold"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={formState.scaleOutThreshold}
                  onChange={(e) =>
                    handleFieldChange("scaleOutThreshold", e.target.value)
                  }
                  aria-invalid={Boolean(errors.scaleOutThreshold)}
                  className={cn(
                    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:ring-2 focus:outline-none",
                    errors.scaleOutThreshold
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
                {errors.scaleOutThreshold && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.scaleOutThreshold}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="scaleInThreshold"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Scale-In CPU (%)
                </label>
                <input
                  id="scaleInThreshold"
                  type="number"
                  min={0}
                  max={99}
                  step={1}
                  value={formState.scaleInThreshold}
                  onChange={(e) =>
                    handleFieldChange("scaleInThreshold", e.target.value)
                  }
                  aria-invalid={Boolean(errors.scaleInThreshold)}
                  className={cn(
                    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:ring-2 focus:outline-none",
                    errors.scaleInThreshold
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
                {errors.scaleInThreshold && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.scaleInThreshold}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cooldownSeconds"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Cooldown (seconds)
                </label>
                <input
                  id="cooldownSeconds"
                  type="number"
                  min={0}
                  max={600}
                  step={60}
                  value={formState.cooldownSeconds}
                  onChange={(e) =>
                    handleFieldChange("cooldownSeconds", e.target.value)
                  }
                  aria-invalid={Boolean(errors.cooldownSeconds)}
                  className={cn(
                    "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:ring-2 focus:outline-none",
                    errors.cooldownSeconds
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
                {errors.cooldownSeconds && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.cooldownSeconds}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-slate-500">
                1 evaluation step = {result.intervalSeconds}s · Total window ={" "}
                {result.totalMinutes} minutes · Capacity = 100 demand units per
                instance
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
                >
                  <Play className="h-3.5 w-3.5 text-sky-300" />
                  Run Simulation
                </button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Summary KPIs */}
      <section
        aria-label="Simulation summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Scale-Out Events</span>
            <ArrowUpRight className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.summary.scaleOutEvents}
          </p>
          <p className="text-[11px] text-slate-500">Added +1 instance each</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Scale-In Events</span>
            <ArrowDownRight className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.summary.scaleInEvents}
          </p>
          <p className="text-[11px] text-slate-500">Removed −1 instance each</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cooldown Holds</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.summary.cooldownHolds}
          </p>
          <p className="text-[11px] text-slate-500">
            {result.config.cooldownSeconds}s stabilization
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Instance Range</span>
            <Server className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.summary.minActiveInstances}–{result.summary.peakInstances}
          </p>
          <p className="text-[11px] text-slate-500">
            Policy bounds: {result.config.minInstances}–
            {result.config.maxInstances}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Avg / Peak CPU</span>
            <Activity className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.summary.averageCpuPercent}%
          </p>
          <p className="text-[11px] text-slate-500">
            Peak: {result.summary.peakCpuPercent}%
            {result.summary.overloadedSteps > 0
              ? ` · ${result.summary.overloadedSteps} overloaded`
              : ""}
          </p>
        </Card>
      </section>

      {/* Graphs */}
      <ScalingCharts result={result} />

      {/* Decision Audit Timeline */}
      <Card>
        <CardHeader className="flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              Scaling Decision Timeline &amp; Explanations
            </CardTitle>
            <CardDescription>
              Step-by-step audit explaining why every interval scaled out,
              scaled in, held for cooldown, or stayed steady.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All Steps"],
                ["scaling", "Scaling Events"],
                ["cooldown", "Cooldown Holds"],
                ["bounds", "At Bounds"],
              ] as Array<[TimelineFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTimelineFilter(key)}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                  timelineFilter === key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {filteredPoints.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-100 bg-slate-50 py-8 text-xs text-slate-500">
              <ShieldAlert className="h-4 w-4 text-slate-400" />
              No intervals matched this filter for the current simulation run.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200/80">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5">Time</th>
                    <th className="px-3.5 py-2.5">Traffic Load</th>
                    <th className="px-3.5 py-2.5">CPU</th>
                    <th className="px-3.5 py-2.5">Instances</th>
                    <th className="px-3.5 py-2.5">Decision</th>
                    <th className="px-3.5 py-2.5">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredPoints.map((pt) => {
                    const meta = DECISION_META[pt.decision];
                    const changed = pt.instancesBefore !== pt.instancesAfter;
                    return (
                      <tr
                        key={pt.minute}
                        className={cn(
                          pt.decision === "scale_out" && "bg-sky-50/40",
                          pt.decision === "scale_in" && "bg-emerald-50/40",
                          pt.decision === "cooldown_hold" && "bg-amber-50/30",
                          pt.decision === "at_max_cap" && "bg-rose-50/30",
                        )}
                      >
                        <td className="px-3.5 py-2.5 font-mono font-medium text-slate-700">
                          {pt.label}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-600">
                          {pt.demandUnits}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono font-medium text-slate-900">
                          {pt.cpuPercent}%
                          {pt.overloaded && (
                            <span className="ml-1 text-[10px] font-semibold text-rose-600">
                              (sat.)
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-700">
                          {changed
                            ? `${pt.instancesBefore} → ${pt.instancesAfter}`
                            : pt.instancesAfter}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <Badge variant={meta.variant} dot>
                            {meta.label}
                          </Badge>
                        </td>
                        <td className="px-3.5 py-2.5 leading-relaxed text-slate-600">
                          {pt.reason}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
