import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getDatabaseEnvStatus } from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";
import { SavedScenariosWorkbench } from "@/components/scenarios/saved-scenarios-workbench";

export const metadata: Metadata = {
  title: "Saved Scenarios",
};

export const dynamic = "force-dynamic";

export default function ScenariosPage() {
  const dbStatus = getDatabaseEnvStatus();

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
            <Badge variant="neutral">Real PostgreSQL Persistence</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Saved Scenarios
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            View, search, inspect, delete, and reopen Cloud Advisor workload
            analyses stored in Neon PostgreSQL.
          </p>
        </div>

        <Link
          href="/advisor"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-300" />
          New Advisor Analysis
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <SavedScenariosWorkbench dbConfigured={dbStatus.isConfigured} />
    </div>
  );
}
