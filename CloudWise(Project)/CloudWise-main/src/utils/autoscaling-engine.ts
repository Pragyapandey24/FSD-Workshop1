import {
  ABES_CLOUD_CONFIG,
  type AbesCloudConfig,
} from "@/config/abes-cloud";

export type TrafficPatternId = "steady" | "burst" | "periodic";

export type ScalingDecisionType =
  | "scale_out"
  | "scale_in"
  | "cooldown_hold"
  | "at_max_cap"
  | "at_min_cap"
  | "steady";

export interface TrafficPatternMeta {
  id: TrafficPatternId;
  label: string;
  description: string;
  formulaNote: string;
}

export interface AutoscalingFormState {
  pattern: TrafficPatternId;
  minInstances: string;
  maxInstances: string;
  scaleOutThreshold: string;
  scaleInThreshold: string;
  cooldownSeconds: string;
}

export interface ValidatedAutoscalingConfig {
  pattern: TrafficPatternId;
  minInstances: number;
  maxInstances: number;
  scaleOutThreshold: number;
  scaleInThreshold: number;
  cooldownSeconds: number;
}

export type AutoscalingFieldErrors = Partial<
  Record<keyof AutoscalingFormState, string>
>;

export interface SimulationPoint {
  minute: number;
  label: string;
  demandUnits: number;
  instancesBefore: number;
  instancesAfter: number;
  cpuPercent: number;
  rawUtilizationPercent: number;
  overloaded: boolean;
  decision: ScalingDecisionType;
  cooldownRemainingBefore: number;
  cooldownRemainingAfter: number;
  reason: string;
}

export interface SimulationSummary {
  scaleOutEvents: number;
  scaleInEvents: number;
  cooldownHolds: number;
  atMaxCapSteps: number;
  atMinCapSteps: number;
  overloadedSteps: number;
  peakInstances: number;
  minActiveInstances: number;
  averageCpuPercent: number;
  peakCpuPercent: number;
  averageDemandUnits: number;
  peakDemandUnits: number;
}

export interface SimulationResult {
  config: ValidatedAutoscalingConfig;
  points: SimulationPoint[];
  summary: SimulationSummary;
  intervalSeconds: number;
  totalMinutes: number;
}

export const SIMULATION_INTERVAL_SECONDS = 60;
export const SIMULATION_TOTAL_MINUTES = 24;
export const DEMAND_PER_INSTANCE = 100;

export const TRAFFIC_PATTERNS: TrafficPatternMeta[] = [
  {
    id: "steady",
    label: "Steady",
    description:
      "Consistent baseline load with minimal fluctuation across the window.",
    formulaNote: "demand(t) = minInstances × 55 units",
  },
  {
    id: "burst",
    label: "Burst",
    description:
      "Low baseline followed by a sharp flash-traffic spike, then recovery.",
    formulaNote: "Sustained peak window from T+5m to T+10m",
  },
  {
    id: "periodic",
    label: "Periodic",
    description:
      "Repeating cyclical load wave simulating predictable peak and trough cycles.",
    formulaNote: "Two cosine cycles over 24 minutes (T+6m and T+18m peaks)",
  },
];

/**
 * Editable simulation defaults for local interactive exploration.
 * Official ABES Cloud defaults in src/config/abes-cloud.ts remain null.
 */
export const INITIAL_AUTOSCALING_FORM: AutoscalingFormState = {
  pattern: "burst",
  minInstances: "2",
  maxInstances: "6",
  scaleOutThreshold: "70",
  scaleInThreshold: "35",
  cooldownSeconds: "120",
};

export interface AutoscalingConfigBinding {
  configuredCount: number;
  totalCount: number;
  minInstances: number | null;
  maxInstances: number | null;
  scaleOutThreshold: number | null;
  scaleInThreshold: number | null;
  cooldownSeconds: number | null;
}

/**
 * Reads official auto-scaling parameter defaults from the central config
 * without mutating it or inventing official values.
 */
