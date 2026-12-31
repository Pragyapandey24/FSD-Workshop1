import {
  ABES_CLOUD_CONFIG,
  type CloudDeploymentModelId,
  type CloudServiceModelId,
  type DeploymentModelDefinition,
  type ServiceModelDefinition,
} from "@/config/abes-cloud";
import {
  APPLICATION_TYPE_OPTIONS,
  CONTROL_REQUIREMENT_OPTIONS,
  DATA_SECURITY_OPTIONS,
  DEPLOYMENT_MODEL_RULES,
  EXPECTED_TRAFFIC_OPTIONS,
  MAINTENANCE_PREFERENCE_OPTIONS,
  SERVERLESS_ARCHITECTURE_RULE,
  SERVICE_MODEL_RULES,
  getOptionLabel,
  type ApplicationType,
  type ControlRequirement,
  type DataSecurityRequirement,
  type ExpectedTraffic,
  type MaintenancePreference,
  type WorkloadVariability,
} from "@/config/advisor-rules";
import { formatConfiguredCurrency } from "@/utils/format";

export interface AdvisorFormState {
  applicationType: ApplicationType | "";
  expectedTraffic: ExpectedTraffic | "";
  monthlyBudgetInr: string;
  controlRequirement: ControlRequirement | "";
  maintenancePreference: MaintenancePreference | "";
  dataSecurity: DataSecurityRequirement | "";
  workloadVariability: WorkloadVariability | "";
}

export interface ValidatedAdvisorInput {
  applicationType: ApplicationType;
  expectedTraffic: ExpectedTraffic;
  monthlyBudgetInr: number;
  controlRequirement: ControlRequirement;
  maintenancePreference: MaintenancePreference;
  dataSecurity: DataSecurityRequirement;
  workloadVariability: WorkloadVariability;
}

export type AdvisorFieldErrors = Partial<Record<keyof AdvisorFormState, string>>;

export interface RuleClauseCheck {
  label: string;
  matched: boolean;
  detail: string;
}

export interface ServiceModelEvaluation {
  model: ServiceModelDefinition;
  ruleId: string;
  status: "recommended" | "alternative";
  ruleTriggered: boolean;
  matchedReasons: string[];
  unmatchedNotes: string[];
  checks: RuleClauseCheck[];
  tradeOff: string;
}

export interface DeploymentModelEvaluation {
  model: DeploymentModelDefinition;
  ruleId: string;
  status: "recommended" | "alternative";
  ruleTriggered: boolean;
  matchedReasons: string[];
  unmatchedNotes: string[];
  tradeOff: string;
}

export interface AdvisorRecommendation {
  input: ValidatedAdvisorInput;
  recommendedServiceModel: CloudServiceModelId;
  recommendedDeploymentModel: CloudDeploymentModelId;
  serviceRuleId: string;
  deploymentRuleId: string;
  primaryServiceReasons: string[];
  primaryDeploymentReasons: string[];
  serverlessNote: {
    applicable: boolean;
    ruleId: string;
    title: string;
    description: string;
  };
  conflictNotes: string[];
  workloadContextNotes: string[];
  budgetContext: {
    amountInr: number;
    formattedInr: string;
    note: string;
  };
  serviceEvaluations: ServiceModelEvaluation[];
  deploymentEvaluations: DeploymentModelEvaluation[];
  triggeredRuleIds: string[];
  methodologyMode: "deterministic-rules";
}

export const INITIAL_ADVISOR_FORM_STATE: AdvisorFormState = {
  applicationType: "",
  expectedTraffic: "",
  monthlyBudgetInr: "",
  controlRequirement: "",
  maintenancePreference: "",
  dataSecurity: "",
  workloadVariability: "",
};

/**
 * Validate all 7 required Cloud Advisor inputs without assuming defaults.
 */
