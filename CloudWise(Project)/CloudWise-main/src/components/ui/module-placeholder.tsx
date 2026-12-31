import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Database, Info } from "lucide-react";
import type { NavigationItem } from "@/config/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ModulePlaceholderProps {
  module: NavigationItem;
  extraNotice?: {
    title: string;
    description: string;
    tone: "warning" | "info";
  };
}

export function ModulePlaceholder({
  module,
  extraNotice,
}: ModulePlaceholderProps) {
  const isPendingDb = module.status === "pending-db";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {module.label}
            </h1>
            <Badge variant={isPendingDb ? "warning" : "info"} dot>
              {isPendingDb ? "Awaiting Neon DB" : "Module Shell Ready"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            {module.description}
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      {extraNotice && (
        <div
          className={
            extraNotice.tone === "warning"
              ? "flex items-start gap-3 rounded-xl border border-amber-200/90 bg-amber-50/70 px-4 py-3.5 text-amber-900"
              : "flex items-start gap-3 rounded-xl border border-sky-200/90 bg-sky-50/70 px-4 py-3.5 text-sky-900"
          }
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-0.5 text-xs leading-relaxed">
            <p className="font-semibold">{extraNotice.title}</p>
            <p className="opacity-90">{extraNotice.description}</p>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-sky-600" />
              Scheduled for Next Implementation Step
            </CardTitle>
            <CardDescription>
              This route is wired into the shared CloudWise navigation and layout.
              No placeholder data, fake calculations, or mock database rows are
              rendered.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Planned Capabilities
            </p>
            <ul className="space-y-2.5">
              {module.plannedCapabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-slate-500" />
              Prerequisites
            </CardTitle>
            <CardDescription>
              Inputs required before activating this module&apos;s interactive logic.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {module.dependencies.map((dependency) => (
              <div
                key={dependency}
                className="rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700"
              >
                {dependency}
              </div>
            ))}
            <div className="pt-2">
              <p className="text-[11px] leading-relaxed text-slate-500">
                Central configuration file:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                  src/config/abes-cloud.ts
                </code>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
