import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { getAutoscalingConfigBinding } from "@/utils/autoscaling-engine";
import { Badge } from "@/components/ui/badge";
import { AutoscalingWorkbench } from "@/components/autoscaling/autoscaling-workbench";

export const metadata: Metadata = {
  title: "Auto-scaling Simulator",
};

export const dynamic = "force-dynamic";

export default function AutoscalingPage() {
  const binding = getAutoscalingConfigBinding(ABES_CLOUD_CONFIG);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" dot>
              Deterministic Engine Active
            </Badge>
            <Badge variant="info">Steady · Burst · Periodic</Badge>
            <Badge
              variant={
                binding.configuredCount === binding.totalCount
                  ? "success"
                  : "warning"
              }
            >
              {binding.configuredCount}/{binding.totalCount} ABES Defaults Set
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Auto-scaling Simulator
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Simulate horizontal scale-out and scale-in behavior across Steady,
            Burst, and Periodic traffic patterns with configurable instance
            bounds, CPU thresholds, and cooldown stabilization windows.
          </p>
        </div>

        <Link
          href="/calculator"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <Calculator className="h-3.5 w-3.5 text-sky-600" />
          Cost Calculator
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AutoscalingWorkbench />
    </div>
  );
}
