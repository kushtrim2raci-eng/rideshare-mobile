import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";

function pergjigju(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() {
  try {
    const marresi = (await getServerSession(authOptions))?.user.id;
    if (!marresi) return pergjigju({ gabim: "Hyr për të parë njoftimet." }, 401);

    const sql = getSql();
    const njoftimet = await sql`
      SELECT n.id, n.kerkesa_id, n.lloji, n.created_at, n.read_at, k.udhetimi_id
      FROM njoftimet n
      JOIN kerkesat k ON k.id = n.kerkesa_id AND k.udhetari_id = n.marresi_id
      WHERE n.marresi_id = ${marresi}
      ORDER BY n.id DESC
    `;
    return pergjigju(njoftimet);
  } catch {
    return pergjigju({ gabim: "Njoftimet nuk u lexuan." }, 503);
  }
}

export async function PATCH(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return pergjigju({ gabim: "Formati nuk mbështetet." }, 415);
  }

  const data = await request.json().catch(() => null);
  const id = data?.id;
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return pergjigju({ gabim: "ID-ja e njoftimit nuk është e vlefshme." }, 400);
  }

  try {
    const marresi = (await getServerSession(authOptions))?.user.id;
    if (!marresi) return pergjigju({ gabim: "Hyr për të hapur njoftimin." }, 401);

    const sql = getSql();
    const [detajet] = await sql`
      UPDATE njoftimet n SET read_at = COALESCE(n.read_at, now())
      FROM kerkesat k JOIN udhetimet u ON u.id = k.udhetimi_id
      WHERE n.id = ${id} AND n.marresi_id = ${marresi}
        AND k.id = n.kerkesa_id AND k.udhetari_id = n.marresi_id
      RETURNING n.id, n.kerkesa_id, n.read_at, k.udhetimi_id, k.statusi,
        u.nisja, u.destinacioni, u.ora, u.vende
    `;
    if (!detajet) return pergjigju({ gabim: "Njoftimi nuk u gjet." }, 404);
    return pergjigju(detajet);
  } catch {
    return pergjigju({ gabim: "Hapja nuk u konfirmua. Provo përsëri." }, 503);
  }
}
