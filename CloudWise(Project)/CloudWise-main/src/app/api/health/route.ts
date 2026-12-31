
import { NextResponse } from "next/server";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import {
  getConfigReadinessSummary,
  getDatabaseEnvStatus,
} from "@/utils/system-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const readiness = getConfigReadinessSummary();
  const database = getDatabaseEnvStatus();

  return NextResponse.json(
    {
      status: "ok",
      service: ABES_CLOUD_CONFIG.app.name,
      version: ABES_CLOUD_CONFIG.app.version,
      timestamp: new Date().toISOString(),

      roll_no: "2500320100830",
      problem: "Problem 2",
      commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "unknown",

      pricingReadiness: {
        configured: readiness.pricingConfigured,
        total: readiness.pricingTotal,
        currencyConfigured: readiness.currencyConfigured,
        isReady: readiness.isPricingReady,
      },
      database,
    },
    { status: 200 },
  );
}
