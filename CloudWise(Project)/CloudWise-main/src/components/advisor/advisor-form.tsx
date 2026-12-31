"use client";

import type { FormEvent } from "react";
import { AlertCircle, RotateCcw, Sparkles } from "lucide-react";
import {
  APPLICATION_TYPE_OPTIONS,
  CONTROL_REQUIREMENT_OPTIONS,
  DATA_SECURITY_OPTIONS,
  EXPECTED_TRAFFIC_OPTIONS,
  MAINTENANCE_PREFERENCE_OPTIONS,
  WORKLOAD_VARIABILITY_OPTIONS,
  type SelectOption,
} from "@/config/advisor-rules";
import type {
  AdvisorFieldErrors,
  AdvisorFormState,
} from "@/utils/advisor-engine";
import { cn } from "@/utils/cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdvisorFormProps {
  values: AdvisorFormState;
  errors: AdvisorFieldErrors;
  onChange: <K extends keyof AdvisorFormState>(
    field: K,
    value: AdvisorFormState[K],
  ) => void;
  onSubmit: () => void;
  onReset: () => void;
}

interface SelectFieldProps<T extends string> {
  id: keyof AdvisorFormState;
  label: string;
  hint: string;
  placeholder: string;
  options: SelectOption<T>[];
  value: T | "";
  error?: string;
  onChange: (value: T | "") => void;
}

function SelectField<T extends string>({
  id,
  label,
  hint,
  placeholder,
  options,
  value,
  error,
  onChange,
}: SelectFieldProps<T>) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-800"
      >
        {label} <span className="text-rose-500">*</span>
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T | "")}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        className={cn(
          "block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-xs transition-colors focus:ring-2 focus:outline-none",
          error
            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
            : "border-slate-200 hover:border-slate-300 focus:border-sky-500 focus:ring-sky-100",
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-center gap-1 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        <p
          id={`${id}-hint`}
          className="text-[11px] leading-relaxed text-slate-500"
        >
          {selectedOption ? selectedOption.description : hint}
        </p>
      )}
    </div>
  );
}

export function AdvisorForm({
  values,
  errors,
  onChange,
  onSubmit,
  onReset,
}: AdvisorFormProps) {
  const errorCount = Object.keys(errors).length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <Card>
      <CardHeader className="border-b border-slate-100 pb-4">
        <CardTitle className="text-base">Workload Questionnaire</CardTitle>
        <CardDescription>
          Complete all seven inputs below. CloudWise evaluates deterministic
          rules (zero invented weights or mock results) to recommend a service
          model and deployment model.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {errorCount > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>
                Please fix {errorCount} missing or invalid{" "}
                {errorCount === 1 ? "field" : "fields"} before generating a
                recommendation.
              </p>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <SelectField
              id="applicationType"
              label="1. Application Type"
              hint="Choose the category that best describes what you are running."
              placeholder="Select application type..."
              options={APPLICATION_TYPE_OPTIONS}
              value={values.applicationType}
              error={errors.applicationType}
              onChange={(value) => onChange("applicationType", value)}
            />

            <SelectField
              id="expectedTraffic"
              label="2. Expected Traffic"
              hint="Estimate typical concurrent audience size for context."
              placeholder="Select expected traffic..."
              options={EXPECTED_TRAFFIC_OPTIONS}
              value={values.expectedTraffic}
              error={errors.expectedTraffic}
              onChange={(value) => onChange("expectedTraffic", value)}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="monthlyBudgetInr"
                className="block text-xs font-semibold text-slate-800"
              >
                3. Monthly Budget (INR ₹){" "}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-slate-500"
                >
                  ₹
                </span>
                <input
                  id="monthlyBudgetInr"
                  name="monthlyBudgetInr"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  placeholder="Enter monthly budget in INR"
                  value={values.monthlyBudgetInr}
                  onChange={(event) =>
                    onChange("monthlyBudgetInr", event.target.value)
                  }
                  aria-invalid={Boolean(errors.monthlyBudgetInr)}
                  aria-describedby={
                    errors.monthlyBudgetInr
                      ? "monthlyBudgetInr-error"
                      : "monthlyBudgetInr-hint"
                  }
                  className={cn(
                    "block w-full rounded-lg border bg-white py-2.5 pr-3 pl-8 text-sm text-slate-900 shadow-xs transition-colors focus:ring-2 focus:outline-none",
                    errors.monthlyBudgetInr
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 hover:border-slate-300 focus:border-sky-500 focus:ring-sky-100",
                  )}
                />
              </div>
              {errors.monthlyBudgetInr ? (
                <p
                  id="monthlyBudgetInr-error"
                  className="flex items-center gap-1 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.monthlyBudgetInr}
                </p>
              ) : (
                <p
                  id="monthlyBudgetInr-hint"
                  className="text-[11px] leading-relaxed text-slate-500"
                >
                  Recorded in Indian Rupees (₹). Not compared against invented
                  rates while ABES Cloud pricing is pending.
                </p>
              )}
            </div>

            <SelectField
              id="controlRequirement"
              label="4. Infrastructure Control Requirements"
              hint="How much control your team requires over servers and OS."
              placeholder="Select control requirement..."
              options={CONTROL_REQUIREMENT_OPTIONS}
              value={values.controlRequirement}
              error={errors.controlRequirement}
              onChange={(value) => onChange("controlRequirement", value)}
            />

            <SelectField
              id="maintenancePreference"
              label="5. Maintenance Preferences"
              hint="How much operational upkeep your team can take on."
              placeholder="Select maintenance preference..."
              options={MAINTENANCE_PREFERENCE_OPTIONS}
              value={values.maintenancePreference}
              error={errors.maintenancePreference}
              onChange={(value) => onChange("maintenancePreference", value)}
            />

            <SelectField
              id="workloadVariability"
              label="6. Workload Variability"
              hint="How demand fluctuates over time (used for PaaS / Serverless context)."
              placeholder="Select workload variability..."
              options={WORKLOAD_VARIABILITY_OPTIONS}
              value={values.workloadVariability}
              error={errors.workloadVariability}
              onChange={(value) => onChange("workloadVariability", value)}
            />

            <div className="md:col-span-2">
              <SelectField
                id="dataSecurity"
                label="7. Data Security & Campus Residency Requirements"
                hint="Directly determines the recommended cloud deployment model."
                placeholder="Select data security requirement..."
                options={DATA_SECURITY_OPTIONS}
                value={values.dataSecurity}
                error={errors.dataSecurity}
                onChange={(value) => onChange("dataSecurity", value)}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-slate-500">
              All fields marked with <span className="text-rose-500">*</span>{" "}
              are required.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800 focus:ring-2 focus:ring-sky-200 focus:outline-none"
              >
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                Generate Recommendation
              </button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
