import Link from "next/link";
import { ListaPreferimeve } from "@/components/ListaPreferimeve";
import { profiliIm } from "@/lib/lejet";
import { lexoPreferimet } from "@/lib/preferimet";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";

// Lexo bazën përsëri në çdo kërkesë për këtë faqe.
export const dynamic = "force-dynamic";

export default async function Home() {
  let udhetimet: Udhetim[];
  try {
    udhetimet = await lexoUdhetimet();
  } catch {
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

  let preferimet: string[] | null = null;
  let gabimPreferimet = false;
  try {
    const profili = await profiliIm();
    if (profili) preferimet = await lexoPreferimet(profili.id);
  } catch {
    gabimPreferimet = true;
  }

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      {gabimPreferimet && <p role="alert">Preferimet nuk u lexuan. Rifresko faqen.</p>}
      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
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
