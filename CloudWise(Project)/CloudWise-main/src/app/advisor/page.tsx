import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale, ShieldCheck } from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { getConfigReadinessSummary } from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";
import { CloudAdvisorWorkbench } from "@/components/advisor/cloud-advisor-workbench";

export const metadata: Metadata = {
  title: "Cloud Advisor",
};

interface AdvisorPageProps {
  searchParams: Promise<{ scenarioId?: string }>;
}

export default async function AdvisorPage({ searchParams }: AdvisorPageProps) {
  const readiness = getConfigReadinessSummary();
  const resolvedParams = await searchParams;
  const initialScenarioId =
    typeof resolvedParams.scenarioId === "string" &&
    resolvedParams.scenarioId.trim().length > 0
      ? resolvedParams.scenarioId.trim()
      : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" dot>
              Rule-Based Engine Active
            </Badge>
            <Badge variant="info">
              Currency: {ABES_CLOUD_CONFIG.provider.currencyCode} (
              {ABES_CLOUD_CONFIG.provider.currencySymbol})
            </Badge>
            <Badge variant={readiness.isPricingReady ? "success" : "warning"}>
              {readiness.pricingConfigured}/{readiness.pricingTotal} ABES Rates
              Set
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Cloud Advisor
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Describe your workload to receive transparent, deterministic
            recommendations for both a cloud{" "}
            <span className="font-medium text-slate-800">
              service model (IaaS, PaaS, or SaaS)
            </span>{" "}
            and a{" "}
            <span className="font-medium text-slate-800">
              deployment model (Public, Private, Hybrid, or Community Cloud)
            </span>
            . Serverless is treated as an implementation approach under PaaS.
          </p>
        </div>

        <Link
          href="/methodology"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <Scale className="h-3.5 w-3.5 text-sky-600" />
          How We Decide
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <p>
          <span className="font-semibold text-slate-800">
            No invented weights or fake scores:
          </span>{" "}
          recommendations use deterministic, auditable rules documented in{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
            src/config/advisor-rules.ts
          </code>
          . Weighted scoring remains disabled until official scoring weights
          are supplied.
        </p>
      </div>

      <CloudAdvisorWorkbench initialScenarioId={initialScenarioId} />
    </div>
  );
}
