import { Cpu, Database, Layers, LayoutGrid } from "lucide-react";
import type {
  ConfigReadinessSummary,
  DatabaseEnvStatus,
} from "@/utils/system-status";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { formatCompletionRatio } from "@/utils/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StatusOverviewProps {
  readiness: ConfigReadinessSummary;
  dbStatus: DatabaseEnvStatus;
}

export function StatusOverview({ readiness, dbStatus }: StatusOverviewProps) {
  const activeCount = NAVIGATION_ITEMS.filter(
    (item) => item.status === "ready",
  ).length;
  const totalModules = NAVIGATION_ITEMS.length;

  const metrics = [
    {
      id: "pricing",
      label: "ABES Pricing Parameters",
      value: `${readiness.pricingConfigured} / ${readiness.pricingTotal}`,
      detail: `${formatCompletionRatio(readiness.pricingConfigured, readiness.pricingTotal)} configured · awaiting rate card`,
      badge: readiness.isPricingReady ? "Ready" : "Pending",
      badgeVariant: (readiness.isPricingReady ? "success" : "warning") as
        | "success"
        | "warning",
      icon: Cpu,
      iconTone: "bg-amber-50 text-amber-700 border-amber-200/70",
    },
    {
      id: "models",
      label: "Service Models Modeled",
      value: String(ABES_CLOUD_CONFIG.serviceModels.length),
      detail: ABES_CLOUD_CONFIG.serviceModels.map((m) => m.name).join(" · "),
      badge: "Defined",
      badgeVariant: "info" as const,
      icon: Layers,
      iconTone: "bg-sky-50 text-sky-700 border-sky-200/70",
    },
    {
      id: "modules",
      label: "Navigation Modules",
      value: `${activeCount} / ${totalModules}`,
      detail: "Dashboard live · 6 module routes scaffolded",
      badge: "Layout Ready",
      badgeVariant: "success" as const,
      icon: LayoutGrid,
      iconTone: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    },
    {
      id: "database",
      label: "Database Connection",
      value: dbStatus.isConfigured ? "Env Set" : "Deferred",
      detail: `${dbStatus.provider} (${dbStatus.envVarName})`,
      badge: dbStatus.isConfigured ? "Pending Driver" : "Later Step",
      badgeVariant: "pending" as const,
      icon: Database,
      iconTone: "bg-slate-100 text-slate-600 border-slate-200/80",
    },
  ];

  return (
    <section
      aria-label="Workspace readiness overview"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card
            key={metric.id}
            className="flex flex-col justify-between gap-4 p-5 transition-colors hover:border-slate-300/90"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${metric.iconTone}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <Badge variant={metric.badgeVariant}>{metric.badge}</Badge>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                {metric.label}
              </p>
              <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
                {metric.value}
              </p>
              <p className="text-[11px] leading-relaxed text-slate-500">
                {metric.detail}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
