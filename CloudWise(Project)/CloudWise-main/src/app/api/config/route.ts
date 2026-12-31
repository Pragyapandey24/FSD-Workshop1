import { NextResponse } from "next/server";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import { getConfigReadinessSummary } from "@/utils/system-status";

export const dynamic = "force-dynamic";

/**
 * GET /api/config
 * Exposes the public central ABES Cloud configuration and readiness summary.
 * Contains no secrets and no invented pricing rates.
 */
export async function GET() {
  return NextResponse.json(
    {
      config: ABES_CLOUD_CONFIG,
      readiness: getConfigReadinessSummary(),
    },
    { status: 200 },
  );
}
