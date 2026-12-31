import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database } from "lucide-react";
import { getDatabaseEnvStatus } from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";
import { CompareScenariosWorkbench } from "@/components/compare/compare-scenarios-workbench";

export const metadata: Metadata = {
  title: "Compare Scenarios",
};

export const dynamic = "force-dynamic";

interface ComparePageProps {
  searchParams: Promise<{ ids?: string }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const dbStatus = getDatabaseEnvStatus();
  const resolved = await searchParams;
  const initialIds =
    typeof resolved.ids === "string"
      ? resolved.ids
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={dbStatus.isConfigured ? "success" : "warning"} dot>
              {dbStatus.isConfigured
                ? "Neon PostgreSQL Env Set"
                : "DATABASE_URL Not Configured"}
            </Badge>
            <Badge variant="neutral">Side-by-Side Comparison</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Compare Scenarios
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Select up to four saved Cloud Advisor scenarios from Neon PostgreSQL
            to compare their inputs, recommended service and deployment models,
            triggered rules, and recorded INR budgets side by side.
          </p>
        </div>

        <Link
          href="/scenarios"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
        >
          <Database className="h-3.5 w-3.5 text-sky-600" />
          Saved Scenarios
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CompareScenariosWorkbench
        dbConfigured={dbStatus.isConfigured}
        initialIds={initialIds}
      />
    </div>
  );
}
