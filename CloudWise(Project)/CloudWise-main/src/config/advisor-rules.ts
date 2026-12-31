import type {
  CloudDeploymentModelId,
  CloudServiceModelId,
} from "@/config/abes-cloud";

export type ApplicationType =
  | "ready_to_use_software"
  | "custom_web_api"
  | "event_driven_jobs"
  | "legacy_or_custom_os"
  | "data_research_platform";

export type ExpectedTraffic =
  | "low_internal"
  | "moderate_department"
  | "high_campus_or_public"
  | "uncertain_early_stage";

export type ControlRequirement =
  | "none_app_only"
  | "app_code_only"
  | "full_os_infra";

export type MaintenancePreference =
  | "minimal_vendor_managed"
  | "managed_platform"
  | "self_managed";

export type DataSecurityRequirement =
  | "general_no_restriction"
  | "sensitive_on_campus_mixed"
  | "campus_only_strict"
  | "shared_institutional";

export type WorkloadVariability =
  | "steady_predictable"
  | "seasonal_spikes"
  | "bursty_unpredictable";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  description: string;
}

export interface DeterministicRuleDefinition {
  id: string;
  category: "service_model" | "deployment_model" | "architecture_approach";
  target: string;
  priority: number;
  title: string;
  conditionSummary: string;
  rationale: string;
}

export const APPLICATION_TYPE_OPTIONS: SelectOption<ApplicationType>[] = [
  {
    value: "ready_to_use_software",
    label: "Ready-to-Use Software",
    description:
      "Standard productivity, LMS, email, ticketing, CRM, or collaboration tools used out of the box.",
  },
  {
    value: "custom_web_api",
    label: "Custom Web, Mobile, or API App",
    description:
      "In-house applications built by developers and deployed to a managed runtime.",
  },
  {
    value: "event_driven_jobs",
    label: "Event-Driven Tasks / Microservices",
    description:
      "Short-lived jobs, webhooks, notifications, or API handlers triggered by events.",
  },
  {
    value: "data_research_platform",
    label: "Shared Academic / Research Platform",
    description:
      "Joint analytics, datasets, or lab portals operated for departments or partner institutions.",
  },
  {
    value: "legacy_or_custom_os",
    label: "Legacy System or Custom OS Stack",
    description:
      "Specialized software needing specific OS kernels, drivers, daemons, or low-level networking.",
  },
];

export const EXPECTED_TRAFFIC_OPTIONS: SelectOption<ExpectedTraffic>[] = [
  {
    value: "low_internal",
    label: "Low / Small Team",
    description: "Small internal group or pilot project with light concurrent usage.",
  },
  {
    value: "moderate_department",
    label: "Moderate / Department-Wide",
    description: "Regular usage across a department, lab, or course cohort.",
  },
  {
    value: "high_campus_or_public",
    label: "High / Campus-Wide or Public",
    description: "Broad concurrent traffic across the full campus or external users.",
  },
  {
    value: "uncertain_early_stage",
    label: "Uncertain / Early Stage",
    description: "Traffic volume is still evolving or difficult to forecast.",
  },
];

export const CONTROL_REQUIREMENT_OPTIONS: SelectOption<ControlRequirement>[] = [
  {
    value: "none_app_only",
    label: "Application Settings Only",
    description: "No need to manage servers, runtimes, or operating systems.",
  },
  {
    value: "app_code_only",
    label: "Application & Code Control",
    description: "Deploy custom code and configuration without managing underlying servers.",
  },
  {
    value: "full_os_infra",
    label: "OS-Level & Infrastructure Control",
    description: "Direct root/OS access, custom packages, networking rules, and VM management.",
  },
];

export const MAINTENANCE_PREFERENCE_OPTIONS: SelectOption<MaintenancePreference>[] = [
  {
    value: "minimal_vendor_managed",
    label: "Minimal Technical Maintenance",
    description: "Provider handles software updates, availability, and operations end to end.",
  },
  {
    value: "managed_platform",
    label: "Managed Platform (Focus on Code)",
    description: "Team maintains application code; platform handles OS patching and server upkeep.",
  },
  {
    value: "self_managed",
    label: "Self-Managed Infrastructure",
    description: "Team is willing to handle OS patching, scaling policies, security hardening, and VMs.",
  },
];

export const DATA_SECURITY_OPTIONS: SelectOption<DataSecurityRequirement>[] = [
  {
    value: "general_no_restriction",
    label: "General Workload (No Campus-Only Restriction)",
    description: "Standard security controls without mandatory on-campus hosting.",
  },
  {
    value: "sensitive_on_campus_mixed",
    label: "Mixed (Sensitive Data on Campus + Public Tiers)",
    description: "Confidential data must stay on campus while other components run on public cloud.",
  },
  {
    value: "campus_only_strict",
    label: "Campus-Controlled Infrastructure & Data",
    description: "Strict requirement for campus-owned/controlled servers and local data residency.",
  },
  {
    value: "shared_institutional",
    label: "Shared Across Partner Institutions",
    description: "Multiple colleges or organizations share common governance and compliance needs.",
  },
];

