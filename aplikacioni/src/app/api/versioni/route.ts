export const dynamic = "force-dynamic";

// Identifikues publik i versionit; nuk ekspozon konfigurimin privat.
export function GET() {
  return Response.json({
    commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "lokal",
  }, { headers: { "Cache-Control": "no-store" } });
}
