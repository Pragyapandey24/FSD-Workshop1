import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { NavIcon } from "@/components/layout/nav-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function ModuleDirectory() {
  const modules = NAVIGATION_ITEMS.filter((item) => item.href !== "/");

  return (
    <section aria-label="CloudWise modules" className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Workspace Modules
          </h2>
          <p className="text-xs text-slate-500">
            Every navigation route is scaffolded and ready for sequential module
            development.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((item) => {
          const isPendingDb = item.status === "pending-db";
          return (
            <Link key={item.id} href={item.href} className="group block">
              <Card className="flex h-full flex-col justify-between gap-4 p-5 transition-all group-hover:border-sky-300/90 group-hover:shadow-sm">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-600 transition-colors group-hover:border-sky-200 group-hover:bg-sky-50 group-hover:text-sky-600">
                      <NavIcon name={item.icon} className="h-4 w-4" />
                    </div>
                    <Badge variant={isPendingDb ? "warning" : "pending"}>
                      {isPendingDb ? "DB Pending" : "Shell Ready"}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-sky-700">
                      {item.label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>

                <p className="font-mono text-[11px] text-slate-400">
                  {item.href}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