export const WORKLOAD_VARIABILITY_OPTIONS: SelectOption<WorkloadVariability>[] = [
  {
    value: "steady_predictable",
    label: "Steady & Predictable",
    description: "Consistent day-to-day usage with minor fluctuations.",
  },
  {
    value: "seasonal_spikes",
    label: "Seasonal / Scheduled Spikes",
    description: "Predictable peaks such as exams, admissions, registrations, or semester events.",
  },
  {
    value: "bursty_unpredictable",
    label: "Bursty / Unpredictable / Event-Driven",
    description: "Irregular demand spikes mixed with idle or low-activity windows.",
  },
];

/**
 * Explicit, auditable deterministic rule catalog.
 * No numerical weights are invented or applied here.
 */
export const SERVICE_MODEL_RULES: Record<
  CloudServiceModelId,
  DeterministicRuleDefinition
> = {
  iaas: {
    id: "SM-01",
    category: "service_model",
    target: "IaaS",
    priority: 1,
    title: "Infrastructure & OS Control Requirement",
    conditionSummary:
      "Infrastructure Control = OS-Level & Infrastructure Control OR Maintenance = Self-Managed Infrastructure OR Application Type = Legacy / Custom OS Stack",
    rationale:
      "IaaS is selected when workloads require OS-level control, custom networking, or direct infrastructure management that PaaS and SaaS do not expose.",
  },
  saas: {
    id: "SM-03",
    category: "service_model",
    target: "SaaS",
    priority: 2,
    title: "Ready-to-Use Software & Minimal Maintenance",
    conditionSummary:
      "No IaaS rule triggered AND (Application Type = Ready-to-Use Software OR [Control = Application Settings Only AND Maintenance = Minimal Technical Maintenance for non-custom-code workloads])",
    rationale:
      "SaaS is selected when the goal is ready-to-use software with minimal technical maintenance and no server or OS management.",
  },
  paas: {
    id: "SM-02",
    category: "service_model",
    target: "PaaS",
    priority: 3,
    title: "Managed Application Deployment",
    conditionSummary:
      "No IaaS or SaaS rule triggered (custom apps, event-driven jobs, or managed runtime deployment without managing underlying servers)",
    rationale:
      "PaaS is selected when teams want to deploy and scale applications without managing underlying servers or operating systems.",
  },
};

export const SERVERLESS_ARCHITECTURE_RULE: DeterministicRuleDefinition = {
  id: "AR-01",
  category: "architecture_approach",
  target: "Serverless (under PaaS)",
  priority: 1,
  title: "Serverless Compute Approach",
  conditionSummary:
    "Recommended Service Model = PaaS AND (Application Type = Event-Driven Tasks OR Workload Variability = Bursty / Unpredictable)",
  rationale:
    "Serverless is an architecture/compute approach under PaaS—not a fourth service model—well suited for event-driven handlers or bursty workloads with idle periods.",
};

export const DEPLOYMENT_MODEL_RULES: Record<
  CloudDeploymentModelId,
  DeterministicRuleDefinition
> = {
  private: {
    id: "DM-01",
    category: "deployment_model",
    target: "Private Cloud",
    priority: 1,
    title: "Campus-Controlled Infrastructure & Data",
    conditionSummary:
      "Data Security = Campus-Controlled Infrastructure & Data",
    rationale:
      "Private Cloud is selected for workloads that must operate strictly within campus-controlled infrastructure and data boundaries.",
  },
  hybrid: {
    id: "DM-02",
    category: "deployment_model",
    target: "Hybrid Cloud",
    priority: 2,
    title: "Split Sensitive On-Campus & Public Workloads",
    conditionSummary:
      "Data Security = Mixed (Sensitive Data on Campus + Public Tiers)",
    rationale:
      "Hybrid Cloud keeps sensitive data on campus while allowing other components or public tiers to run on public cloud.",
  },
  community: {
    id: "DM-03",
    category: "deployment_model",
    target: "Community Cloud",
    priority: 3,
    title: "Shared Multi-Institution Requirements",
    conditionSummary:
      "Data Security = Shared Across Partner Institutions",
    rationale:
      "Community Cloud serves infrastructure shared by institutions that follow common governance, academic, or compliance requirements.",
  },
  public: {
    id: "DM-04",
    category: "deployment_model",
    target: "Public Cloud",
    priority: 4,
    title: "General Workloads Without Campus-Only Restrictions",
    conditionSummary:
      "Data Security = General Workload (No Campus-Only Restriction)",
    rationale:
      "Public Cloud fits general workloads that do not require campus-only data residency or shared institutional governance.",
  },
};

export function getOptionLabel<T extends string>(
  options: SelectOption<T>[],
  value: T,
): string {
  return options.find((opt) => opt.value === value)?.label ?? value;
}
