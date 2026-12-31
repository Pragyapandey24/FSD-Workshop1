/**
 * Central ABES Cloud Configuration
 * ---------------------------------------------------------------------------
 * Single source of truth for all ABES Cloud pricing parameters, service model
 * definitions, auto-scaling defaults, and advisory decision weights.
 *
 * IMPORTANT:
 * Do NOT invent or hardcode placeholder pricing rates here. Keep `rate`,
 * `currencyCode`, `currencySymbol`, and unverified system parameters set to
 * `null` until the official ABES Cloud specification / rate card is supplied.
 */

export type CloudServiceModelId = "iaas" | "paas" | "saas";

export type CloudDeploymentModelId = "public" | "private" | "hybrid" | "community";

export type ModuleStatus = "ready" | "scaffolded" | "pending-db";

export interface PricingParameter {
  id: string;
  label: string;
  category: "compute" | "storage" | "networking" | "database" | "paas" | "serverless";
  unit: string;
  /** Strictly null until official ABES Cloud rate card values are provided. */
  rate: number | null;
  description: string;
  sourceNote: string;
}

export interface SystemParameter {
  id: string;
  label: string;
  unit: string;
  /** Strictly null until official ABES Cloud / hackathon parameters are provided. */
  value: number | null;
  description: string;
}

export interface DecisionCriterion {
  id: string;
  label: string;
  description: string;
  /** Weight (e.g., 0–1 or 0–100) to be defined before enabling the Advisor engine. */
  weight: number | null;
}

export interface ServiceModelDefinition {
  id: CloudServiceModelId;
  name: string;
  fullName: string;
  summary: string;
  userManages: string[];
  providerManages: string[];
  implementationApproaches?: string[];
}

export interface DeploymentModelDefinition {
  id: CloudDeploymentModelId;
  name: string;
  summary: string;
  bestSuitedFor: string;
}

export interface AbesCloudConfig {
  app: {
    name: string;
    subtitle: string;
    version: string;
    environmentNote: string;
  };
  provider: {
    name: string;
    region: string | null;
    currencyCode: string | null;
    currencySymbol: string | null;
    hoursPerMonthStandard: number | null;
    billingCycle: "hourly" | "monthly" | null;
    pricingVersion: string | null;
    lastUpdated: string | null;
    sourceDocument: string | null;
  };
  serviceModels: ServiceModelDefinition[];
  deploymentModels: DeploymentModelDefinition[];
  pricing: {
    compute: PricingParameter[];
    storage: PricingParameter[];
    networking: PricingParameter[];
    database: PricingParameter[];
    paas: PricingParameter[];
    serverless: PricingParameter[];
  };
  systemParameters: {
    autoScaling: SystemParameter[];
    quotas: SystemParameter[];
  };
  decisionCriteria: DecisionCriterion[];
  database: {
    provider: "Neon PostgreSQL";
    envVarName: "DATABASE_URL";
    connectedLater: true;
  };
}

const PENDING_SOURCE_NOTE = "Awaiting official ABES Cloud rate card";

