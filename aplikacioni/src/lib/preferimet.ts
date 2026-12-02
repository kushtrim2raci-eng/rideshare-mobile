import "server-only";
import { getSql } from "./db";

export async function lexoPreferimet(githubId: string): Promise<string[]> {
  const sql = getSql();
  const rows = await sql`SELECT udhetim_id FROM preferimet WHERE github_id = ${githubId}`;
  return rows.map((row) => row.udhetim_id as string);
}
