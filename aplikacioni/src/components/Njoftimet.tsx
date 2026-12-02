"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { KerkesaNgaNjoftimi, Njoftimi } from "@/lib/njoftimet";

const endpoint = "/api/njoftimet";

export default function Njoftimet() {
  const [lista, setLista] = useState<Njoftimi[]>();
  const [hapur, setHapur] = useState(false);
  const [njoftimiIRi, setNjoftimiIRi] = useState("");
  const [detajet, setDetajet] = useState<KerkesaNgaNjoftimi>();
  const [hapja, setHapja] = useState(false);
  const [gabimi, setGabimi] = useState("");
  const [lidhja, setLidhja] = useState("");
  const njohur = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (hapja) return;
    let aktiv = true;
    let timer: ReturnType<typeof setTimeout>;
    let leximi: AbortController | undefined;

    async function lexo() {
      clearTimeout(timer);
      if (!aktiv || leximi || !navigator.onLine) return;
      const kerkesa = new AbortController();
      leximi = kerkesa;
      const afati = setTimeout(() => kerkesa.abort(), 10000);
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: kerkesa.signal });
        if (!aktiv || kerkesa.signal.aborted) return;
        if (response.status === 401) {
          njohur.current = null;
          setLista(undefined);
          setDetajet(undefined);
          setNjoftimiIRi("");
          setLidhja("Hyr përsëri për të parë njoftimet.");
          aktiv = false;
          return;
        }
        if (!response.ok) throw new Error();
        const data: Njoftimi[] = await response.json();
        if (!aktiv || kerkesa.signal.aborted) return;

        const teReja = njohur.current
          ? data.filter(n => !n.read_at && !njohur.current?.has(n.id))
          : [];
        njohur.current ??= new Set();
        data.forEach(n => njohur.current?.add(n.id));
        if (teReja.length) {
          setNjoftimiIRi(teReja.length === 1
            ? `Kërkesa #${teReja[0].kerkesa_id} u pranua.`
            : `Ke ${teReja.length} përgjigje të reja.`);
        }
        setLista(data);
        setLidhja("");
      } catch {
        if (aktiv) setLidhja("Po rilidhemi me njoftimet.");
      } finally {
        clearTimeout(afati);
        leximi = undefined;
        if (aktiv && navigator.onLine) timer = setTimeout(lexo, 5000);
      }
    }

    function offline() {
      clearTimeout(timer);
      leximi?.abort();
      setLidhja("Pa lidhje. Shfaqen njoftimet e fundit.");
    }

    window.addEventListener("online", lexo);
    window.addEventListener("offline", offline);
    if (navigator.onLine) void lexo();
    else offline();

    return () => {
      aktiv = false;
      leximi?.abort();
      clearTimeout(timer);
      window.removeEventListener("online", lexo);
      window.removeEventListener("offline", offline);
    };
  }, [hapja]);

  useEffect(() => {
    if (!njoftimiIRi) return;
    const timer = setTimeout(() => setNjoftimiIRi(""), 5000);
    return () => clearTimeout(timer);
  }, [njoftimiIRi]);

  async function hap(id: number) {
    setHapja(true);
    setGabimi("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error();
      const kerkesa: KerkesaNgaNjoftimi = await response.json();
      setDetajet(kerkesa);
      setLista(listaAktuale => listaAktuale?.map(n => n.id === id ? { ...n, read_at: kerkesa.read_at } : n));
    } catch {
      setGabimi("Hapja nuk u konfirmua. Provo përsëri.");
    } finally {
      setHapja(false);
    }
  }

  const palexuar = lista?.filter(n => !n.read_at).length;
  return (
    <section className="njoftimet" aria-label="Njoftimet personale">
      <button type="button" aria-expanded={hapur} aria-controls="njoftimet-pamja"
        onClick={() => { setHapur(!hapur); setDetajet(undefined); setGabimi(""); }}
        disabled={hapja}>
        Njoftimet{palexuar !== undefined && ` (${palexuar} të palexuara)`}
      </button>
      <div role="status" className={njoftimiIRi ? "njoftimet-toast" : undefined}>{njoftimiIRi}</div>
      <div id="njoftimet-pamja" hidden={!hapur}>
        {lidhja && <p role="status">{lidhja}</p>}
        {gabimi && <p role="alert">{gabimi}</p>}
        {detajet ? (
          <div>
            <h2>Kërkesa #{detajet.kerkesa_id}</h2>
            <p>{detajet.nisja} → {detajet.destinacioni} · {detajet.ora}</p>
            <p>{detajet.statusi === "pranuar" ? "U pranua" : "Në pritje"} · Vende të lira: {detajet.vende}</p>
            <p><Link href={`/udhetimi/${encodeURIComponent(detajet.udhetimi_id)}#kerkesa`}>Shiko udhëtimin</Link></p>
            <button type="button" onClick={() => setDetajet(undefined)}>Kthehu te njoftimet</button>
          </div>
        ) : (
          <>
            {!lista && !lidhja && <p>Po ngarkohen njoftimet.</p>}
            {lista?.length === 0 && <p>Ende pa njoftime.</p>}
            {!!lista?.length && <ul>
              {lista.map(n => <li key={n.id}>
                <p>Kërkesa #{n.kerkesa_id} u pranua · {n.read_at ? "I lexuar" : "I palexuar"}</p>
                <button type="button" disabled={hapja} onClick={() => void hap(n.id)}>
                  Hap kërkesën #{n.kerkesa_id}
                </button>
              </li>)}
            </ul>}
          </>
        )}
      </div>
    </section>
  );
}
