"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Database,
  Loader2,
} from "lucide-react";
import type { AdvisorRecommendation } from "@/utils/advisor-engine";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SaveScenarioPanelProps {
  recommendation: AdvisorRecommendation;
}

export function SaveScenarioPanel({ recommendation }: SaveScenarioPanelProps) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError("Please enter a scenario name (at least 2 characters).");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedRecord(null);

    try {
      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          notes: notes.trim(),
          inputs: recommendation.input,
        }),
      });

      const data = (await response.json()) as {
        scenario?: { id: string; name: string };
        error?: string;
      };

      if (!response.ok || !data.scenario) {
        setError(
          data.error ?? "Failed to save scenario to Neon PostgreSQL.",
        );
        return;
      }

      setSavedRecord({ id: data.scenario.id, name: data.scenario.name });
      setName("");
      setNotes("");
    } catch {
      setError("Network error while contacting /api/scenarios.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-slate-200/90">
      <CardHeader className="border-b border-slate-100 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="h-4 w-4 text-sky-600" />
          Save Scenario to Neon PostgreSQL
        </CardTitle>
        <CardDescription>
          Persist all seven questionnaire inputs and this recommendation so you
          can search, inspect, or reopen it later from Saved Scenarios.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-4">
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>{error}</p>
            </div>
          )}

          {savedRecord && (
            <div
              role="status"
              className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Saved <strong>{savedRecord.name}</strong> to Neon PostgreSQL.
                </span>
              </div>
              <Link
                href="/scenarios"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950"
              >
                View Saved Scenarios
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="scenarioName"
                className="block text-xs font-semibold text-slate-800"
              >
                Scenario Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="scenarioName"
                type="text"
                maxLength={120}
                placeholder="e.g., Campus Exam Portal"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError(null);
                }}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="scenarioNotes"
                className="block text-xs font-semibold text-slate-800"
              >
                Notes (Optional)
              </label>
              <input
                id="scenarioNotes"
                type="text"
                maxLength={500}
                placeholder="Context, assumptions, or team name"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500">
              Requires <code className="font-mono">DATABASE_URL</code> in{" "}
              <code className="font-mono">.env.local</code>. No local mock
              fallback is used.
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <BookmarkPlus className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving..." : "Save Scenario"}
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
