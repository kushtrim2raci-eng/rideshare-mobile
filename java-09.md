# RideShare - Java 9

## Çfarë ndërtova

Shtova preferimet në listën e udhëtimeve për përdoruesin e kyçur. Pas klikimit, ylli mbushet, numri rritet dhe butoni shfaq “Po ruhet…”. Nëse serveri konfirmon, butoni shfaq “I ruajtur”. Nëse kërkesa dështon, ylli dhe numri rikthehen dhe butoni ofron “Provo përsëri”. Preferimi lidhet me përdoruesin nga sesioni në server.

## Provat që bëra

### Prova 1: Ruajtja e suksesshme mbetet pas rifreskimit.

- Hapat: Pas migrimit në Neon, hyr me GitHub, ruaj një udhëtim fiktiv, prit konfirmimin dhe rifresko faqen.
- Pritja: Ylli mbetet i mbushur, numri mbetet i njëjtë dhe në tabelën `preferimet` gjendet rreshti për atë çift.
- Rezultati: Në pritje të provës me GitHub dhe Neon.

### Prova 2: Gabimi i serverit nuk lë një sukses të rremë në ekran.

- Hapat: Lokalisht, vendos përkohësisht `return false` pas kontrollit të sesionit dhe para INSERT-it. Provo një udhëtim të paruajtur. Largo kthimin e përkohshëm dhe kliko “Provo përsëri”.
- Pritja: Pas refuzimit, ylli zbrazet dhe numri rikthehet. Pas riprovimit të suksesshëm shfaqet “I ruajtur”.
- Rezultati: Në pritje të provës në aplikacion.

### Prova 3: Klikimet e përsëritura nuk krijojnë kopje.

- Hapat: Kliko shpejt disa herë mbi një udhëtim të paruajtur. Për të provuar edhe mbrojtjen në databazë, përsërit të njëjtën ruajtje nga dy skeda të hapura para klikimit. Rifresko dhe kontrollo numrin e rreshtave për atë çift në Neon.
- Pritja: Në secilën skedë butoni çaktivizohet gjatë pritjes. Në Neon mbetet një rresht për çiftin përdorues–udhëtim.
- Rezultati: Në pritje të provës në aplikacion dhe në Neon.

## Ku gjendet puna

- `aplikacioni/schema-java09.sql` krijon tabelën me çelës primar të përbërë.
- `aplikacioni/src/app/actions.ts` verifikon sesionin dhe ruan preferimin.
- `aplikacioni/src/lib/preferimet.ts` lexon preferimet e përdoruesit.
- `aplikacioni/src/app/page.tsx` dhe `aplikacioni/src/components/ListaPreferimeve.tsx` shfaqin listën dhe gjendjen e preferimeve.
- `aplikacioni/src/components/KartaUdhetimi.tsx` pranon butonin si pjesë të kartës.

## Çfarë mbetet për përmirësim

Java 9 mbulon vetëm shtimin e preferimit. Heqja e preferimit mund të shtohet më vonë.

## Ndihma nga AI (Artificial Intelligence - inteligjencë artificiale)

Përdora Codex për implementimin dhe përgatitjen e hapave të provave. Rezultatet e provave me GitHub dhe Neon duhen plotësuar nga ekzekutimi në aplikacion.
