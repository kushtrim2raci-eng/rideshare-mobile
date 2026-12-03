import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";
import type { GjendjaUdhetimit } from "@/lib/gjendja-udhetimit";
import { profiliIm } from "@/lib/lejet";

type Konteksti = { params: Promise<{ id: string }> };

function pergjigju(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(_: Request, { params }: Konteksti) {
  try {
    const sesioni = await getServerSession(authOptions);
    const perdoruesi = sesioni?.user.id;
    if (!perdoruesi) return pergjigju({ gabim: "Hyr për të parë kërkesat." }, 401);

    const { id } = await params;
    const sql = getSql();
    const [gjendja] = await sql`
      WITH pamja AS (
        SELECT u.id, u.vende, u.shofer_id,
          COALESCE(u.shofer_id = ${perdoruesi} AND p.roli = 'shofer', false) AS pronar
        FROM udhetimet u
        LEFT JOIN profilet p ON p.github_id = u.shofer_id
        WHERE u.id = ${id}
      )
      SELECT g.vende, g.pronar,
        (g.shofer_id IS NOT NULL AND g.shofer_id <> ${perdoruesi}) AS "mundTeKerkoje",
        COALESCE(
          (SELECT json_agg(json_build_object('id', k.id, 'statusi', k.statusi, 'emri', p.emri) ORDER BY k.id)
           FROM kerkesat k JOIN profilet p ON p.github_id = k.udhetari_id
           WHERE k.udhetimi_id = g.id AND (g.pronar OR k.udhetari_id = ${perdoruesi})),
          '[]'::json
        ) AS kerkesat
      FROM pamja g
    `;
    if (!gjendja) return pergjigju({ gabim: "Udhëtimi nuk u gjet." }, 404);
    return pergjigju(gjendja as GjendjaUdhetimit);
  } catch {
    return pergjigju({ gabim: "Leximi nga databaza dështoi. Provo përsëri." }, 503);
  }
}

export async function POST(request: Request, { params }: Konteksti) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return pergjigju({ gabim: "Formati i kërkesës nuk mbështetet." }, 415);
  }

  const data = await request.json().catch(() => null);
  if (data?.veprimi !== "kerko" && data?.veprimi !== "prano") {
    return pergjigju({ gabim: "Veprimi nuk është i vlefshëm." }, 400);
  }
  if (data.veprimi === "prano" &&
      (!Number.isInteger(data.kerkesaId) || data.kerkesaId < 1 || data.kerkesaId > 2147483647)) {
    return pergjigju({ gabim: "ID-ja e kërkesës duhet të jetë numër i plotë pozitiv dhe brenda kufirit të lejuar." }, 400);
  }

  try {
    const { id } = await params;
    if (data.veprimi === "kerko") {
      const profili = await profiliIm();
      if (!profili) return pergjigju({ gabim: "Hyr për të vazhduar." }, 401);
      const sql = getSql();
      const [rezultati] = await sql`
        WITH kerkesa_e_re AS (
          INSERT INTO kerkesat (udhetimi_id, udhetari_id)
          SELECT u.id, ${profili.id} FROM udhetimet u
          WHERE u.id = ${id} AND u.vende > 0 AND u.shofer_id <> ${profili.id}
          FOR UPDATE OF u
          ON CONFLICT (udhetimi_id, udhetari_id)
          DO UPDATE SET udhetari_id = EXCLUDED.udhetari_id
          RETURNING id
        )
        SELECT id FROM kerkesa_e_re
        UNION ALL
        SELECT id FROM kerkesat
        WHERE udhetimi_id = ${id} AND udhetari_id = ${profili.id}
        LIMIT 1
      `;
      if (rezultati) return pergjigju({ ok: true });
      return pergjigju({ gabim: "Ky udhëtim nuk pranon kërkesa të reja." }, 409);
    }

    const sesioni = await getServerSession(authOptions);
    const perdoruesi = sesioni?.user?.id;
    if (!perdoruesi || !/^\d+$/.test(perdoruesi)) {
      return pergjigju({ gabim: "Hyr për të vazhduar." }, 401);
    }

    const [rezultati] = await getSql()`
      SELECT prano_kerkesen(${id}::text, ${data.kerkesaId}::integer, ${perdoruesi}::text) AS statusi
    `;
    switch (rezultati?.statusi) {
      case "pranuar": return pergjigju({ ok: true });
      case "plot": return pergjigju({ gabim: "Nuk ka vende të lira." }, 409);
      case "mungon": return pergjigju({ gabim: "Kërkesa nuk u gjet." }, 404);
      case "ndaluar": return pergjigju({ gabim: "Vetëm shoferi pronar mund ta pranojë kërkesën." }, 403);
      default: throw new Error("Databaza nuk ktheu rezultat të njohur për pranimin.");
    }
  } catch {
    return pergjigju({ gabim: "Serveri nuk e konfirmoi veprimin. Provo përsëri." }, 503);
  }
}
