# RideShare Mobile

## Java 14: instalimi, testimi dhe publikimi

Node.js 24 dhe npm. Nga rrënja e repository-t:

```powershell
cd aplikacioni
npm ci
npm test
npm run test:mutation
npm run lint
npm run build
npm run dev
```

Për nisje të build-it të prodhimit përdor `npm start`. Hap `http://localhost:3000`.
`npm test` ekzekuton 9 teste, përfshirë tri rastet e Javës 14 në
`aplikacioni/tests/pranim.test.cjs`. Ato përdorin PostgreSQL në memorie me PGlite,
migrimet e projektit dhe Route Handler-in real. Identiteti i sesionit është i
simuluar; testet nuk hapin OAuth ose Neon dhe nuk kërkojnë `.env.local`.
`npm run test:mutation` provon që rasti 1 dështon kur kopja e funksionit SQL në
memorie nuk zvogëlon vendet. Komanda del me sukses vetëm nëse zbulohet ky gabim.

Për aplikacionin real krijo `aplikacioni/.env.local` me emrat:
`DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GITHUB_ID`, `GITHUB_SECRET`.
Vlerat caktohen privatisht në Neon/GitHub OAuth/Vercel dhe nuk futen në Git.
Në një databazë të veçuar laboratorike zbato migrimet në këtë rend:
`schema.sql`, `schema-java05.sql`, `schema-java09.sql`, `schema-java10.sql`,
`schema-java11.sql`, `schema-java12.sql`. Roli dhe pronësia caktohen në databazë;
formulari i hyrjes nuk lejon zgjedhjen e rolit.

Workflow-i `.github/workflows/kontrolli.yml` përdor `npm ci`, provën e gabimit,
`npm test`, lint-in dhe build-in. Një dështim ndalon hapat pasues. Nuk kërkon
sekrete të databazës së publikuar. Vercel publikon veçmas nga `main` me rrënjë
`aplikacioni/`; ky konfigurim nuk e bllokon automatikisht publikimin nëse CI dështon.
Miratimi i versionit kërkon kontrollimin e të dy rezultateve për të njëjtin SHA.

[Demoja publike](https://rideshare-mobile-ruby.vercel.app/) ·
[SHA i versionit publik](https://rideshare-mobile-ruby.vercel.app/api/versioni) ·
[Kontrolli CI](https://github.com/kushtrim2raci-eng/rideshare-mobile/actions/workflows/kontrolli.yml)

Raporti dhe kufizimet: [java-14.md](java-14.md). Për provën manuale duhen dy
sesione të veçanta: udhëtari kërkon vend, shoferi pronar e pranon dhe të dy
rifreskojnë. Në fund krahaso statusin dhe numrin e vendeve. Të dhënat janë fiktive.

Projekt mësimor për Programimin për Pajisje Mobile, AAB.

- `java-02.md` dhe `skica.png`: analiza dhe skica e Javës 2.
- `java-03.md`: raporti i Javës 3.
- `aplikacioni/`: Next.js me TypeScript dhe App Router.

## Nisja

Kërkohet Node.js 20.9 ose më i ri.

```powershell
cd aplikacioni
npm install
npm run dev
```

Hap adresën që shfaq terminali, zakonisht http://localhost:3000.

## Hapat e Javës 3

1. A: `src/lib/udhetimet.ts` — tri udhëtime fiktive dhe kërkimi sipas ID-së.
2. B: `src/components/KartaUdhetimi.tsx` — komponenti i ripërdorshëm.
3. C: `src/app/page.tsx` — lista e tri kartave.
4. F: `src/app/globals.css` — stilet për telefon.
5. D: `src/app/udhetimi/[id]/page.tsx` — detajet dhe kontrolli i vendeve.
6. E: `src/app/udhetimi/[id]/kerkesa/page.tsx` — kërkesa e simuluar.
7. G: `src/app/udhetimi/[id]/not-found.tsx` — ID e panjohur.

Rrugët janë brenda `aplikacioni/`. Kërkesa nuk ruhet dhe nuk dërgohet te shoferi; udhëtimet lexohen nga Neon dhe nuk ka pagesa.

## Provat manuale

- Në Inspect zgjidh pamjen e telefonit me gjerësi 375 px: duhet të shfaqen tri karta pa lëvizje horizontale.
- Hap kartën 2: adresa `/udhetimi/2`, vendtakimi “Te stacioni kryesor”.
- Hap kartën 3: “Nuk ka vende të lira” është i çaktivizuar.
- Hap `/udhetimi/99`: shfaqet “Udhëtimi nuk u gjet”, me kthim te lista.
- Nga karta 2 kliko “Kërko vend”: shfaqet “Simulim: Në pritje”; kthehu te detajet dhe lista.
- Hap drejtpërdrejt `/udhetimi/3/kerkesa`: nuk duhet të shfaqet statusi në pritje.

## Kontrolli teknik

```powershell
cd aplikacioni
npm run lint
npm run build
```

## Dorëzimi

Ruaj raportin pranë këtij README. Pasi t’i provosh vetë ekranet me një koleg, përditëso raportin me rezultatet reale. Në repository-n ekzistues bëj Commit me përmbledhjen `Java 3: kartat dhe faqet`, pastaj Push origin. Mos ngarko `node_modules`, `.next` ose `.env`.

Te formulari i profesorit zgjidh Java 3 dhe vendos https://github.com/kushtrim2raci-eng/rideshare-mobile. Lexo komentin e kontrollit automatik. Nëse ka mangësi, korrigjoji dhe komento `rikontrollo` në të njëjtin dorëzim.

## Java 4: Neon dhe PostgreSQL

Kodi i Javës 4 zëvendëson vargun me lexim SQL. Krijo databazën Neon Free, ekzekuto aplikacioni/schema.sql në SQL Editor dhe vendos DATABASE_URL në aplikacioni/.env.local. Pastaj nis npm run dev brenda aplikacioni/. Tri provat dhe statusi i tyre janë te java-04.md. Përfundo provat para Commit dhe Push në repository-n ekzistues. Për dorëzim zgjidh Java 4 në formularin e profesorit dhe përdor linkun kryesor të repository-t.

## Java 8: vendtakimi dhe vendndodhja

Te detajet e udhëtimit përdoret komponenti `Vendtakimi`: shkrim manual, konfirmim i veçantë dhe vendndodhje vetëm pas klikimit. Refuzimi, timeout-i dhe mungesa e mbështetjes lejojnë vazhdimin manual. Zgjedhja është lokale dhe humbet pas rifreskimit; nuk dërgohet te shoferi.

Faqja e provës: `/java-08-test`, me të dhëna fiktive dhe të njëjtin komponent si detajet. Nuk kërkon login ose Neon. Konfigurimi i testit është `mobile-week08.json` pranë këtij README. Raporti: `java-08.md`; dëshmitë lokale: `deshmi/java-08/`.

Kontrollet lokale të AI kaluan: tetë sjelljet e kërkuara, kontrolle shtesë të gabimeve dhe rifreskimit, integrimi te detajet, ESLint, TypeScript dhe production build. Provat e vendndodhjes ishin të simuluara. Prova personale/me kolegun dhe raportet e botit GitHub dokumentohen veçmas.