export function getAutoscalingConfigBinding(
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): AutoscalingConfigBinding {
  const params = config.systemParameters.autoScaling;
  const findVal = (id: string) =>
    params.find((param) => param.id === id)?.value ?? null;

  return {
    configuredCount: params.filter((param) => param.value !== null).length,
    totalCount: params.length,
    minInstances: findVal("autoscaling.min_instances"),
    maxInstances: findVal("autoscaling.max_instances"),
    scaleOutThreshold: findVal("autoscaling.scale_out_threshold"),
    scaleInThreshold: findVal("autoscaling.scale_in_threshold"),
    cooldownSeconds: findVal("autoscaling.cooldown_seconds"),
  };
}

/**
 * Builds the initial simulator form, preferring any non-null official value
 * configured in src/config/abes-cloud.ts and falling back to editable
 * interactive inputs otherwise.
 */
export function getInitialAutoscalingForm(
  config: AbesCloudConfig = ABES_CLOUD_CONFIG,
): AutoscalingFormState {
  const binding = getAutoscalingConfigBinding(config);
  return {
    pattern: INITIAL_AUTOSCALING_FORM.pattern,
    minInstances:
      binding.minInstances !== null
        ? String(binding.minInstances)
        : INITIAL_AUTOSCALING_FORM.minInstances,
    maxInstances:
      binding.maxInstances !== null
        ? String(binding.maxInstances)
        : INITIAL_AUTOSCALING_FORM.maxInstances,
    scaleOutThreshold:
      binding.scaleOutThreshold !== null
        ? String(binding.scaleOutThreshold)
        : INITIAL_AUTOSCALING_FORM.scaleOutThreshold,
    scaleInThreshold:
      binding.scaleInThreshold !== null
        ? String(binding.scaleInThreshold)
        : INITIAL_AUTOSCALING_FORM.scaleInThreshold,
    cooldownSeconds:
      binding.cooldownSeconds !== null
        ? String(binding.cooldownSeconds)
        : INITIAL_AUTOSCALING_FORM.cooldownSeconds,
  };
}

export function validateAutoscalingConfig(state: AutoscalingFormState): {
  valid: boolean;
  errors: AutoscalingFieldErrors;
  config?: ValidatedAutoscalingConfig;
} {
  const errors: AutoscalingFieldErrors = {};

  const min = Number(state.minInstances.trim());
  const max = Number(state.maxInstances.trim());
  const scaleOut = Number(state.scaleOutThreshold.trim());
  const scaleIn = Number(state.scaleInThreshold.trim());
  const cooldown = Number(state.cooldownSeconds.trim());

  if (!state.minInstances.trim() || !Number.isInteger(min) || min < 1) {
    errors.minInstances = "Enter a whole number of at least 1 instance.";
  } else if (min > 50) {
    errors.minInstances = "Minimum instances cannot exceed 50.";
  }

  if (!state.maxInstances.trim() || !Number.isInteger(max) || max < 1) {
    errors.maxInstances = "Enter a whole number of at least 1 instance.";
  } else if (max > 50) {
    errors.maxInstances = "Maximum instances cannot exceed 50.";
  } else if (!errors.minInstances && max < min) {
    errors.maxInstances =
      "Maximum instances must be greater than or equal to minimum instances.";
  }

  if (
    !state.scaleOutThreshold.trim() ||
    !Number.isFinite(scaleOut) ||
    scaleOut < 1 ||
    scaleOut > 100
  ) {
    errors.scaleOutThreshold = "Enter a CPU threshold between 1% and 100%.";
  }

  if (
    !state.scaleInThreshold.trim() ||
    !Number.isFinite(scaleIn) ||
    scaleIn < 0 ||
    scaleIn > 99
  ) {
    errors.scaleInThreshold = "Enter a scale-in threshold between 0% and 99%.";
  } else if (!errors.scaleOutThreshold && scaleIn >= scaleOut) {
    errors.scaleInThreshold =
      "Scale-in threshold must be strictly lower than scale-out threshold.";
  }

  if (
    !state.cooldownSeconds.trim() ||
    !Number.isFinite(cooldown) ||
    cooldown < 0 ||
    cooldown > 600
  ) {
    errors.cooldownSeconds = "Enter a cooldown period between 0 and 600 seconds.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    config: {
      pattern: state.pattern,
      minInstances: min,
      maxInstances: max,
      scaleOutThreshold: scaleOut,
      scaleInThreshold: scaleIn,
      cooldownSeconds: Math.round(cooldown),
    },
  };
}

