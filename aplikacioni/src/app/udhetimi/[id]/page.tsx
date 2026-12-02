import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import GjendjaUdhetimitPanel from "@/components/GjendjaUdhetimit";
import Vendtakimi from "@/components/Vendtakimi";
import { authOptions } from "@/lib/auth";
import { gjejUdhetimin } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let udhetim;
  try {
    udhetim = await gjejUdhetimin(id);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">Kthehu te lista</Link>
      </main>
    );
  }
  if (!udhetim) notFound();

  const sesioni = await getServerSession(authOptions);
  return (
    <main>
      <Link href="/">Kthehu te lista</Link>
      <h1>{udhetim.nisja} – {udhetim.destinacioni}</h1>
      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <GjendjaUdhetimitPanel key={id} id={id} vendeFillestare={udhetim.vende}
        sesionAktiv={Boolean(sesioni?.user.id)} />
      <Vendtakimi key={id} udhetimiId={id} />
    </main>
  );
}
