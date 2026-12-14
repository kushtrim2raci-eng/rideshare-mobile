# RideShare · Java 13 · Performanca dhe auditimi mobile

## Pika e nisjes

Vazhdova repository-n ekzistues `rideshare-mobile`, dega `main`. `git pull --ff-only` e përditësoi nga `4e775c9` në `b1409d6` (Java 12), pa konflikte dhe pa ndryshime lokale paraprake.

Në faqen `/`, leximi i udhëtimeve përfundonte para se të niste leximi i profilit dhe pastaj i preferimeve. Për një përdorues të kyçur, koha e listës i shtohej kohës së të dhënave personale. Parashikova se nisja paralele e këtyre dy degëve do ta ulte pritjen e komponentit.

## Matjet e kryera · simulim i kontrolluar

Metrika: koha deri te përfundimi i komponentit server `Home`, në milisekonda. Node v24.21.0, Windows, pa shfletues ose emulim telefoni. Leximet përdorin vonesa të simuluara identike: lista 80 ms, profili 120 ms, preferimet 40 ms. Çdo ekzekutim nis pa cache. Të dhënat fiktive janë të njëjta, me udhëtimin `103` dhe profilin `arta`.

| Versioni | Commit / gjendja | Metrika | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | --- | --- | --- | --- |
| Para | `b1409d6` | Koha e komponentit / ms | 265.24 | 266.59 | 265.52 | 265.52 |
| Pas | Ndryshimet lokale mbi `b1409d6` | Koha e komponentit / ms | 179.04 | 169.85 | 172.42 | 172.42 |

Mediana ra me 93.10 ms në këtë simulim. Kjo provon heqjen e pritjes së njëpasnjëshme në kod; nuk është matje e rrjetit, databazës reale, LCP, INP ose CLS. Kohët reale mund të ndikohen nga Neon, sesioni, rrjeti, cache-i, telefoni dhe build-i. Nuk janë përdorur shifrat ilustruese të ligjëratës si rezultate të projektit.

Rezultatet ruhen në [matjet-java13.json](aplikacioni/matjet-java13.json). Riprodhimi nga `aplikacioni`: `node test-java13.cjs --mat`. Skripti lexon versionin para nga Git dhe versionin pas nga skedari lokal.

## Ndryshimi

- `aplikacioni/src/app/page.tsx`: `Promise.allSettled` nis listën dhe degën e profilit/preferimeve paralelisht. Një gabim në preferime vazhdon të lejojë shfaqjen e listës me njoftim gabimi. Preferimet lexohen vetëm pas identifikimit të profilit të sesionit.
- `aplikacioni/src/lib/udhetimet.ts`: filtri opsional i nisjes zbatohet në SQL me parametër dhe përputhje të plotë pa dallim shkronjash të mëdha/të vogla. Lista pa filtër dhe leximi i detajeve ruhen.
- `aplikacioni/src/components/ListaPreferimeve.tsx` dhe `globals.css`: butoni i preferimeve zë gjerësinë e kartës; statusi ka hapësirë të rezervuar gjatë pritjes dhe gabimit.

## Rasti 1 · Lista mbërrin më shpejt

Filtri i shtuar është `/?nisja=Gjilan`, me pastrim të hapësirave dhe gjatësi maksimale 80 karaktere. Testi verifikon kalimin si parametër SQL, nisjen paralele, ruajtjen e udhëtimit fiktiv `103` në rezultatin e komponentit dhe kërkimin e detajeve sipas ID-së.

Mbetet prova reale: hapja e filtrit Gjilan në telefon, hapja e detajeve të udhëtimit të kthyer dhe tri matje të kërkesës në Network para/pas, në kushte të njëjta. Versioni para nuk kishte formular filtri, ndaj simulimi krahason listën pa filtër në të dy variantet.

## Rasti 2 · Pamja mbetet e qëndrueshme

Rezervova hapësirë për statusin e ruajtjes dhe gjerësi të qëndrueshme për butonin e preferimeve. Projekti nuk kishte figurë itinerari në detaje; nuk shtova një figurë artificiale për të krijuar një problem matjeje.

Mbeten të paprovuara vizualisht gjerësia mobile, pozicioni i butonit gjatë pritjes dhe tri auditime Lighthouse për CLS para/pas. Nuk pretendoj rezultat CLS nga kontrolli i CSS-së.

## Rasti 3 · Optimizimi ruan saktësinë

Kaluan testet ekzistuese të Route Handler-it për validimin e ID-së, mungesën e sesionit, identitetin nga sesioni, refuzimin e paautorizuar dhe përgjigjet e kapacitetit. Kaluan edhe testet e reja për listën dhe filtrin. Testet përdorin përgjigje të simuluara; nuk provojnë një rezervim real në databazë.

Mbetet për t'u ekzekutuar pas këtij ndryshimi: kërkesë fiktive me një vend, pranim nga shoferi, rilexim me zero vende, përsëritje pa ulje shtesë dhe rilexim nga një llogari tjetër. Provat historike të Javës 12 nuk numërohen si prova të reja të Javës 13.

## Verifikimi teknik

- `node --test test-java12.cjs test-java13.cjs`: 6 teste kaluan.
- `npm run lint`: kaloi.
- `npm run build`: kaloi, përfshirë kontrollin TypeScript. Ekzekutimi fillestar hasi `EPERM` në `.next`; ekzekutimi jashtë sandbox-it përfundoi me sukses.
- Prova HTTP nga ky mjedis drejt portës lokale 3013 dështoi me `ETIMEDOUT`; për këtë arsye nuk u raportuan matje HTTP si të kryera.

## Dorëzimi

Ky version dërgohet në repository me commit/push. Raporti mbetet në përgatitje derisa të plotësohen matjet mobile dhe prova e rezervimit; nuk është hapur Issue i ri. Përdora Codex për ndryshimet, testet dhe simulimin.
