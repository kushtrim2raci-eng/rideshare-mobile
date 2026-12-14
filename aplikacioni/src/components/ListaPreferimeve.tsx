"use client";

import { useRef, useState } from "react";
import { ruajPreferimin } from "@/app/actions";
import type { Udhetim } from "@/lib/udhetimet";
import { KartaUdhetimi } from "./KartaUdhetimi";

type Gjendje = "pritje" | "ruajtur" | "gabim";

export function ListaPreferimeve({ udhetimet, preferimet }: {
  udhetimet: Udhetim[];
  preferimet: string[];
}) {
  const [gjendjet, caktoGjendjet] = useState<Record<string, Gjendje>>({});
  const nePritje = useRef(new Set<string>());
  const teRuajtura = new Set(preferimet);

  async function ruaj(id: string) {
    if (nePritje.current.has(id) || teRuajtura.has(id) || gjendjet[id] === "ruajtur") return;

    nePritje.current.add(id);
    caktoGjendjet((vlerat) => ({ ...vlerat, [id]: "pritje" }));
    let sukses = false;
    try {
      sukses = await ruajPreferimin(id);
    } catch {
      // Kërkesa mund të dështojë edhe para se të përgjigjet serveri.
    } finally {
      caktoGjendjet((vlerat) => ({ ...vlerat, [id]: sukses ? "ruajtur" : "gabim" }));
      nePritje.current.delete(id);
    }
  }

  const numri = teRuajtura.size + Object.entries(gjendjet).filter(
    ([id, gjendja]) => !teRuajtura.has(id) && gjendja !== "gabim",
  ).length;

  return (
    <>
      <p aria-live="polite">Të preferuarat: {numri}</p>
      <div className="trip-list">
        {udhetimet.map((udhetim) => {
          const gjendja = gjendjet[udhetim.id];
          const ruajtur = teRuajtura.has(udhetim.id) || gjendja === "ruajtur";
          const pritje = gjendja === "pritje";
          return (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim}>
              <p>
                <button className="action preference-action" type="button" disabled={ruajtur || pritje}
                  onClick={() => { void ruaj(udhetim.id); }}>
                  {ruajtur ? "★ I ruajtur" : pritje ? "★ Po ruhet…" :
                    gjendja === "gabim" ? "☆ Provo përsëri" : "☆ Ruaj udhëtimin"}
                </button>
              </p>
              <p className="preference-status" role={gjendja === "gabim" ? "alert" : "status"}>
                {pritje ? "Po presim konfirmimin e serverit." :
                  gjendja === "gabim" ? "Ruajtja nuk u konfirmua. Provo përsëri." : "\u00a0"}
              </p>
            </KartaUdhetimi>
          );
        })}
      </div>
    </>
  );
}
