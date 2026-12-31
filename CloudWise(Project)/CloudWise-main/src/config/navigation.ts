import type { ModuleStatus } from "@/config/abes-cloud";

export type NavIconKey =
  | "layout-dashboard"
  | "sparkles"
  | "calculator"
  | "activity"
  | "database"
  | "git-compare-arrows"
  | "scale";

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: NavIconKey;
  group: "core" | "planning" | "transparency";
  description: string;
  status: ModuleStatus;
  plannedCapabilities: string[];
  dependencies: string[];
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/",
    icon: "layout-dashboard",
    group: "core",
    description:
      "Workspace overview, ABES Cloud configuration readiness, and database status.",
    status: "ready",
    plannedCapabilities: [
      "Live configuration readiness summary",
      "Neon PostgreSQL environment status",
      "Quick access to every advisory module",
    ],
    dependencies: ["Central ABES Cloud configuration"],
  },
  {
    id: "advisor",
    label: "Cloud Advisor",
    href: "/advisor",
    icon: "sparkles",
    group: "core",
    description:
      "Rule-based recommendation for service model (IaaS, PaaS, SaaS) and deployment model.",
    status: "ready",
    plannedCapabilities: [
      "Guided 7-field workload profile questionnaire",
      "Explainable deterministic rule-based recommendations",
      "Service and deployment model alternative comparisons",
    ],
    dependencies: ["Deterministic rules in src/config/advisor-rules.ts"],
  },
  {
    id: "calculator",
    label: "Cost Calculator",
    href: "/calculator",
    icon: "calculator",
    group: "core",
    description:
      "Estimate compute, storage, database, networking, and serverless bills transparently.",
    status: "scaffolded",
    plannedCapabilities: [
      "Resource inputs for IaaS, PaaS, and Serverless tiers",
      "Line-item cost breakdown linked to ABES Cloud rates",
      "Sensitivity indicators when pricing inputs change",
    ],
    dependencies: ["Official ABES Cloud pricing rates in src/config/abes-cloud.ts"],
  },
  {
    id: "autoscaling",
    label: "Auto-scaling Simulator",
    href: "/autoscaling",
    icon: "activity",
    group: "core",
    description:
      "Model traffic spikes, cooldown windows, and instance scaling behavior over time.",
    status: "ready",
    plannedCapabilities: [
      "Configurable load patterns (steady, burst, periodic)",
      "Scale-out and scale-in policy evaluation timeline",
      "Idle capacity vs. responsiveness trade-off analysis",
    ],
    dependencies: [
      "Auto-scaling system parameters in src/config/abes-cloud.ts",
      "Official compute rates for cost-per-spike impact",
    ],
  },
  {
    id: "scenarios",
    label: "Saved Scenarios",
    href: "/scenarios",
    icon: "database",
    group: "planning",
    description:
      "Persist, review, and reopen workload analyses in Neon PostgreSQL.",
    status: "pending-db",
    plannedCapabilities: [
      "Create, inspect, and delete saved workload scenarios",
      "Versioned snapshot of pricing config used for each estimate",
      "Search and filter by recommended service model",
    ],
    dependencies: ["Neon PostgreSQL connection (DATABASE_URL)"],
  },
  {
    id: "compare",
    label: "Compare Scenarios",
    href: "/compare",
    icon: "git-compare-arrows",
    group: "planning",
    description:
      "Evaluate trade-offs across two or more saved architectures side by side.",
    status: "pending-db",
    plannedCapabilities: [
      "Side-by-side matrix of compute, storage, and scaling traits",
      "Cost and operational overhead delta summary",
      "Clear rationale highlighting the winner per dimension",
    ],
    dependencies: [
      "Saved Scenarios persistence (Neon PostgreSQL)",
      "Official ABES Cloud pricing rates",
    ],
  },
  {
    id: "methodology",
    label: "How We Decide",
    href: "/methodology",
    icon: "scale",
    group: "transparency",
    description:
      "Inspect every deterministic rule, precedence order, and active ABES Cloud config status.",
    status: "ready",
    plannedCapabilities: [
      "Transparent view of every service and deployment rule",
      "Conflict resolution and Serverless-under-PaaS documentation",
      "Live audit of active ABES Cloud pricing parameters",
    ],
    dependencies: ["Central ABES Cloud configuration"],
  },
];

export const NAVIGATION_GROUPS: Array<{
  id: NavigationItem["group"];
  label: string;
}> = [
  { id: "core", label: "Core Modules" },
  { id: "planning", label: "Scenarios" },
  { id: "transparency", label: "Transparency" },
];

export function getNavigationItemByPath(pathname: string): NavigationItem {
  const exact = NAVIGATION_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact;
  return NAVIGATION_ITEMS[0];
}
