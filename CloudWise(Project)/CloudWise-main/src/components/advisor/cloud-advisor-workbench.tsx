"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { AdvisorForm } from "@/components/advisor/advisor-form";
import { AdvisorResults } from "@/components/advisor/advisor-results";
import { SaveScenarioPanel } from "@/components/advisor/save-scenario-panel";
import type { SavedScenarioRecord } from "@/lib/scenarios-repo";
import {
  INITIAL_ADVISOR_FORM_STATE,
  evaluateCloudAdvisor,
  validateAdvisorInput,
  type AdvisorFieldErrors,
  type AdvisorFormState,
  type AdvisorRecommendation,
} from "@/utils/advisor-engine";

interface CloudAdvisorWorkbenchProps {
  initialScenarioId?: string;
}

export function CloudAdvisorWorkbench({
  initialScenarioId,
}: CloudAdvisorWorkbenchProps) {
  const [formState, setFormState] = useState<AdvisorFormState>(
    INITIAL_ADVISOR_FORM_STATE,
  );
  const [errors, setErrors] = useState<AdvisorFieldErrors>({});
  const [result, setResult] = useState<AdvisorRecommendation | null>(null);
  const [loadingScenario, setLoadingScenario] = useState(
    Boolean(initialScenarioId),
  );
  const [loadedScenarioName, setLoadedScenarioName] = useState<string | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!initialScenarioId) return;
    let active = true;

    const loadSaved = async () => {
      setLoadingScenario(true);
      setLoadError(null);
      try {
        const response = await fetch(
          `/api/scenarios/${encodeURIComponent(initialScenarioId)}`,
        );
        const data = (await response.json()) as {
          scenario?: SavedScenarioRecord;
          error?: string;
        };

        if (!active) return;

        if (!response.ok || !data.scenario) {
          setLoadError(
            data.error ?? "Could not reopen the requested saved scenario.",
          );
          return;
        }

        const saved = data.scenario;
        setFormState({
          applicationType: saved.inputs.applicationType,
          expectedTraffic: saved.inputs.expectedTraffic,
          monthlyBudgetInr: String(saved.inputs.monthlyBudgetInr),
          controlRequirement: saved.inputs.controlRequirement,
          maintenancePreference: saved.inputs.maintenancePreference,
          dataSecurity: saved.inputs.dataSecurity,
          workloadVariability: saved.inputs.workloadVariability,
        });
        setErrors({});
        setResult(saved.recommendation);
        setLoadedScenarioName(saved.name);
      } catch {
        if (!active) return;
        setLoadError("Network error while loading the saved scenario.");
      } finally {
        if (active) setLoadingScenario(false);
      }
    };

    loadSaved();
    return () => {
      active = false;
    };
  }, [initialScenarioId]);

  const handleFieldChange = <K extends keyof AdvisorFormState>(
    field: K,
    value: AdvisorFormState[K],
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = () => {
    const validation = validateAdvisorInput(formState);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      setResult(null);
      return;
    }

    setErrors({});
    setLoadedScenarioName(null);
    const recommendation = evaluateCloudAdvisor(validation.data);
    setResult(recommendation);

    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleReset = () => {
    setFormState(INITIAL_ADVISOR_FORM_STATE);
    setErrors({});
    setResult(null);
    setLoadedScenarioName(null);
    setLoadError(null);
  };

  return (
    <div className="space-y-6">
      {loadingScenario && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900"
        >
          <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
          Loading saved scenario from Neon PostgreSQL...
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{loadError}</span>
        </div>
      )}

      {loadedScenarioName && !loadingScenario && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Reopened saved scenario: <strong>{loadedScenarioName}</strong>. You
            can adjust inputs and re-evaluate or save as a new scenario.
          </span>
        </div>
      )}

      <AdvisorForm
        values={formState}
        errors={errors}
        onChange={handleFieldChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
      />

      {result && (
        <div ref={resultsRef} className="scroll-mt-20 space-y-6">
          <AdvisorResults result={result} />
          <SaveScenarioPanel recommendation={result} />
        </div>
      )}
    </div>
  );
}