export function validateAdvisorInput(state: AdvisorFormState): {
  valid: boolean;
  errors: AdvisorFieldErrors;
  data?: ValidatedAdvisorInput;
} {
  const errors: AdvisorFieldErrors = {};

  if (!state.applicationType) {
    errors.applicationType = "Please select an application type.";
  }
  if (!state.expectedTraffic) {
    errors.expectedTraffic = "Please select the expected traffic level.";
  }

  const trimmedBudget = state.monthlyBudgetInr.trim();
  let parsedBudget = NaN;
  if (!trimmedBudget) {
    errors.monthlyBudgetInr = "Please enter your monthly budget in INR (₹).";
  } else {
    parsedBudget = Number(trimmedBudget);
    if (!Number.isFinite(parsedBudget) || Number.isNaN(parsedBudget)) {
      errors.monthlyBudgetInr = "Enter a valid numeric budget amount in INR (₹).";
    } else if (parsedBudget < 0) {
      errors.monthlyBudgetInr = "Monthly budget cannot be negative.";
    }
  }

  if (!state.controlRequirement) {
    errors.controlRequirement =
      "Please select your infrastructure control requirement.";
  }
  if (!state.maintenancePreference) {
    errors.maintenancePreference =
      "Please select your maintenance preference.";
  }
  if (!state.dataSecurity) {
    errors.dataSecurity = "Please select a data security requirement.";
  }
  if (!state.workloadVariability) {
    errors.workloadVariability = "Please select the workload variability.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      applicationType: state.applicationType as ApplicationType,
      expectedTraffic: state.expectedTraffic as ExpectedTraffic,
      monthlyBudgetInr: parsedBudget,
      controlRequirement: state.controlRequirement as ControlRequirement,
      maintenancePreference: state.maintenancePreference as MaintenancePreference,
      dataSecurity: state.dataSecurity as DataSecurityRequirement,
      workloadVariability: state.workloadVariability as WorkloadVariability,
    },
  };
}

/**
 * Deterministic, rule-based Cloud Advisor engine.
 *
 * Guarantees:
 * - Zero invented numerical scoring weights.
 * - Zero hardcoded mock recommendations.
 * - Zero invented ABES Cloud pricing comparisons.
 * - Every decision maps directly to a documented rule ID in src/config/advisor-rules.ts.
 */
