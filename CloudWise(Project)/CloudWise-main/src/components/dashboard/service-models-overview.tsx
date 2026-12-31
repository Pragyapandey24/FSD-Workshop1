import { ShieldCheck } from "lucide-react";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ServiceModelsOverview() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-sky-600" />
          Service Model Scope
        </CardTitle>
        <CardDescription>
          Shared responsibility boundary across the three cloud models supported
          by CloudWise.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {ABES_CLOUD_CONFIG.serviceModels.map((model) => (
          <div
            key={model.id}
            className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {model.name}
                </p>
                <p className="text-[11px] text-slate-500">{model.fullName}</p>
              </div>
              <Badge variant="neutral">{model.id.toUpperCase()}</Badge>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {model.summary}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {model.userManages.slice(0, 4).map((layer) => (
                <span
                  key={layer}
                  className="rounded-md border border-sky-200/70 bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700"
                >
                  You: {layer}
                </span>
              ))}
              {model.userManages.length > 4 && (
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500">
                  +{model.userManages.length - 4} more
                </span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
