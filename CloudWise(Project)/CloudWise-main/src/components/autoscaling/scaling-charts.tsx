"use client";

import { useState } from "react";
import type { SimulationPoint, SimulationResult } from "@/utils/autoscaling-engine";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ScalingChartsProps {
  result: SimulationResult;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 230;
const WIDE_WIDTH = 1040;
const WIDE_HEIGHT = 240;
const PAD_LEFT = 46;
const PAD_RIGHT = 18;
const PAD_TOP = 18;
const PAD_BOTTOM = 30;

function getDecisionColor(decision: SimulationPoint["decision"]): string {
  switch (decision) {
    case "scale_out":
      return "#0284c7"; // sky-600
    case "scale_in":
      return "#059669"; // emerald-600
    case "cooldown_hold":
      return "#d97706"; // amber-600
    case "at_max_cap":
      return "#e11d48"; // rose-600
    default:
      return "#64748b"; // slate-500
  }
}

export function ScalingCharts({ result }: ScalingChartsProps) {
  const [hoveredMinute, setHoveredMinute] = useState<number | null>(null);
  const { points, config, summary } = result;

  const hoveredPoint =
    hoveredMinute !== null ? points[hoveredMinute] ?? null : null;

  const xTicks = [0, 4, 8, 12, 16, 20, 23];

  // ----- 1. Wide Instance Count Chart geometry -----
  const wInnerW = WIDE_WIDTH - PAD_LEFT - PAD_RIGHT;
  const wInnerH = WIDE_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const wxFor = (minute: number) =>
    PAD_LEFT + (minute / Math.max(1, points.length - 1)) * wInnerW;
  const yMaxInst = Math.max(config.maxInstances + 1, 2);
  const yForInst = (value: number) =>
    PAD_TOP + wInnerH - (value / yMaxInst) * wInnerH;

  const stepPathParts: string[] = [];
  points.forEach((pt, idx) => {
    const x = wxFor(pt.minute);
    const y = yForInst(pt.instancesAfter);
    if (idx === 0) {
      stepPathParts.push(`M ${x} ${yForInst(pt.instancesBefore)} L ${x} ${y}`);
    } else {
      const prevY = yForInst(points[idx - 1].instancesAfter);
      stepPathParts.push(`L ${x} ${prevY} L ${x} ${y}`);
    }
  });
  const stepLinePath = stepPathParts.join(" ");
  const stepAreaPath = `${stepLinePath} L ${wxFor(points.length - 1)} ${yForInst(0)} L ${wxFor(0)} ${yForInst(0)} Z`;

  const instTickStep = yMaxInst <= 6 ? 1 : Math.ceil(yMaxInst / 5);
  const instTicks: number[] = [];
  for (let v = 0; v <= yMaxInst; v += instTickStep) {
    instTicks.push(v);
  }
  if (instTicks[instTicks.length - 1] !== yMaxInst) {
    instTicks.push(yMaxInst);
  }

  // ----- 2 & 3. CPU & Traffic Load Chart geometry -----
  const innerW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
  const innerH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const xFor = (minute: number) =>
    PAD_LEFT + (minute / Math.max(1, points.length - 1)) * innerW;

  const yForCpu = (pct: number) =>
    PAD_TOP + innerH - (Math.min(100, Math.max(0, pct)) / 100) * innerH;
  const cpuLinePath = points
    .map(
      (pt, idx) =>
        `${idx === 0 ? "M" : "L"} ${xFor(pt.minute)} ${yForCpu(pt.cpuPercent)}`,
    )
    .join(" ");
  const cpuAreaPath = `${cpuLinePath} L ${xFor(points.length - 1)} ${yForCpu(0)} L ${xFor(0)} ${yForCpu(0)} Z`;
  const cpuTicks = [0, 25, 50, 75, 100];

  const rawMaxDemand = Math.max(
    summary.peakDemandUnits,
    config.maxInstances * 100,
    100,
  );
  const yMaxDemand = Math.ceil(rawMaxDemand / 100) * 100;
  const yForDemand = (units: number) =>
    PAD_TOP + innerH - (Math.max(0, units) / yMaxDemand) * innerH;
  const demandTicks = [
    0,
    Math.round(yMaxDemand * 0.25),
    Math.round(yMaxDemand * 0.5),
    Math.round(yMaxDemand * 0.75),
    yMaxDemand,
  ];
  const barWidth = Math.max(8, (innerW / points.length) * 0.62);

  return (
    <div className="space-y-5">
      {/* Live synchronized readout strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs">
        <span className="font-medium text-slate-600">
          {hoveredPoint
            ? `Inspecting ${hoveredPoint.label}`
            : "Hover over any chart to inspect synchronized metrics at a specific minute"}
        </span>
        {hoveredPoint && (
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="text-sky-700">
              Instances: <strong>{hoveredPoint.instancesAfter}</strong>
            </span>
            <span className="text-slate-800">
              CPU: <strong>{hoveredPoint.cpuPercent}%</strong>
            </span>
            <span className="text-indigo-700">
              Traffic Load: <strong>{hoveredPoint.demandUnits} units</strong>
            </span>
          </div>
        )}
      </div>

      {/* Primary Chart: Instance Count Over Time */}
      <Card>
        <CardHeader className="flex-col gap-1 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Instance Count Over Time</CardTitle>
            <CardDescription>
              Step chart of active instances after each evaluation (min{" "}
              {config.minInstances}, max {config.maxInstances}).
            </CardDescription>
          </div>
          {hoveredPoint && (
            <span className="font-mono text-xs font-medium text-sky-700">
              {hoveredPoint.label}: {hoveredPoint.instancesBefore} →{" "}
              {hoveredPoint.instancesAfter} instances
            </span>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${WIDE_WIDTH} ${WIDE_HEIGHT}`}
              className="h-auto w-full min-w-[460px]"
              role="img"
              aria-label="Instance count over time graph"
              onMouseLeave={() => setHoveredMinute(null)}
            >
              <defs>
                <linearGradient id="instArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {instTicks.map((tick) => (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={yForInst(tick)}
                    x2={WIDE_WIDTH - PAD_RIGHT}
                    y2={yForInst(tick)}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_LEFT - 8}
                    y={yForInst(tick) + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              <line
                x1={PAD_LEFT}
                y1={yForInst(config.maxInstances)}
                x2={WIDE_WIDTH - PAD_RIGHT}
                y2={yForInst(config.maxInstances)}
                stroke="#e11d48"
                strokeWidth="1.2"
                strokeDasharray="5 4"
              />
              <line
                x1={PAD_LEFT}
                y1={yForInst(config.minInstances)}
                x2={WIDE_WIDTH - PAD_RIGHT}
                y2={yForInst(config.minInstances)}
                stroke="#059669"
                strokeWidth="1.2"
                strokeDasharray="5 4"
              />

              <path d={stepAreaPath} fill="url(#instArea)" />
              <path
                d={stepLinePath}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />

              {hoveredPoint && (
                <line
                  x1={wxFor(hoveredPoint.minute)}
                  y1={PAD_TOP}
                  x2={wxFor(hoveredPoint.minute)}
                  y2={PAD_TOP + wInnerH}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {points.map((pt) => {
                const isEvent =
                  pt.decision === "scale_out" ||
                  pt.decision === "scale_in" ||
                  pt.decision === "at_max_cap" ||
                  hoveredMinute === pt.minute;
                if (!isEvent) return null;
                return (
                  <circle
                    key={pt.minute}
                    cx={wxFor(pt.minute)}
                    cy={yForInst(pt.instancesAfter)}
                    r={hoveredMinute === pt.minute ? 5.5 : 4}
                    fill={getDecisionColor(pt.decision)}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                );
              })}

              {xTicks.map((t) => (
                <text
                  key={t}
                  x={wxFor(t)}
                  y={WIDE_HEIGHT - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  T+{t}m
                </text>
              ))}

              {points.map((pt) => {
                const bandW = wInnerW / points.length;
                return (
                  <rect
                    key={`hit-inst-${pt.minute}`}
                    x={wxFor(pt.minute) - bandW / 2}
                    y={PAD_TOP}
                    width={bandW}
                    height={wInnerH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredMinute(pt.minute)}
                  />
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
              Scale Out (+1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Scale In (−1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
              At Max Bound
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-rose-500" />
              Max ({config.maxInstances})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
              Min ({config.minInstances})
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Secondary Charts: CPU Utilization & Traffic Load */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* CPU Utilization */}
        <Card>
          <CardHeader className="flex-col gap-1 pb-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">
                CPU Utilization Over Time
              </CardTitle>
              <CardDescription>
                Pre-decision utilization vs. {config.scaleOutThreshold}% /{" "}
                {config.scaleInThreshold}% thresholds.
              </CardDescription>
            </div>
            {hoveredPoint && (
              <span className="font-mono text-xs font-medium text-slate-800">
                {hoveredPoint.cpuPercent}% CPU
              </span>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className="h-auto w-full min-w-[360px]"
                role="img"
                aria-label="CPU utilization over time graph"
                onMouseLeave={() => setHoveredMinute(null)}
              >
                <defs>
                  <linearGradient id="cpuArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f172a" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {cpuTicks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={PAD_LEFT}
                      y1={yForCpu(tick)}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y2={yForCpu(tick)}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD_LEFT - 8}
                      y={yForCpu(tick) + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#64748b"
                    >
                      {tick}%
                    </text>
                  </g>
                ))}

                <line
                  x1={PAD_LEFT}
                  y1={yForCpu(config.scaleOutThreshold)}
                  x2={CHART_WIDTH - PAD_RIGHT}
                  y2={yForCpu(config.scaleOutThreshold)}
                  stroke="#d97706"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />
                <line
                  x1={PAD_LEFT}
                  y1={yForCpu(config.scaleInThreshold)}
                  x2={CHART_WIDTH - PAD_RIGHT}
                  y2={yForCpu(config.scaleInThreshold)}
                  stroke="#059669"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />

                <path d={cpuAreaPath} fill="url(#cpuArea)" />
                <path
                  d={cpuLinePath}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {hoveredPoint && (
                  <line
                    x1={xFor(hoveredPoint.minute)}
                    y1={PAD_TOP}
                    x2={xFor(hoveredPoint.minute)}
                    y2={PAD_TOP + innerH}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}

                {points.map((pt) => (
                  <circle
                    key={pt.minute}
                    cx={xFor(pt.minute)}
                    cy={yForCpu(pt.cpuPercent)}
                    r={hoveredMinute === pt.minute ? 4.8 : 2.6}
                    fill={getDecisionColor(pt.decision)}
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                ))}

                {xTicks.map((t) => (
                  <text
                    key={t}
                    x={xFor(t)}
                    y={CHART_HEIGHT - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {t}m
                  </text>
                ))}

                {points.map((pt) => {
                  const bandW = innerW / points.length;
                  return (
                    <rect
                      key={`hit-cpu-${pt.minute}`}
                      x={xFor(pt.minute) - bandW / 2}
                      y={PAD_TOP}
                      width={bandW}
                      height={innerH}
                      fill="transparent"
                      onMouseEnter={() => setHoveredMinute(pt.minute)}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-600" />
                Scale-Out ({config.scaleOutThreshold}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
                Scale-In ({config.scaleInThreshold}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                Cooldown Hold
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Traffic Load Over Time */}
        <Card>
          <CardHeader className="flex-col gap-1 pb-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">
                Traffic Load Over Time
              </CardTitle>
              <CardDescription>
                Deterministic demand units (100 units = 1 full instance). Avg{" "}
                {summary.averageDemandUnits} · Peak {summary.peakDemandUnits}.
              </CardDescription>
            </div>
            {hoveredPoint && (
              <span className="font-mono text-xs font-medium text-indigo-700">
                {hoveredPoint.demandUnits} units
              </span>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className="h-auto w-full min-w-[360px]"
                role="img"
                aria-label="Traffic load over time graph"
                onMouseLeave={() => setHoveredMinute(null)}
              >
                {demandTicks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={PAD_LEFT}
                      y1={yForDemand(tick)}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y2={yForDemand(tick)}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD_LEFT - 8}
                      y={yForDemand(tick) + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#64748b"
                    >
                      {tick}
                    </text>
                  </g>
                ))}

                {/* Bars for traffic demand */}
                {points.map((pt) => {
                  const x = xFor(pt.minute) - barWidth / 2;
                  const y = yForDemand(pt.demandUnits);
                  const h = Math.max(2, yForDemand(0) - y);
                  const isHovered = hoveredMinute === pt.minute;
                  return (
                    <rect
                      key={`bar-${pt.minute}`}
                      x={x}
                      y={y}
                      width={barWidth}
                      height={h}
                      rx={3}
                      fill={isHovered ? "#4f46e5" : "#818cf8"}
                      fillOpacity={isHovered ? 0.95 : 0.72}
                    />
                  );
                })}

                {/* Active capacity reference line */}
                <path
                  d={points
                    .map(
                      (pt, idx) =>
                        `${idx === 0 ? "M" : "L"} ${xFor(pt.minute)} ${yForDemand(pt.instancesAfter * 100)}`,
                    )
                    .join(" ")}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />

                {xTicks.map((t) => (
                  <text
                    key={t}
                    x={xFor(t)}
                    y={CHART_HEIGHT - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {t}m
                  </text>
                ))}

                {points.map((pt) => {
                  const bandW = innerW / points.length;
                  return (
                    <rect
                      key={`hit-load-${pt.minute}`}
                      x={xFor(pt.minute) - bandW / 2}
                      y={PAD_TOP}
                      width={bandW}
                      height={innerH}
                      fill="transparent"
                      onMouseEnter={() => setHoveredMinute(pt.minute)}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                Traffic Load (demand units)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-sky-600" />
                Active Capacity (instances × 100)
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