export function evaluateCloudAdvisor(
  input: ValidatedAdvisorInput,
): AdvisorRecommendation {
  const conflictNotes: string[] = [];
  const workloadContextNotes: string[] = [];

  // ----- Service Model Rule Evaluation (SM-01, SM-03, SM-02) -----
  const iaasControlMatch = input.controlRequirement === "full_os_infra";
  const iaasMaintenanceMatch = input.maintenancePreference === "self_managed";
  const iaasAppMatch = input.applicationType === "legacy_or_custom_os";
  const iaasTriggered = iaasControlMatch || iaasMaintenanceMatch || iaasAppMatch;

  const isReadyToUseApp = input.applicationType === "ready_to_use_software";
  const isCustomAppOrData =
    input.applicationType === "custom_web_api" ||
    input.applicationType === "event_driven_jobs" ||
    input.applicationType === "data_research_platform";
  const wantsMinimalMaintenance =
    input.maintenancePreference === "minimal_vendor_managed";
  const wantsAppOnlyControl = input.controlRequirement === "none_app_only";

  const saasEligible =
    !iaasTriggered &&
    (isReadyToUseApp ||
      (wantsMinimalMaintenance && wantsAppOnlyControl && !isCustomAppOrData));

  let recommendedServiceModel: CloudServiceModelId;
  if (iaasTriggered) {
    recommendedServiceModel = "iaas";
  } else if (saasEligible) {
    recommendedServiceModel = "saas";
  } else {
    recommendedServiceModel = "paas";
  }

  // Document explicit input tensions so users understand rule precedence.
  if (iaasTriggered && isReadyToUseApp) {
    conflictNotes.push(
      "You selected Ready-to-Use Software alongside OS-level control or self-managed maintenance. Rule SM-01 (IaaS) takes precedence because SaaS cannot expose OS-level infrastructure management.",
    );
  }
  if (iaasTriggered && wantsMinimalMaintenance) {
    conflictNotes.push(
      "You requested Minimal Technical Maintenance along with OS-level control or a legacy stack. Running IaaS increases operational responsibility for OS patching and uptime.",
    );
  }
  if (
    recommendedServiceModel === "saas" &&
    input.controlRequirement === "app_code_only"
  ) {
    conflictNotes.push(
      "You selected Ready-to-Use Software with Application & Code Control. SaaS removes server maintenance but restricts custom runtime modifications—consider PaaS if you need custom code deployment.",
    );
  }
  if (
    recommendedServiceModel === "paas" &&
    isCustomAppOrData &&
    wantsMinimalMaintenance &&
    wantsAppOnlyControl
  ) {
    conflictNotes.push(
      "Because your application type involves custom code, events, or a research platform, PaaS (SM-02) is recommended over SaaS so you can deploy custom logic without managing servers.",
    );
  }

  // Build transparent service model evaluations
  const iaasReasons: string[] = [];
  if (iaasControlMatch) {
    iaasReasons.push(
      "Requires OS-level control and direct infrastructure management.",
    );
  }
  if (iaasMaintenanceMatch) {
    iaasReasons.push(
      "Team prefers self-managed infrastructure (OS patching, networking, VMs).",
    );
  }
  if (iaasAppMatch) {
    iaasReasons.push(
      "Legacy system or custom OS stack typically requires virtual machines and low-level configuration.",
    );
  }

  const saasReasons: string[] = [];
  if (isReadyToUseApp) {
    saasReasons.push(
      "Application type is ready-to-use software that does not require building custom infrastructure.",
    );
  }
  if (wantsMinimalMaintenance) {
    saasReasons.push(
      "Minimal technical maintenance preference aligns with provider-managed software.",
    );
  }
  if (wantsAppOnlyControl) {
    saasReasons.push(
      "Only application-level settings and user access control are needed.",
    );
  }

  const paasReasons: string[] = [];
  if (input.controlRequirement === "app_code_only") {
    paasReasons.push(
      "Needs application and code control without managing underlying servers or OS.",
    );
  }
  if (input.maintenancePreference === "managed_platform") {
    paasReasons.push(
      "Managed platform preference lets the team focus on code while the provider patches OS and runtimes.",
    );
  }
  if (isCustomAppOrData) {
    paasReasons.push(
      `${getOptionLabel(APPLICATION_TYPE_OPTIONS, input.applicationType)} maps cleanly to managed application deployment.`,
    );
  }

  const serviceModelMap = Object.fromEntries(
    ABES_CLOUD_CONFIG.serviceModels.map((model) => [model.id, model]),
  ) as Record<CloudServiceModelId, ServiceModelDefinition>;

  const serviceEvaluations: ServiceModelEvaluation[] = [
    {
      model: serviceModelMap.iaas,
      ruleId: SERVICE_MODEL_RULES.iaas.id,
      status: recommendedServiceModel === "iaas" ? "recommended" : "alternative",
      ruleTriggered: iaasTriggered,
      matchedReasons:
        iaasReasons.length > 0
          ? iaasReasons
          : ["No OS-level control, self-management, or legacy stack trigger was selected."],
      unmatchedNotes: iaasTriggered
        ? []
        : ["Your inputs do not require managing raw VMs, operating systems, or host networking."],
      checks: [
        {
          label: "OS-level & infra control",
          matched: iaasControlMatch,
          detail: getOptionLabel(CONTROL_REQUIREMENT_OPTIONS, input.controlRequirement),
        },
        {
          label: "Self-managed maintenance",
          matched: iaasMaintenanceMatch,
          detail: getOptionLabel(MAINTENANCE_PREFERENCE_OPTIONS, input.maintenancePreference),
        },
        {
          label: "Legacy / custom OS stack",
          matched: iaasAppMatch,
          detail: getOptionLabel(APPLICATION_TYPE_OPTIONS, input.applicationType),
        },
      ],
      tradeOff:
        "Maximum flexibility and OS control, in exchange for higher patching, security, and ops overhead.",
    },
    {
      model: serviceModelMap.paas,
      ruleId: SERVICE_MODEL_RULES.paas.id,
      status: recommendedServiceModel === "paas" ? "recommended" : "alternative",
      ruleTriggered: !iaasTriggered && !saasEligible,
      matchedReasons:
        paasReasons.length > 0
          ? paasReasons
          : ["Default managed deployment tier when neither IaaS nor SaaS rules exclusively fit."],
      unmatchedNotes:
        recommendedServiceModel === "paas"
          ? []
          : iaasTriggered
            ? ["Overridden by rule SM-01 because your workload requires OS-level or self-managed control."]
            : ["Overridden by rule SM-03 because ready-to-use SaaS requires less maintenance than custom deployment."],
      checks: [
        {
          label: "App & code control only",
          matched: input.controlRequirement === "app_code_only",
          detail: getOptionLabel(CONTROL_REQUIREMENT_OPTIONS, input.controlRequirement),
        },
        {
          label: "Managed platform preference",
          matched: input.maintenancePreference === "managed_platform",
          detail: getOptionLabel(MAINTENANCE_PREFERENCE_OPTIONS, input.maintenancePreference),
        },
        {
          label: "Custom app / event / research workload",
          matched: isCustomAppOrData,
          detail: getOptionLabel(APPLICATION_TYPE_OPTIONS, input.applicationType),
        },
      ],
      tradeOff:
        "Removes server and OS upkeep while preserving application flexibility; less low-level control than IaaS.",
    },
    {
      model: serviceModelMap.saas,
      ruleId: SERVICE_MODEL_RULES.saas.id,
      status: recommendedServiceModel === "saas" ? "recommended" : "alternative",
      ruleTriggered: saasEligible,
      matchedReasons:
        saasReasons.length > 0
          ? saasReasons
          : ["No ready-to-use software or minimal-maintenance trigger matched."],
      unmatchedNotes: saasEligible
        ? []
        : iaasTriggered
          ? ["Cannot satisfy rule SM-01 OS-level control or self-managed infrastructure needs."]
          : ["Custom application/event/research workloads typically require deployment control via PaaS."],
      checks: [
        {
          label: "Ready-to-use software",
          matched: isReadyToUseApp,
          detail: getOptionLabel(APPLICATION_TYPE_OPTIONS, input.applicationType),
        },
        {
          label: "Minimal technical maintenance",
          matched: wantsMinimalMaintenance,
          detail: getOptionLabel(MAINTENANCE_PREFERENCE_OPTIONS, input.maintenancePreference),
        },
        {
          label: "Application settings only",
          matched: wantsAppOnlyControl,
          detail: getOptionLabel(CONTROL_REQUIREMENT_OPTIONS, input.controlRequirement),
        },
      ],
      tradeOff:
        "Fastest adoption and lowest maintenance, with limited customization and no OS/runtime access.",
    },
  ];

  // ----- Serverless Implementation Approach Note (AR-01, strictly under PaaS) -----
  const serverlessTriggered =
    recommendedServiceModel === "paas" &&
    (input.applicationType === "event_driven_jobs" ||
      input.workloadVariability === "bursty_unpredictable");

  const serverlessNote = {
    applicable: serverlessTriggered,
    ruleId: SERVERLESS_ARCHITECTURE_RULE.id,
    title: serverlessTriggered
      ? "Recommended Approach under PaaS: Serverless"
      : "Note on Serverless",
    description: serverlessTriggered
      ? "Because your workload is event-driven or bursty/unpredictable, consider a Serverless compute approach under PaaS. Serverless is an architecture/compute approach—not a fourth service model—that helps avoid running idle servers between spikes."
      : "Serverless is treated in CloudWise as an implementation approach under PaaS (not a fourth service model). It applies primarily when PaaS is selected for event-driven or bursty workloads.",
  };

  // ----- Deployment Model Rule Evaluation (DM-01..DM-04) -----
  let recommendedDeploymentModel: CloudDeploymentModelId;
  switch (input.dataSecurity) {
    case "campus_only_strict":
      recommendedDeploymentModel = "private";
      break;
    case "sensitive_on_campus_mixed":
      recommendedDeploymentModel = "hybrid";
      break;
    case "shared_institutional":
      recommendedDeploymentModel = "community";
      break;
    case "general_no_restriction":
    default:
      recommendedDeploymentModel = "public";
      break;
  }

  if (
    input.applicationType === "data_research_platform" &&
    input.dataSecurity === "general_no_restriction"
  ) {
    conflictNotes.push(
      "Your application is a Shared Academic / Research Platform with no campus-only restriction. Public Cloud matches rule DM-04, though Community Cloud is worth reviewing if partner institutions share governance.",
    );
  }

  const deploymentModelMap = Object.fromEntries(
    ABES_CLOUD_CONFIG.deploymentModels.map((model) => [model.id, model]),
  ) as Record<CloudDeploymentModelId, DeploymentModelDefinition>;

  const deploymentEvaluations: DeploymentModelEvaluation[] = [
    {
      model: deploymentModelMap.public,
      ruleId: DEPLOYMENT_MODEL_RULES.public.id,
      status:
        recommendedDeploymentModel === "public" ? "recommended" : "alternative",
      ruleTriggered: recommendedDeploymentModel === "public",
      matchedReasons:
        recommendedDeploymentModel === "public"
          ? [DEPLOYMENT_MODEL_RULES.public.rationale]
          : [],
      unmatchedNotes:
        recommendedDeploymentModel === "public"
          ? []
          : [
              `Your security selection (${getOptionLabel(DATA_SECURITY_OPTIONS, input.dataSecurity)}) restricts hosting solely on public infrastructure.`,
            ],
      tradeOff:
        "Broadest elasticity and no campus hardware ownership, unsuitable for strict campus-only data.",
    },
    {
      model: deploymentModelMap.private,
      ruleId: DEPLOYMENT_MODEL_RULES.private.id,
      status:
        recommendedDeploymentModel === "private" ? "recommended" : "alternative",
      ruleTriggered: recommendedDeploymentModel === "private",
      matchedReasons:
        recommendedDeploymentModel === "private"
          ? [DEPLOYMENT_MODEL_RULES.private.rationale]
          : [],
      unmatchedNotes:
        recommendedDeploymentModel === "private"
          ? []
          : ["Strict campus-controlled infrastructure requirement was not selected."],
      tradeOff:
        "Highest direct control over campus data and infrastructure, with higher internal operations and capacity planning responsibility.",
    },
    {
      model: deploymentModelMap.hybrid,
      ruleId: DEPLOYMENT_MODEL_RULES.hybrid.id,
      status:
        recommendedDeploymentModel === "hybrid" ? "recommended" : "alternative",
      ruleTriggered: recommendedDeploymentModel === "hybrid",
      matchedReasons:
        recommendedDeploymentModel === "hybrid"
          ? [DEPLOYMENT_MODEL_RULES.hybrid.rationale]
          : [],
      unmatchedNotes:
        recommendedDeploymentModel === "hybrid"
          ? []
          : ["Split sensitive on-campus + public cloud data requirement was not selected."],
      tradeOff:
        "Balances sensitive data residency with public-cloud elasticity, while adding cross-environment networking and governance complexity.",
    },
    {
      model: deploymentModelMap.community,
      ruleId: DEPLOYMENT_MODEL_RULES.community.id,
      status:
        recommendedDeploymentModel === "community" ? "recommended" : "alternative",
      ruleTriggered: recommendedDeploymentModel === "community",
      matchedReasons:
        recommendedDeploymentModel === "community"
          ? [DEPLOYMENT_MODEL_RULES.community.rationale]
          : input.applicationType === "data_research_platform"
            ? ["Secondary consideration: research platforms often collaborate across partner institutions."]
            : [],
      unmatchedNotes:
        recommendedDeploymentModel === "community"
          ? []
          : ["Shared multi-institution governance requirement was not selected."],
      tradeOff:
        "Enables shared policies and collaborative costs across partner institutions, with coordination overhead across members.",
    },
  ];

  // ----- Traffic & Variability Context Notes (no invented scores) -----
  workloadContextNotes.push(
    `Expected traffic: ${getOptionLabel(EXPECTED_TRAFFIC_OPTIONS, input.expectedTraffic)}.`,
  );
  if (input.workloadVariability === "seasonal_spikes") {
    workloadContextNotes.push(
      "Workload variability is seasonal/scheduled — plan scaling policies ahead of peak periods (such as exams or registrations) once Auto-scaling Simulator parameters are configured.",
    );
  } else if (input.workloadVariability === "bursty_unpredictable") {
    workloadContextNotes.push(
      "Workload variability is bursty/unpredictable — elastic scaling or event-driven execution under PaaS reduces idle capacity waste.",
    );
  } else {
    workloadContextNotes.push(
      "Workload variability is steady/predictable — capacity planning is more straightforward across compute tiers.",
    );
  }

  const primaryServiceEval = serviceEvaluations.find(
    (entry) => entry.model.id === recommendedServiceModel,
  )!;
  const primaryDeploymentEval = deploymentEvaluations.find(
    (entry) => entry.model.id === recommendedDeploymentModel,
  )!;

  const triggeredRuleIds = [
    primaryServiceEval.ruleId,
    ...(serverlessTriggered ? [SERVERLESS_ARCHITECTURE_RULE.id] : []),
    primaryDeploymentEval.ruleId,
  ];

  const formattedInr = formatConfiguredCurrency(
    input.monthlyBudgetInr,
    ABES_CLOUD_CONFIG.provider.currencyCode,
  );

  return {
    input,
    recommendedServiceModel,
    recommendedDeploymentModel,
    serviceRuleId: primaryServiceEval.ruleId,
    deploymentRuleId: primaryDeploymentEval.ruleId,
    primaryServiceReasons: primaryServiceEval.matchedReasons,
    primaryDeploymentReasons: primaryDeploymentEval.matchedReasons,
    serverlessNote,
    conflictNotes,
    workloadContextNotes,
    budgetContext: {
      amountInr: input.monthlyBudgetInr,
      formattedInr,
      note: "Monthly budget is recorded in INR (₹) for planning context. Live cost fit checks against ABES Cloud pricing are deferred until the official ABES Cloud rate card is entered in src/config/abes-cloud.ts.",
    },
    serviceEvaluations,
    deploymentEvaluations,
    triggeredRuleIds,
    methodologyMode: "deterministic-rules",
  };
}
