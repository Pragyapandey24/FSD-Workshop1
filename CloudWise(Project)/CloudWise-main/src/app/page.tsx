import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import {
  getConfigReadinessSummary,
  getDatabaseEnvStatus,
} from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";
import { StatusOverview } from "@/components/dashboard/status-overview";
import { WorkflowPipeline } from "@/components/dashboard/workflow-pipeline";
import { ConfigReadiness } from "@/components/dashboard/config-readiness";
import { ServiceModelsOverview } from "@/components/dashboard/service-models-overview";
import { ModuleDirectory } from "@/components/dashboard/module-directory";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const readiness = getConfigReadinessSummary();
  const dbStatus = getDatabaseEnvStatus();

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Page Hero */}
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info" dot>
              {ABES_CLOUD_CONFIG.provider.name} Workspace
            </Badge>
            <Badge variant="neutral">
              Initial Setup · v{ABES_CLOUD_CONFIG.app.version}
            </Badge>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            CloudWise Control Center
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Transparent cloud service model selection, cost modeling, and
            auto-scaling simulation for{" "}
            <span className="font-medium text-slate-800">
              {ABES_CLOUD_CONFIG.provider.name}
            </span>
            . This initial setup establishes the shared layout, central
            configuration, utilities, and API health endpoints without invented
            pricing or mock database data.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-300" />
            Explore Cloud Advisor
          </Link>
          <Link
            href="/methodology"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            How We Decide
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Honest Readiness KPIs */}
      <StatusOverview readiness={readiness} dbStatus={dbStatus} />

      {/* Advisory Workflow */}
      <WorkflowPipeline />

      {/* Central Config Matrix & Service Model Responsibilities */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ConfigReadiness readiness={readiness} />
        </div>
        <div className="lg:col-span-5">
          <ServiceModelsOverview />
        </div>
      </section>

      {/* Module Directory */}
      <ModuleDirectory />
    </div>
  );
}
