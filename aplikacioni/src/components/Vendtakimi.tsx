"use client";

import { useId, useState, type FormEvent } from "react";
import styles from "./Vendtakimi.module.css";

type Gjendja = "idle" | "loading" | "success" | "denied" | "timeout" | "unavailable";

export default function Vendtakimi({ udhetimiId }: { udhetimiId: string }) {
  const inputId = useId();
  const [teksti, setTeksti] = useState("");
  const [vendtakimi, setVendtakimi] = useState("");
  const [gabimi, setGabimi] = useState("");
  const [gjendja, setGjendja] = useState<Gjendja>("idle");
  const [mesazhi, setMesazhi] = useState("Vendndodhja kërkohet vetëm kur klikon.");
  const [saktesia, setSaktesia] = useState<number | null>(null);

  function konfirmoVendtakimin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const iPastruar = teksti.trim();
    if (!iPastruar) {
      setGabimi("Shkruaj vendtakimin përpara konfirmimit.");
      return;
    }
    setVendtakimi(iPastruar);
    setGabimi("");
  }

  function kurDeshtonLeximi(error: { code: number }) {
    setSaktesia(null);
    if (error.code === 1) {
      setGjendja("denied");
      setMesazhi("Leja u refuzua. Shkruaj vendtakimin vetë.");
    } else if (error.code === 3) {
      setGjendja("timeout");
      setMesazhi("Koha mbaroi. Provo sërish ose shkruaj vendtakimin vetë.");
    } else {
      setGjendja("unavailable");
      setMesazhi("Pozicioni nuk është i disponueshëm. Provo sërish ose shkruaj vendtakimin vetë.");
    }
  }

  function perdorVendndodhjen() {
    setSaktesia(null);
    if (!navigator.geolocation) {
      setGjendja("unavailable");
      setMesazhi("Kjo pajisje nuk e mbështet vendndodhjen. Shkruaj vendtakimin vetë.");
      return;
    }
    setGjendja("loading");
    setMesazhi("Po kërkojmë vendndodhjen…");
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Për këtë ushtrim na duhet vetëm saktësia; koordinatat nuk ruhen.
          setSaktesia(position.coords.accuracy);
          setGjendja("success");
          setMesazhi("Pozicioni u mor. Shkruaj dhe konfirmo vendtakimin që dallon lehtë.");
        },
        kurDeshtonLeximi,
        { timeout: 10000, maximumAge: 0 },
      );
    } catch {
      kurDeshtonLeximi({ code: 2 });
    }
  }

  return (
    <section className={styles.card} aria-label="Zgjedhja e vendtakimit">
      <h2>Ku do të takoheni?</h2>
      <p>Udhëtimi {udhetimiId} · Zgjidh një hyrje ose pikë të dallueshme.</p>
      <button
        type="button"
        className={styles.locate}
        data-testid="locate-me"
        disabled={gjendja === "loading"}
        onClick={perdorVendndodhjen}
      >
        {gjendja === "loading" ? "Duke kërkuar…" : "Përdor vendndodhjen time"}
      </button>
      <p role="status" data-testid="location-status" data-state={gjendja}>{mesazhi}</p>
      <p data-testid="location-accuracy">
        {saktesia !== null ? `Saktësia rreth ${Math.round(saktesia)} m` : ""}
      </p>
      <form onSubmit={konfirmoVendtakimin} noValidate>
        <label htmlFor={inputId}>Shkruaj vendtakimin</label>
        <input
          id={inputId}
          data-testid="meeting-input"
          value={teksti}
          onChange={(event) => { setTeksti(event.target.value); setGabimi(""); }}
          placeholder="p.sh. Te hyrja e bibliotekës"
          autoComplete="off"
          aria-invalid={Boolean(gabimi)}
          aria-describedby={`${inputId}-error`}
        />
        <p id={`${inputId}-error`} role="alert" className={styles.error} data-testid="meeting-error">{gabimi}</p>
        <button type="submit" className={styles.confirm} data-testid="confirm-meeting">Konfirmo në telefon</button>
      </form>
      <div className={styles.result} aria-live="polite">
        <span>Vendtakimi i konfirmuar</span>
        <p data-testid="confirmed-meeting">{vendtakimi || "Ende pa zgjedhje"}</p>
      </div>
      <p className={styles.note}>Zgjedhje lokale në këtë ekran. Nuk është dërguar te shoferi dhe humbet pas rifreskimit.</p>
    </section>
  );
}
