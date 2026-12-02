import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Pwa from "@/components/Pwa";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Njoftimet from "@/components/Njoftimet";

export const metadata: Metadata = {
  title: "RideShare · Udhëtimet për AAB",
  description: "Ushtrimi i Javës 4: udhëtime nga Neon dhe kërkesë e simuluar.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const sesioni = await getServerSession(authOptions);
  return (
    <html lang="sq">
      <body>
        <Pwa />
        {sesioni?.user.id && <Njoftimet key={sesioni.user.id} />}
        {children}
      </body>
    </html>
  );
}
