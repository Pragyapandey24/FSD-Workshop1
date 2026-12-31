import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { getConfigReadinessSummary } from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";
import { CostCalculatorWorkbench } from "@/components/calculator/cost-calculator-workbench";

export const metadata: Metadata = {
  title: "Cost Calculator",
};

export const dynamic = "force-dynamic";

export default function CalculatorPage() {
  const readiness = getConfigReadinessSummary();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={readiness.isPricingReady ? "success" : "warning"} dot>
              {readiness.isPricingReady
                ? "Official Rate Card Ready"
                : `${readiness.pricingConfigured}/${readiness.pricingTotal} Rates Configured`}
            </Badge>
            <Badge variant="info">
              Currency: {ABES_CLOUD_CONFIG.provider.currencyCode} (
              {ABES_CLOUD_CONFIG.provider.currencySymbol})
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Cost Calculator
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Configure usage quantities across all{" "}
            <span className="font-medium text-slate-800">
              {readiness.pricingTotal} official ABES Cloud pricing fields
            </span>{" "}
            spanning Compute, Storage, Networking, Database, PaaS, and
            Serverless (as an approach under PaaS). Actual cost calculations
            stay disabled until official rates are provided.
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

      <CostCalculatorWorkbench />
    </div>
  );
}
