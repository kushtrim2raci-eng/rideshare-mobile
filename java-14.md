# RideShare — Java 14

## Çfarë ndërtova

Vazhdova nga Java 13 (`688fd69`). Shtova `npm test`, tri prova integrimi të
pranimit, provën që testet e kapin gabimin e numëruesit dhe CI-n në GitHub Actions.
Shtova edhe `GET /api/versioni`, që të krahasohet SHA i Vercel-it me kodin e testuar.
Nuk ndryshova rregullat e rezervimit ose hyrjen OAuth.

## Prova 1 — Testet dhe ndërtimi

Nga dosja `aplikacioni` ekzekutova `npm test`, `npm run test:mutation`,
`npm run lint` dhe `npm run build`. Kaluan 9 teste, ESLint dhe build-i i prodhimit
me kontrollin TypeScript. Pas provës së gabimit e përsërita `npm test`: 9/9 kaluan.

Skedari i ri është `aplikacioni/tests/pranim.test.cjs`. PostgreSQL i izoluar PGlite
nis në memorie dhe ekzekuton migrimet reale të projektit nga `schema.sql` deri te
`schema-java12.sql`. Route Handler-i real ekzekuton SQL me parametra kundër kësaj
databaze; identiteti i sesionit simulohet për Dritonin, Benin, Artën dhe Lirën.
Asnjë provë nuk prek databazën Neon ose llogari reale.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | U7 me 1 vend, Arta kërkon vend; Dritoni e pranon | 200, pranuar, 0 vende | 200; SQL dhe GET i shoferit/udhëtares kthyen pranuar dhe 0 vende | Integrim Route Handler + PostgreSQL në memorie; sesion i simuluar |
| 2 · Vendi i fundit është zënë | K1 e Lirës dhe K2 e Artës krijohen para pranimit; Dritoni pranon K1, pastaj provon K2 | K2 merr 409, mbetet në pritje, 0 vende | 409; SQL dhe GET i Artës kthyen në pritje dhe 0 vende; Arta pa vetëm K2 | Integrim Route Handler + PostgreSQL në memorie; sesion i simuluar |
| 3 · Shoferi tjetër nuk ka leje | U7 e Dritonit dhe U9 e Benit; Beni provon pranimin në U7 | 403, në pritje, 1 vend | 403; SQL tregoi në pritje dhe 1 vend; GET i Benit nuk ekspozoi kërkesën e Artës | Integrim Route Handler + PostgreSQL në memorie; sesion i simuluar |

Në rastin 1 ripërsërita pranimin: mbetën 0 vende dhe një njoftim i vetëm.
`aplikacioni/tests/provo-gabimin.cjs` ndryshon vetëm kopjen e funksionit SQL në
memorie nga `vende - 1` në `vende`. Testi i parë dështoi me pritshmërinë
`{ vende: 0, statusi: 'pranuar' }` dhe rezultatin
`{ vende: 1, statusi: 'pranuar' }`. Skripti kërkon pikërisht këtë dështim;
një test që kalon gabimisht e bën komandën të dështojë. Skedarët e aplikacionit
mbeten të pandryshuar dhe databaza e provës mbyllet pas ekzekutimit.

