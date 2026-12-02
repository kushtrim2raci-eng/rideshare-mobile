# RideShare · Java 11 · Njoftimet dhe angazhimi

## Çfarë shtova ndaj javës 10

Kur shoferi pranon një kërkesë, udhëtarit i ruhet një njoftim personal. Lista shfaq historinë dhe numrin e palexuar. Hapja e njoftimit tregon kërkesën e lidhur dhe e shënon njoftimin si të lexuar pasi serveri konfirmon veprimin. Ripërdora funksionin `prano_kerkesen` të javës 10 dhe intervalin prej pesë sekondash për lexim.

## Përgatitja

Migrimi u zbatua në Neon. Për provat SQL përdora udhëtimet fiktive `java11-a` dhe `java11-b`, secili me dy vende, dhe profile fiktive për shoferin, udhëtarin dhe një përdorues tjetër. Të dhënat e provës u tërhoqën me `ROLLBACK`. Prova në aplikacion me dy sesione të ndara mbetet për t'u kryer.

### Prova 1 · Përgjigjja bëhet njoftim

Në Neon thirra dy herë `prano_kerkesen` për kërkesën e `java11-a`. Të dyja thirrjet kthyen `pranuar`. Kontrolli gjeti një njoftim të palexuar vetëm për udhëtarin e kërkesës dhe një vend të mbetur. Numri në ndërfaqe dhe sjellja pas rifreskimit mbeten për t'u verifikuar në shfletues.

### Prova 2 · Hapja dhe shënimi si i lexuar

Në Neon përdoruesi tjetër ndryshoi zero rreshta. Për marrësin e saktë, `read_at` u ruajt në të njëjtin rekord të lidhur me kërkesën. Numri i palexuar për atë kërkesë kaloi nga një në zero në databazë. Hapja e detajeve, kthimi te lista dhe rifreskimi mbeten për t'u verifikuar në aplikacion. Nuk e provova skenarin shtesë të dështimit të shënimit në shfletues.

### Prova 3 · Rilidhja pa njoftime të dyfishta

Pranova kërkesën e dytë për `java11-b`. Leximi në Neon ktheu dy rreshta gjithsej, nga një për secilën kërkesë. Prova offline/online dhe dy ciklet pasuese të polling-ut mbeten për t'u kryer në shfletues. Rezultati i pritshëm është një njoftim për kërkesën e dytë dhe një toast pas rilidhjes.

## Prova me një hyrje tjetër

Prova me kolegun mbetet për t'u kryer. Me një kërkesë të re fiktive, pres që vetëm udhëtari i saj të shohë njoftimin. Ky rregull zbatohet në `aplikacioni/src/app/api/njoftimet/route.ts`.

## Ku gjendet kodi dhe çfarë mbetet

- `aplikacioni/schema-java11.sql` krijon tabelën dhe trigger-in. Njoftimi krijohet në të njëjtin transaksion me pranimin.
- `aplikacioni/src/app/api/njoftimet/route.ts` lexon njoftimet me GET. PATCH verifikon marrësin, ruan kohën e leximit dhe kthen detajet e kërkesës.
- `aplikacioni/src/components/Njoftimet.tsx` shfaq listën, numrin, detajet dhe toast-in. Historia fillestare ngarkohet pa toast.
- TypeScript, ESLint dhe build-i i Next.js kaluan. Provat me dy sesione dhe dorëzimi i javës 11 mbeten të hapura. Kur aplikacioni është online, një njoftim zakonisht shfaqet në leximin e radhës, pas deri në rreth pesë sekonda plus kohën e përgjigjes.

## Zgjerime opsionale

U implementua pranimi i kërkesës dhe njoftimi brenda aplikacionit.

## Ndihma nga AI

Përdora Codex për kodin, migrimin dhe provat SQL, si dhe për kontrollet lokale të projektit.

## Pas dorëzimit të parë

Linku i Issue-t dhe rezultati i kontrollit automatik plotësohen pas dorëzimit.

