
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    status: "ok",
    roll_no: "2500320100830",
    problem: "Problem 2",
    commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "unknown",
  });
}
