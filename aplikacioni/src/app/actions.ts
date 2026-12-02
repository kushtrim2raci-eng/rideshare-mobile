"use server";

import { getSql } from "@/lib/db";
import { profiliIm } from "@/lib/lejet";

export async function ruajPreferimin(udhetimId: string): Promise<boolean> {
  if (typeof udhetimId !== "string" || !udhetimId.trim()) return false;

  try {
    const profili = await profiliIm();
    if (!profili) return false;

    const sql = getSql();
    await sql`INSERT INTO preferimet (github_id, udhetim_id)
      VALUES (${profili.id}, ${udhetimId})
      ON CONFLICT (github_id, udhetim_id) DO NOTHING`;
    return true;
  } catch {
    return false;
  }
}