/**
 * Deterministic demand generator (zero Math.random() usage).
 * Values are scaled cleanly against the configured instance capacity bounds.
 */
function computeDemandUnits(
  minute: number,
  config: ValidatedAutoscalingConfig,
): number {
  const minCap = config.minInstances * DEMAND_PER_INSTANCE;
  const maxCap = config.maxInstances * DEMAND_PER_INSTANCE;
  const headroom = Math.max(0, maxCap - minCap);

  if (config.pattern === "steady") {
    return Math.round(minCap * 0.55);
  }

  if (config.pattern === "burst") {
    // Realistic flash-spike envelope relative to min/max capacity bounds
    const baseLoad = minCap * 0.42;
    const peakLoad =
      headroom > 0 ? minCap + headroom * 0.88 : minCap * 1.15;

    const multipliers = [
      0.0, 0.0, 0.05, 0.08, 0.15,
      0.65, 0.92, 1.0, 0.96, 0.86, 0.72,
      0.38, 0.18, 0.05, 0.0, 0.0,
      -0.12, -0.18, -0.2, -0.2, -0.18, -0.12, -0.04, 0.0,
    ];
    const factor = multipliers[minute] ?? 0;

    if (factor >= 0) {
      return Math.round(baseLoad + (peakLoad - baseLoad) * factor);
    }
    const troughFloor = minCap * 0.2;
    return Math.max(
      Math.round(troughFloor),
      Math.round(baseLoad + baseLoad * factor * 2),
    );
  }

  // Periodic: two deterministic cosine cycles over 24 minutes
  const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * minute) / 12);
  const lowLoad = minCap * 0.3;
  const highLoad =
    headroom > 0 ? minCap + headroom * 0.85 : minCap * 0.95;
  return Math.round(lowLoad + wave * (highLoad - lowLoad));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Deterministic, rule-based auto-scaling simulator.
 * Step size: +1 instance on scale-out, -1 instance on scale-in.
 */
