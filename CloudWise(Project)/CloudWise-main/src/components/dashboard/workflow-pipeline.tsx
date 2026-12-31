import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NavIcon } from "@/components/layout/nav-icon";
import type { NavIconKey } from "@/config/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WorkflowStage {
  step: string;
  title: string;
  description: string;
  href: string;
  icon: NavIconKey;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: "01",
    title: "Select Model",
    description: "Score workload traits across IaaS, PaaS, and Serverless.",
    href: "/advisor",
    icon: "sparkles",
  },
  {
    step: "02",
    title: "Estimate Cost",
    description: "Apply official ABES Cloud rates to compute and storage usage.",
    href: "/calculator",
    icon: "calculator",
  },
  {
    step: "03",
    title: "Simulate Scaling",
    description: "Inspect capacity response across steady and burst traffic.",
    href: "/autoscaling",
    icon: "activity",
  },
  {
    step: "04",
    title: "Compare & Audit",
    description: "Review trade-offs side by side with transparent rules.",
    href: "/compare",
    icon: "git-compare-arrows",
  },
];

export function WorkflowPipeline() {
  return (
    <Card>
      <CardHeader className="flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Advisory Workflow</CardTitle>
          <CardDescription>
            End-to-end decision pipeline connecting every CloudWise module.
          </CardDescription>
        </div>
        <Link
          href="/methodology"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800"
        >
          How We Decide
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STAGES.map((stage) => (
            <Link
              key={stage.step}
              href={stage.href}
              className="group flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition-all hover:border-sky-200 hover:bg-sky-50/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-slate-400 group-hover:text-sky-600">
                  STEP {stage.step}
                </span>
                <NavIcon
                  name={stage.icon}
                  className="h-4 w-4 text-slate-400 transition-colors group-hover:text-sky-600"
                />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {stage.title}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  {stage.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
