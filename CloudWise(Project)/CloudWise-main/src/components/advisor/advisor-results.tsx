import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Info,
  Layers,
  MinusCircle,
  Scale,
  Wallet,
} from "lucide-react";
import type { AdvisorRecommendation } from "@/utils/advisor-engine";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdvisorResultsProps {
  result: AdvisorRecommendation;
}

export function AdvisorResults({ result }: AdvisorResultsProps) {
  const recommendedService = result.serviceEvaluations.find(
    (item) => item.model.id === result.recommendedServiceModel,
  )!;
  const recommendedDeployment = result.deploymentEvaluations.find(
    (item) => item.model.id === result.recommendedDeploymentModel,
  )!;

  return (
    <div className="space-y-6" aria-live="polite">
      {/* Primary Recommendation Summary */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="border-sky-200/90 bg-gradient-to-br from-sky-50/70 to-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-100/80 text-sky-700">
              <Layers className="h-4 w-4" />
            </div>
            <Badge variant="info">Rule {result.serviceRuleId}</Badge>
          </div>
          <div className="mt-4 space-y-1">
            <p className="text-xs font-medium text-sky-800/80">
              Recommended Service Model
            </p>
            <p className="text-2xl font-semibold tracking-tight text-slate-900">
              {recommendedService.model.name}
            </p>
            <p className="text-xs text-slate-600">
              {recommendedService.model.fullName}
            </p>
          </div>
        </Card>

        <Card className="border-emerald-200/90 bg-gradient-to-br from-emerald-50/70 to-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-100/80 text-emerald-700">
              <Cloud className="h-4 w-4" />
            </div>
            <Badge variant="success">Rule {result.deploymentRuleId}</Badge>
          </div>
          <div className="mt-4 space-y-1">
            <p className="text-xs font-medium text-emerald-800/80">
              Recommended Deployment Model
            </p>
            <p className="text-2xl font-semibold tracking-tight text-slate-900">
              {recommendedDeployment.model.name}
            </p>
            <p className="text-xs text-slate-600">
              {recommendedDeployment.model.summary}
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700">
              <Wallet className="h-4 w-4" />
            </div>
            <Badge variant="pending">INR Context</Badge>
          </div>
          <div className="mt-4 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Monthly Budget Recorded
            </p>
            <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
              {result.budgetContext.formattedInr}
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Pricing fit awaits official ABES Cloud rate card.
            </p>
          </div>
        </Card>
      </section>

      {/* Serverless Implementation Approach Callout (under PaaS) */}
      <div
        className={
          result.serverlessNote.applicable
            ? "flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3.5 text-sky-950"
            : "flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-slate-700"
        }
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <div className="space-y-1 text-xs leading-relaxed">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{result.serverlessNote.title}</p>
            {result.serverlessNote.applicable && (
              <Badge variant="info">Rule {result.serverlessNote.ruleId}</Badge>
            )}
          </div>
          <p className="opacity-90">{result.serverlessNote.description}</p>
        </div>
      </div>

      {/* Conflict / Precedence Warnings */}
      {result.conflictNotes.length > 0 && (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-amber-950">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Input Trade-Offs & Rule Precedence Applied
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-900">
            {result.conflictNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Reasons Behind the Recommendation */}
      <Card>
        <CardHeader className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Scale className="h-4 w-4 text-sky-600" />
              Why CloudWise Recommended This
            </CardTitle>
            <CardDescription>
              Deterministic rule trace — no numerical weights or invented
              percentage scores are used.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.triggeredRuleIds.map((ruleId) => (
              <Badge key={ruleId} variant="neutral">
                {ruleId}
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Service Model Reasons ({recommendedService.model.name})
            </p>
            <ul className="space-y-2">
              {result.primaryServiceReasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Deployment & Context Reasons ({recommendedDeployment.model.name})
            </p>
            <ul className="space-y-2">
              {result.primaryDeploymentReasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{reason}</span>
                </li>
              ))}
              {result.workloadContextNotes.map((note) => (
                <li
                  key={note}
                  className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600"
                >
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Service Model Alternatives Comparison (IaaS, PaaS, SaaS) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Service Model Comparison (IaaS vs PaaS vs SaaS)
          </CardTitle>
          <CardDescription>
            Rule-by-rule evaluation across the three cloud service models. No
            arbitrary numeric weights are applied.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 lg:grid-cols-3">
            {result.serviceEvaluations.map((evaluation) => {
              const isRecommended = evaluation.status === "recommended";
              return (
                <div
                  key={evaluation.model.id}
                  className={
                    isRecommended
                      ? "flex flex-col justify-between gap-4 rounded-xl border-2 border-sky-300 bg-sky-50/40 p-4"
                      : "flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-4"
                  }
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {evaluation.model.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Rule {evaluation.ruleId}
                        </p>
                      </div>
                      <Badge
                        variant={isRecommended ? "info" : "neutral"}
                        dot={isRecommended}
                      >
                        {isRecommended ? "Recommended" : "Alternative"}
                      </Badge>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600">
                      {evaluation.model.summary}
                    </p>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Rule Criteria Checks
                      </p>
                      {evaluation.checks.map((check) => (
                        <div
                          key={check.label}
                          className="flex items-start gap-2 text-xs"
                        >
                          {check.matched ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <MinusCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />
                          )}
                          <span
                            className={
                              check.matched
                                ? "font-medium text-slate-800"
                                : "text-slate-500"
                            }
                          >
                            {check.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {evaluation.unmatchedNotes.length > 0 && (
                      <p className="rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-600">
                        {evaluation.unmatchedNotes[0]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-slate-200/70 pt-3 text-[11px]">
                    <p className="text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Trade-off:
                      </span>{" "}
                      {evaluation.tradeOff}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Deployment Model Alternatives Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Deployment Model Comparison
          </CardTitle>
          <CardDescription>
            How each deployment model matches your campus data security and
            governance requirement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-slate-200/80">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Deployment Model</th>
                  <th className="px-4 py-3">Rule</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assessment & Trade-Off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {result.deploymentEvaluations.map((evaluation) => {
                  const isRecommended = evaluation.status === "recommended";
                  return (
                    <tr
                      key={evaluation.model.id}
                      className={isRecommended ? "bg-emerald-50/40" : ""}
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {evaluation.model.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">
                        {evaluation.ruleId}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={isRecommended ? "success" : "neutral"}
                          dot={isRecommended}
                        >
                          {isRecommended ? "Recommended" : "Alternative"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-slate-600">
                        <p className="text-slate-700">
                          {evaluation.matchedReasons[0] ??
                            evaluation.unmatchedNotes[0]}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Trade-off: {evaluation.tradeOff}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Budget & Transparency Footer */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
          {result.budgetContext.note}
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/methodology"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            How We Decide
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            Cost Calculator
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
