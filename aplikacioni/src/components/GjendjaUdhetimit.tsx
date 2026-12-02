"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { GjendjaUdhetimit } from "@/lib/gjendja-udhetimit";

type Lidhja = "duke_lexuar" | "online" | "rilidhje" | "hyrje";

export default function GjendjaUdhetimitPanel({ id, vendeFillestare, sesionAktiv }: {
  id: string;
  vendeFillestare: number;
  sesionAktiv: boolean;
}) {
  const [gjendja, setGjendja] = useState<GjendjaUdhetimit>();
  const [lidhja, setLidhja] = useState<Lidhja>(sesionAktiv ? "duke_lexuar" : "hyrje");
  const [dergimi, setDergimi] = useState(false);
  const [mesazhi, setMesazhi] = useState("");
  const endpoint = `/api/udhetimet/${encodeURIComponent(id)}/gjendja`;

  useEffect(() => {
    if (!sesionAktiv || dergimi) return;
    let timer: ReturnType<typeof setTimeout>;
    let aktiv = true;
    let leximi: AbortController | undefined;

    async function lexo() {
      clearTimeout(timer);
      if (!aktiv || leximi || !navigator.onLine) return;
      const kerkesa = new AbortController();
      leximi = kerkesa;
      const afati = setTimeout(() => kerkesa.abort(), 10000);
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: kerkesa.signal });
        if (!aktiv || !navigator.onLine) return;
        if (response.status === 401) {
          setGjendja(undefined);
          setLidhja("hyrje");
          return;
        }
        if (!response.ok) throw new Error();
        const data: GjendjaUdhetimit = await response.json();
        if (!aktiv || kerkesa.signal.aborted || !navigator.onLine) return;
        setGjendja(data);
        setLidhja("online");
      } catch {
        if (aktiv) setLidhja("rilidhje");
      } finally {
        clearTimeout(afati);
        leximi = undefined;
        if (aktiv && navigator.onLine) {
          timer = setTimeout(lexo, 5000);
        }
      }
    }

    function offline() {
      clearTimeout(timer);
      leximi?.abort();
      setLidhja("rilidhje");
    }

    window.addEventListener("offline", offline);
    window.addEventListener("online", lexo);
    if (navigator.onLine) void lexo();
    else offline();

    return () => {
      aktiv = false;
      leximi?.abort();
      clearTimeout(timer);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", lexo);
    };
  }, [endpoint, sesionAktiv, dergimi]);

  async function dergo(veprimi: "kerko" | "prano", kerkesaId?: number) {
    if (dergimi || lidhja !== "online" || !navigator.onLine) return;
    setDergimi(true);
    setMesazhi("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ veprimi, kerkesaId }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json();
      if (!response.ok) {
        setMesazhi(data.gabim);
        if (response.status === 503) setLidhja("rilidhje");
        return;
      }
      setMesazhi(veprimi === "kerko" ? "Kërkesa u ruajt." : "Pranimi u ruajt.");
      setLidhja("duke_lexuar");
    } catch {
      setLidhja("rilidhje");
      setMesazhi("Përgjigjja nuk mbërriti. Kontrollo gjendjen pas rilidhjes.");
    } finally {
      setDergimi(false);
    }
  }

  const vende = gjendja?.vende ?? vendeFillestare;
  const bllokuar = dergimi || lidhja !== "online";

  return (
    <section id="kerkesa" aria-label="Vendet dhe kërkesat">
      <p>Vende të lira: <strong>{vende}</strong></p>
      {lidhja === "hyrje" && <p><Link href="/panel">Hyr për të parë ose dërguar kërkesa.</Link></p>}
      {gjendja && <div>
        <h2>{gjendja.pronar ? "Kërkesat për udhëtimin" : "Kërkesa ime"}</h2>
        {gjendja.kerkesat.length === 0 && <p>Ende pa kërkesë.</p>}
        {gjendja.kerkesat.length > 0 && <ul>
          {gjendja.kerkesat.map(kerkesa => <li key={kerkesa.id}>
            {gjendja.pronar && <strong>{kerkesa.emri} · </strong>}
            {kerkesa.statusi === "pranuar" ? "U pranua" : "Në pritje"}
            {gjendja.pronar && kerkesa.statusi === "ne_pritje" && <>{" "}
              <button disabled={bllokuar || vende === 0} onClick={() => void dergo("prano", kerkesa.id)}>
                Prano kërkesën
              </button>
            </>}
          </li>)}
        </ul>}
        {gjendja.mundTeKerkoje && !gjendja.kerkesat.length &&
          <button disabled={bllokuar || vende === 0} onClick={() => void dergo("kerko")}>
            {vende === 0 ? "Nuk ka vende të lira" : "Kërko një vend"}
          </button>}
      </div>}
      <p role="status">
        {lidhja === "rilidhje" && "Po rilidhemi. Shfaqet gjendja e fundit dhe veprimet janë të bllokuara."}
        {lidhja === "duke_lexuar" && "Po lexohet gjendja nga serveri…"}
        {lidhja === "online" && "Gjendja lexohet automatikisht çdo 5 sekonda."}
      </p>
      {(dergimi || mesazhi) && <p role="status">{dergimi ? "Po ruhet…" : mesazhi}</p>}
    </section>
  );
}
