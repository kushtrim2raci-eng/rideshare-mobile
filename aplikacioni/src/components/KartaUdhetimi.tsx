import type { ReactNode } from "react";
import Link from "next/link";
import type { Udhetim } from "@/lib/udhetimet";

export function KartaUdhetimi({ udhetim, children }: { udhetim: Udhetim; children?: ReactNode }) {
  return (
    <article className="trip-card">
      <h2>{udhetim.nisja} – {udhetim.destinacioni}</h2>
      <p>Ora: {udhetim.ora} · Vende të lira: {udhetim.vende}</p>
      <Link className="action" href={`/udhetimi/${udhetim.id}`}>
        Shiko detajet
      </Link>
      {children}
    </article>
  );
}
