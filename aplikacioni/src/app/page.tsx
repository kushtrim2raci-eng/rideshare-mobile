import Link from "next/link";
import { ListaPreferimeve } from "@/components/ListaPreferimeve";
import { profiliIm } from "@/lib/lejet";
import { lexoPreferimet } from "@/lib/preferimet";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";

// Lexo bazën përsëri në çdo kërkesë për këtë faqe.
export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: {
  searchParams: Promise<{ nisja?: string | string[] }>;
}) {
  const { nisja: filtri } = await searchParams;
  const nisja = typeof filtri === "string" ? filtri.trim().slice(0, 80) : "";
  // Leximet janë të pavarura. Preferimet mbeten të lidhura me sesionin.
  const [lista, personale] = await Promise.allSettled([
    lexoUdhetimet(nisja),
    (async () => {
      const profili = await profiliIm();
      return profili ? lexoPreferimet(profili.id) : null;
    })(),
  ]);
  let udhetimet: Udhetim[];
  if (lista.status === "fulfilled") {
    udhetimet = lista.value;
  } else {
    return (
      <main>
        <h1>RideShare</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="action" href="/">Provo përsëri</a>
      </main>
    );
  }

  const preferimet = personale.status === "fulfilled" ? personale.value : null;
  const gabimPreferimet = personale.status === "rejected";

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      <form action="/" className="trip-filter">
        <label htmlFor="nisja">Qyteti i nisjes</label>
        <input id="nisja" name="nisja" defaultValue={nisja} maxLength={80}
          placeholder="p.sh. Gjilan" />
        <button className="action" type="submit">Filtro</button>
        <Link href="/">Pastro filtrin</Link>
      </form>
      {gabimPreferimet && <p role="alert">Preferimet nuk u lexuan. Rifresko faqen.</p>}
      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime{nisja ? ` nga ${nisja}` : " për momentin"}.</p>
      ) : preferimet ? (
        <ListaPreferimeve udhetimet={udhetimet} preferimet={preferimet} />
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim} />
          ))}
        </div>
      )}
    </main>
  );
}