Workflow-i `.github/workflows/kontrolli.yml` instalohet me `npm ci`, provon gabimin,
ekzekuton testet, lint-in dhe build-in. Dështimi i cilitdo hap ndalon hapat pasues.
[Ekzekutimet CI](https://github.com/kushtrim2raci-eng/rideshare-mobile/actions/workflows/kontrolli.yml).
Për commit-in `b179fcd314c01476e162fe1d2ccd8bf73585e0c8`,
[ekzekutimi 50633060359](https://github.com/kushtrim2raci-eng/rideshare-mobile/actions/runs/50633060359)
përfundoi me `success`, përfshirë instalimin nga lockfile-i, provën e gabimit,
9 testet, lint-in dhe build-in pa sekrete të databazës publike.
SHA dhe lidhja konkrete e ekzekutimit të versionit përfundimtar shënohen në komentin
e dorëzimit pas push-it, sepse shtimi i këtij raporti krijon vetë një commit.

## Prova 2 — Demonstrimi publik

Adresa: [RideShare](https://rideshare-mobile-ruby.vercel.app/).
[Versioni publik](https://rideshare-mobile-ruby.vercel.app/api/versioni) kthen
`VERCEL_GIT_COMMIT_SHA` pa cache; në mjedis lokal kthen `lokal`.
Miratimi bëhet duke krahasuar këtë SHA, GitHub Actions dhe statusin Vercel.
Vercel nis automatikisht pas push-it, veçmas nga CI; ky projekt nuk e ka
publikimin të bllokuar automatikisht deri në përfundim të testeve.

Në kontrollin fillestar më 20.12.2026, versioni publik ktheu SHA `b179fcd314c01476e162fe1d2ccd8bf73585e0c8`.
`/api/udhetimet` ktheu 200, por faqja kryesore dhe paneli kthyen 500.
Regjistrimet Runtime Logs në Vercel treguan `NO_SECRET`: mungonin variablat e
autentikimit në Production. Ky kontroll dalloi publikimin e build-it nga
funksionimi real i faqes. Përdoruesi importoi dhe ruajti katër variablat
`GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` në Vercel.
URL-ja e autentikimit është adresa publike; vlerat private nuk janë në Git.

Pas ruajtjes u krye
[ripublikimi me konfigurimin e korrigjuar](https://vercel.com/kushtrim-raci/rideshare-mobile/46w3oeATDffCNRx4Q7A89c7fMUiP)
për SHA `a270a9353b7a652543fab991090c3ee481610ff9`. Kontrolli HTTP ktheu **200**
për `/`, `/panel`, `/api/auth/session`, `/api/auth/providers`, `/api/versioni`,
`/api/udhetimet` dhe `/udhetimi/2`. Sesioni pa hyrje ktheu `{}` dhe ofruesi GitHub
tregoi adresat signin/callback në domenin publik. `/api/versioni` konfirmoi të
njëjtën SHA që kishte kaluar CI. Gabimi fillestar 500 u zgjidh.

Në Chrome/Windows, me pamje të emuluar 375 × 812, u hap lista publike, u filtrua
`Fushë Kosovë`, u shfaq vetëm udhëtimi përkatës dhe u hapën detajet e ID-së `2`:
ora 08:15, vendtakimi dhe 1 vend i lirë. U hap edhe paneli me butonin
`Hyr me GitHub`. Pamja e emuluar u kthye në përmasat normale pas provës.
Kjo nuk është provë në telefon fizik ose përfundim i OAuth me dy llogari.
Rileximi i shoferit dhe udhëtares në tabelën e mësipërme
u provua përmes GET-it real në testet e integrimit me identitete të simuluara.

Ky përditësim i raportit krijon commit të ri, pa ndryshim të kodit të aplikacionit.
SHA përfundimtare, CI dhe publikimi për atë SHA shënohen në të njëjtin
[Issue të Javës 14](https://github.com/arbenl/arbenl-mobile-assignments-2026-2027/issues/1345).

## Prova 3 — Udhëzimet në README

Udhëzimet janë në `README.md`, seksioni Java 14. Projekti është në `aplikacioni/`.
Node 24; instalimi `npm ci`; testet `npm test`; prova e gabimit
`npm run test:mutation`; kontrolli `npm run lint`; ndërtimi `npm run build`;
nisja zhvillimore `npm run dev`, ose `npm start` pas build-it.

Variablat private të aplikacionit janë `DATABASE_URL`, `NEXTAUTH_URL`,
`NEXTAUTH_SECRET`, `GITHUB_ID`, `GITHUB_SECRET`. Nuk duhen për testet e izoluara.
`VERCEL_GIT_COMMIT_SHA` furnizohet nga Vercel. Vlerat private nuk publikohen në Git.
README shënon rendin e migrimeve, rrënjën `aplikacioni/` në Vercel dhe hapat manualë.

## Kufizimet dhe hapi i ardhshëm

Importimi, ripublikimi dhe kontrolli HTTP i faqes/sesionit përfunduan me sukses.
PGlite është PostgreSQL në WASM me një instancë të izoluar; këto prova nuk matin
garën mes lidhjeve të pavarura në Neon ose funksionimin e OAuth në shfletues.
Për provën e plotë në telefon duhen dy sesione të veçanta: Arta kërkon vend,
Dritoni pranon, të dy rifreskojnë dhe krahasojnë statusin/vendet. Ky hap mbetet
për provë me dy llogaritë; nuk u hoq hyrja e aplikacionit për ta simuluar publikisht.

## Përdorimi i AI

Përdora Codex për testet, CI-n, kontrollin lokal, raportin dhe publikimin.
Rezultatet e raportuara janë daljet e ekzekutimeve të mjeteve; prova personale
në telefon dhe me kolegun nuk janë raportuar si të kryera.