export function runAutoscalingSimulation(
  config: ValidatedAutoscalingConfig,
): SimulationResult {
  const points: SimulationPoint[] = [];
  let activeInstances = config.minInstances;
  let cooldownRemaining = 0;

  let scaleOutEvents = 0;
  let scaleInEvents = 0;
  let cooldownHolds = 0;
  let atMaxCapSteps = 0;
  let atMinCapSteps = 0;
  let overloadedSteps = 0;
  let cpuSum = 0;
  let peakCpuPercent = 0;
  let demandSum = 0;
  let peakDemandUnits = 0;
  let peakInstances = activeInstances;
  let minActiveInstances = activeInstances;

  for (let minute = 0; minute < SIMULATION_TOTAL_MINUTES; minute += 1) {
    const demandUnits = computeDemandUnits(minute, config);
    const totalCapacity = activeInstances * DEMAND_PER_INSTANCE;
    const rawUtilization = (demandUnits / totalCapacity) * 100;
    const cpuPercent = round1(Math.min(100, rawUtilization));
    const rawRounded = round1(rawUtilization);
    const overloaded = rawUtilization > 100;

    const instancesBefore = activeInstances;
    const cooldownBefore = cooldownRemaining;

    let decision: ScalingDecisionType = "steady";
    let reason = "";
    let cooldownAfter = cooldownRemaining;

    if (cooldownRemaining > 0) {
      cooldownHolds += 1;
      decision = "cooldown_hold";
      if (rawUtilization > config.scaleOutThreshold) {
        reason = `CPU is ${cpuPercent}% (above ${config.scaleOutThreshold}% threshold), but cooldown is active (${cooldownRemaining}s remaining), so scale-out is deferred to stabilize capacity.`;
      } else if (rawUtilization < config.scaleInThreshold) {
        reason = `CPU is ${cpuPercent}% (below ${config.scaleInThreshold}% threshold), but cooldown is active (${cooldownRemaining}s remaining), preventing premature scale-in.`;
      } else {
        reason = `CPU is ${cpuPercent}% within target bounds while cooldown finishes (${cooldownRemaining}s remaining).`;
      }
      cooldownAfter = Math.max(
        0,
        cooldownRemaining - SIMULATION_INTERVAL_SECONDS,
      );
    } else if (rawUtilization > config.scaleOutThreshold) {
      if (activeInstances < config.maxInstances) {
        activeInstances += 1;
        scaleOutEvents += 1;
        decision = "scale_out";
        cooldownAfter = config.cooldownSeconds;
        reason = `CPU utilization (${rawRounded}%) exceeded the ${config.scaleOutThreshold}% scale-out threshold with cooldown clear. Added 1 instance (${instancesBefore} → ${activeInstances})${
          config.cooldownSeconds > 0
            ? ` and started a ${config.cooldownSeconds}s cooldown.`
            : "."
        }`;
      } else {
        atMaxCapSteps += 1;
        decision = "at_max_cap";
        reason = `CPU utilization (${rawRounded}%) exceeded ${config.scaleOutThreshold}%, but capacity is already at the maximum limit (${config.maxInstances} instances).`;
      }
    } else if (rawUtilization < config.scaleInThreshold) {
      if (activeInstances > config.minInstances) {
        activeInstances -= 1;
        scaleInEvents += 1;
        decision = "scale_in";
        cooldownAfter = config.cooldownSeconds;
        reason = `CPU utilization (${rawRounded}%) fell below the ${config.scaleInThreshold}% scale-in threshold with cooldown clear. Removed 1 instance (${instancesBefore} → ${activeInstances})${
          config.cooldownSeconds > 0
            ? ` and started a ${config.cooldownSeconds}s cooldown.`
            : "."
        }`;
      } else {
        atMinCapSteps += 1;
        decision = "at_min_cap";
        reason = `CPU utilization (${rawRounded}%) is below ${config.scaleInThreshold}%, but capacity is already at the minimum floor (${config.minInstances} instances).`;
      }
    } else {
      decision = "steady";
      reason = `CPU utilization (${cpuPercent}%) is within the healthy target band (${config.scaleInThreshold}%–${config.scaleOutThreshold}%). Keeping ${activeInstances} ${
        activeInstances === 1 ? "instance" : "instances"
      }.`;
    }

    cooldownRemaining = cooldownAfter;

    if (overloaded) overloadedSteps += 1;
    cpuSum += cpuPercent;
    if (cpuPercent > peakCpuPercent) peakCpuPercent = cpuPercent;
    demandSum += demandUnits;
    if (demandUnits > peakDemandUnits) peakDemandUnits = demandUnits;
    if (activeInstances > peakInstances) peakInstances = activeInstances;
    if (activeInstances < minActiveInstances) {
      minActiveInstances = activeInstances;
    }

    points.push({
      minute,
      label: `T+${minute}m`,
      demandUnits,
      instancesBefore,
      instancesAfter: activeInstances,
      cpuPercent,
      rawUtilizationPercent: rawRounded,
      overloaded,
      decision,
      cooldownRemainingBefore: cooldownBefore,
      cooldownRemainingAfter: cooldownAfter,
      reason,
    });
  }

  return {
    config,
    points,
    summary: {
      scaleOutEvents,
      scaleInEvents,
      cooldownHolds,
      atMaxCapSteps,
      atMinCapSteps,
      overloadedSteps,
      peakInstances,
      minActiveInstances,
      averageCpuPercent: round1(cpuSum / SIMULATION_TOTAL_MINUTES),
      peakCpuPercent,
      averageDemandUnits: Math.round(demandSum / SIMULATION_TOTAL_MINUTES),
      peakDemandUnits,
    },
    intervalSeconds: SIMULATION_INTERVAL_SECONDS,
    totalMinutes: SIMULATION_TOTAL_MINUTES,
  };
}