export const ABES_CLOUD_CONFIG: AbesCloudConfig = {
  app: {
    name: "CloudWise",
    subtitle: "Cloud Service Model & Cost Advisor",
    version: "0.1.0-alpha",
    environmentNote: "Hackathon Initial Setup — Foundation Layer",
  },
  provider: {
    name: "ABES Cloud",
    region: null,
    currencyCode: "INR",
    currencySymbol: "₹",
    hoursPerMonthStandard: null,
    billingCycle: null,
    pricingVersion: null,
    lastUpdated: null,
    sourceDocument: null,
  },
  serviceModels: [
    {
      id: "iaas",
      name: "IaaS",
      fullName: "Infrastructure as a Service",
      summary:
        "Virtual machines, raw storage, and networking for workloads needing OS-level control and infrastructure management.",
      userManages: ["Applications", "Data", "Runtime", "Middleware", "Operating System"],
      providerManages: ["Virtualization", "Servers", "Storage Hardware", "Networking"],
    },
    {
      id: "paas",
      name: "PaaS",
      fullName: "Platform as a Service",
      summary:
        "Managed application platform for deploying applications without managing underlying servers or OS patching.",
      userManages: ["Applications", "Data"],
      providerManages: [
        "Runtime",
        "Middleware",
        "Operating System",
        "Virtualization",
        "Servers",
        "Storage Hardware",
        "Networking",
      ],
      implementationApproaches: [
        "Serverless (event-driven / function compute approach under PaaS, not a separate service model)",
      ],
    },
    {
      id: "saas",
      name: "SaaS",
      fullName: "Software as a Service",
      summary:
        "Ready-to-use software delivered over the network with minimal technical maintenance.",
      userManages: ["User Access", "Application Settings", "Data"],
      providerManages: [
        "Applications",
        "Runtime",
        "Middleware",
        "Operating System",
        "Virtualization",
        "Servers",
        "Storage Hardware",
        "Networking",
      ],
    },
  ],
  deploymentModels: [
    {
      id: "public",
      name: "Public Cloud",
      summary: "Shared cloud infrastructure for general workloads without campus-only data restrictions.",
      bestSuitedFor: "General web apps, public portals, dev/test workloads, and non-restricted data.",
    },
    {
      id: "private",
      name: "Private Cloud",
      summary: "Dedicated environment for workloads requiring campus-controlled infrastructure and data.",
      bestSuitedFor: "Sensitive campus records, internal systems, and strict residency policies.",
    },
    {
      id: "hybrid",
      name: "Hybrid Cloud",
      summary: "Mixed architecture where sensitive data stays on campus while other workloads use public cloud.",
      bestSuitedFor: "Workloads splitting confidential on-campus data with elastic public-facing tiers.",
    },
    {
      id: "community",
      name: "Community Cloud",
      summary: "Infrastructure shared by institutions with common requirements and governance.",
      bestSuitedFor: "Inter-college research, consortium platforms, and shared academic systems.",
    },
  ],
  pricing: {
    compute: [
      {
        id: "compute.vcpu_hourly",
        label: "vCPU Compute",
        category: "compute",
        unit: "per vCPU-hour",
        rate: null,
        description: "Base virtual CPU allocation rate for IaaS instances.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "compute.memory_gb_hourly",
        label: "Memory (RAM)",
        category: "compute",
        unit: "per GB-hour",
        rate: null,
        description: "Virtual memory allocation rate paired with compute instances.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "compute.dedicated_host_hourly",
        label: "Dedicated Host",
        category: "compute",
        unit: "per host-hour",
        rate: null,
        description: "Optional single-tenant physical host rate if offered by ABES Cloud.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
    storage: [
      {
        id: "storage.block_gb_monthly",
        label: "Block Storage",
        category: "storage",
        unit: "per GB-month",
        rate: null,
        description: "Persistent volume storage attached to compute instances.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "storage.object_gb_monthly",
        label: "Object Storage",
        category: "storage",
        unit: "per GB-month",
        rate: null,
        description: "Unstructured bucket storage for assets, logs, and datasets.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "storage.snapshot_gb_monthly",
        label: "Backup & Snapshots",
        category: "storage",
        unit: "per GB-month",
        rate: null,
        description: "Point-in-time backup storage rate for disaster recovery.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
    networking: [
      {
        id: "networking.data_egress_gb",
        label: "Outbound Data Egress",
        category: "networking",
        unit: "per GB",
        rate: null,
        description: "External network transfer billed per gigabyte leaving the region.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "networking.load_balancer_hourly",
        label: "Load Balancer",
        category: "networking",
        unit: "per balancer-hour",
        rate: null,
        description: "Managed traffic distribution endpoint hourly charge.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "networking.static_ipv4_hourly",
        label: "Static Public IPv4",
        category: "networking",
        unit: "per IP-hour",
        rate: null,
        description: "Reserved public IPv4 address rate.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
    database: [
      {
        id: "database.managed_vcpu_hourly",
        label: "Managed DB vCPU",
        category: "database",
        unit: "per vCPU-hour",
        rate: null,
        description: "Compute rate for managed relational database instances.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "database.managed_memory_gb_hourly",
        label: "Managed DB Memory",
        category: "database",
        unit: "per GB-hour",
        rate: null,
        description: "Memory rate for managed database tiers.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "database.managed_storage_gb_monthly",
        label: "Managed DB Storage",
        category: "database",
        unit: "per GB-month",
        rate: null,
        description: "Allocated storage rate for managed database volumes.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
    paas: [
      {
        id: "paas.app_instance_hourly",
        label: "PaaS App Instance",
        category: "paas",
        unit: "per instance-hour",
        rate: null,
        description: "Managed application container or runtime instance rate.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "paas.platform_overhead_percent",
        label: "Managed Runtime Multiplier",
        category: "paas",
        unit: "percent over base compute",
        rate: null,
        description: "Optional surcharge or pricing factor relative to raw IaaS compute.",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
    serverless: [
      {
        id: "serverless.invocation_rate",
        label: "Function Invocations (PaaS Approach)",
        category: "serverless",
        unit: "per 1M requests",
        rate: null,
        description:
          "Request-count billing parameter for serverless compute used under PaaS (not a fourth service model).",
        sourceNote: PENDING_SOURCE_NOTE,
      },
      {
        id: "serverless.compute_gb_second",
        label: "Active Compute Duration (PaaS Approach)",
        category: "serverless",
        unit: "per GB-second",
        rate: null,
        description:
          "Memory-duration billing parameter for serverless execution under PaaS (not a fourth service model).",
        sourceNote: PENDING_SOURCE_NOTE,
      },
    ],
  },
  systemParameters: {
    autoScaling: [
      {
        id: "autoscaling.min_instances",
        label: "Minimum Instances",
        unit: "instances",
        value: null,
        description: "Lower bound for horizontal scaling during simulation.",
      },
      {
        id: "autoscaling.max_instances",
        label: "Maximum Instances",
        unit: "instances",
        value: null,
        description: "Upper bound ceiling for auto-scaling policies.",
      },
      {
        id: "autoscaling.scale_out_threshold",
        label: "Scale-Out Threshold",
        unit: "% utilization",
        value: null,
        description: "Utilization percentage triggering instance addition.",
      },
      {
        id: "autoscaling.scale_in_threshold",
        label: "Scale-In Threshold",
        unit: "% utilization",
        value: null,
        description: "Utilization percentage triggering instance removal.",
      },
      {
        id: "autoscaling.cooldown_seconds",
        label: "Cooldown Period",
        unit: "seconds",
        value: null,
        description: "Stabilization wait period between consecutive scaling events.",
      },
    ],
    quotas: [
      {
        id: "quotas.max_compare_scenarios",
        label: "Max Comparison Slots",
        unit: "scenarios",
        value: null,
        description: "Maximum number of scenarios compared side-by-side.",
      },
      {
        id: "quotas.max_saved_scenarios",
        label: "Saved Scenario Cap",
        unit: "scenarios",
        value: null,
        description: "Optional persistence limit once Neon PostgreSQL is connected.",
      },
    ],
  },
  decisionCriteria: [
    {
      id: "criteria.cost_efficiency",
      label: "Cost Efficiency",
      description: "Alignment between workload traffic shape and provider billing model.",
      weight: null,
    },
    {
      id: "criteria.scalability",
      label: "Elastic Scalability",
      description: "Responsiveness to traffic bursts, seasonality, and idle periods.",
      weight: null,
    },
    {
      id: "criteria.operational_overhead",
      label: "Operational Simplicity",
      description: "Degree of patching, infrastructure maintenance, and DevOps effort avoided.",
      weight: null,
    },
    {
      id: "criteria.control_flexibility",
      label: "Infrastructure Control",
      description: "Need for custom OS kernels, networking rules, or runtime dependencies.",
      weight: null,
    },
    {
      id: "criteria.reliability_compliance",
      label: "Reliability & Governance",
      description: "Availability targets, audit boundaries, and data residency requirements.",
      weight: null,
    },
  ],
  database: {
    provider: "Neon PostgreSQL",
    envVarName: "DATABASE_URL",
    connectedLater: true,
  },
};
