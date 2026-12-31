import { FileCode2, Info } from "lucide-react";
import type { ConfigReadinessSummary } from "@/utils/system-status";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ConfigReadinessProps {
  readiness: ConfigReadinessSummary;
}

export function ConfigReadiness({ readiness }: ConfigReadinessProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-sky-600" />
            ABES Cloud Central Configuration
          </CardTitle>
          <CardDescription>
            Live audit of pricing and parameter slots in{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
              src/config/abes-cloud.ts
            </code>
          </CardDescription>
        </div>
        <Badge variant={readiness.isPricingReady ? "success" : "warning"} dot>
          {readiness.pricingConfigured} / {readiness.pricingTotal} rates set
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p className="leading-relaxed">
            No pricing values have been invented. All rate fields remain{" "}
            <code className="rounded bg-amber-100/80 px-1 py-0.5 font-mono text-[11px]">
              null
            </code>{" "}
            until the official {ABES_CLOUD_CONFIG.provider.name} rate card is
            added.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200/80">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-3.5 py-2.5">Category</th>
                <th className="px-3.5 py-2.5">Configured</th>
                <th className="px-3.5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {readiness.pricingByCategory.map((row) => {
                const complete = row.configured === row.total && row.total > 0;
                return (
                  <tr
                    key={row.category}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-3.5 py-2.5 font-medium text-slate-800">
                      {row.label}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-600">
                      {row.configured} / {row.total}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <Badge variant={complete ? "success" : "pending"}>
                        {complete ? "Ready" : "Pending rate"}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-slate-50/40">
                <td className="px-3.5 py-2.5 font-medium text-slate-800">
                  Auto-scaling Parameters
                </td>
                <td className="px-3.5 py-2.5 font-mono text-slate-600">
                  {readiness.autoScalingConfigured} /{" "}
                  {readiness.autoScalingTotal}
                </td>
                <td className="px-3.5 py-2.5 text-right">
                  <Badge
                    variant={
                      readiness.autoScalingConfigured ===
                        readiness.autoScalingTotal &&
                      readiness.autoScalingTotal > 0
                        ? "success"
                        : "pending"
                    }
                  >
                    {readiness.autoScalingConfigured ===
                      readiness.autoScalingTotal &&
                    readiness.autoScalingTotal > 0
                      ? "Ready"
                      : "Pending spec"}
                  </Badge>
                </td>
              </tr>
              <tr className="bg-slate-50/40">
                <td className="px-3.5 py-2.5 font-medium text-slate-800">
                  Decision Engine Weights
                </td>
                <td className="px-3.5 py-2.5 font-mono text-slate-600">
                  {readiness.criteriaWeightsConfigured} /{" "}
                  {readiness.criteriaWeightsTotal}
                </td>
                <td className="px-3.5 py-2.5 text-right">
                  <Badge
                    variant={
                      readiness.criteriaWeightsConfigured ===
                        readiness.criteriaWeightsTotal &&
                      readiness.criteriaWeightsTotal > 0
                        ? "success"
                        : "pending"
                    }
                  >
                    {readiness.criteriaWeightsConfigured ===
                      readiness.criteriaWeightsTotal &&
                    readiness.criteriaWeightsTotal > 0
                      ? "Ready"
                      : "Pending weights"}
                  </Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2">
            <p className="text-slate-400">Currency</p>
            <p className="mt-0.5 font-mono font-medium text-slate-700">
              {ABES_CLOUD_CONFIG.provider.currencyCode ?? "Unset"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2">
            <p className="text-slate-400">Region</p>
            <p className="mt-0.5 font-mono font-medium text-slate-700">
              {ABES_CLOUD_CONFIG.provider.region ?? "Unset"}
            </p>
          </div>
          <div className="col-span-2 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 sm:col-span-1">
            <p className="text-slate-400">Rate Version</p>
            <p className="mt-0.5 font-mono font-medium text-slate-700">
              {ABES_CLOUD_CONFIG.provider.pricingVersion ?? "Unset"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
