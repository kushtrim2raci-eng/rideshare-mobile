# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova

Forcova pranimin ekzistues në `POST /api/udhetimet/[id]/gjendja`. Serveri validon ID-në numerike të kërkesës dhe merr identitetin nga sesioni. PostgreSQL kontrollon nëse identiteti i përket shoferit pronar, bllokon rreshtat e udhëtimit dhe kërkesës dhe ruan vendet dhe statusin në të njëjtin transaksion. Kontrolli në këtë rrugë zbatohet edhe kur veprimi nuk niset nga butoni i faqes.

## Përgatitja

Në Neon përdora udhëtimin fiktiv `java12-normal` me dy vende dhe dy udhëtimet e garës `java12-race-a` dhe `java12-race-b` me nga një vend. Dritoni ishte shoferi pronar, Arta dhe Lira udhëtaret dhe Bora shoferja tjetër. Për garën përdora dy sesione të pavarura të PostgreSQL. Testet e Route Handler-it përdorën sesione dhe përgjigje të simuluara për të kontrolluar kontratën HTTP.

## Provat që bëra

### Rasti 1 · Pranimi i vlefshëm

- Udhëtimi `java12-normal`, kërkesa `6`. Funksioni në Neon ktheu `pranuar`, statusi u ruajt dhe vendet kaluan nga 2 në 1.
- Rileximi në Neon, i filtruar për Artën, ktheu `pranuar` dhe 1 vend. Rileximi përmes sesionit të saj në ndërfaqe mbetet për t'u provuar.
- Thirrja e përsëritur për ID-në `6` ktheu `pranuar` dhe la 1 vend dhe një njoftim të vetëm në Neon.

### Rasti 2 · Serveri refuzon veprimin e palejuar

- Me kërkesën `6` ende në pritje, funksioni në Neon ktheu `ndaluar` si për udhëtaren, ashtu edhe për shoferen që nuk e zotëronte udhëtimin. Rileximi tregoi 2 vende dhe `ne_pritje`.
- Testi i Route Handler-it verifikoi `403` për `ndaluar`, `401` pa sesion dhe `400` për ID të munguar, jo numerike, jo pozitive, dhjetore ose jashtë intervalit të kolonës. Dy grupet e fundit kryen zero thirrje në databazë. Fushat shtesë të klientit nuk ndikuan në parametrat SQL.

### Rasti 3 · Vendi i fundit, vetëm një fitues

Hapa dy sesione Neon. Nisa pranimin e parë brenda një transaksioni dhe e mbajta të hapur për 8 sekonda. Në sesionin tjetër nisa pranimin e dytë para `COMMIT`. Në provën me rend të kundërt, procesi i dytë priti 7.681 sekonda dhe ktheu `plot`. Funksioni i thirrur nga Route Handler-i është i njëjti funksion që u provua në Neon.

| Udhëtimi | Rendi i nisjes | Gjendja e rilexuar nga Neon | Vendet |
| --- | --- | --- | --- |
| `java12-race-a` | `7`, pastaj `8` | `7` pranuar, `8` në pritje | 0 |
| `java12-race-b` | `10`, pastaj `9` | `10` pranuar, `9` në pritje | 0 |

Leximi nga Neon konfirmoi statusin e veçantë për secilën udhëtare. Prova e ndërfaqes me dy llogari të kyçura mbetet për t'u bërë.

## Ku gjendet puna

- `aplikacioni/src/app/api/udhetimet/[id]/gjendja/route.ts` lexon sesionin, validon ID-në dhe kthen kodin e përgjigjes.
- `aplikacioni/schema-java12.sql` verifikon pronësinë dhe rolin. Bllokimi i udhëtimit rendit pranimet për të njëjtin udhëtim. Çdo pranim i ri ul vendet vetëm kur ka kapacitet dhe përditëson kërkesën vetëm kur është në pritje. Dështimi i shkrimit të statusit anulon edhe uljen e vendit. Skema bazë ruan kufizimin `CHECK (vende >= 0)`.
- `aplikacioni/test-java12.cjs` ushtron Route Handler-in me `node --test test-java12.cjs` nga dosja `aplikacioni`. Kaluan 3 teste, ESLint, build-i dhe kontrolli TypeScript i Next.js.
- [Aplikacioni RideShare](https://rideshare-mobile-ruby.vercel.app/)

## Prova me kolegun

Rendi i kundërt u provua në Neon me kërkesat `10` dhe `9`, me një pranim dhe zero vende. Prova me kolegun dhe llogaritë e ndara në shfletues mbetet për t'u kryer.

## Kufizimi dhe përmirësimi

Testet HTTP përdorin Route Handler-in drejtpërdrejt me sesion dhe përgjigje databaze të simuluara. Provat e shkrimit dhe të mbivendosjes janë ekzekutuar në Neon. Hapi i mbetur është verifikimi i rrjedhës së plotë në shfletues me shoferin dhe dy udhëtarët.

## Ndihma nga AI

Përdora Codex për ndryshimet në server, migrimin, testet e Route Handler-it dhe për ekzekutimin e verifikimeve në Neon.

## Pas dorëzimit të parë

Përgjigjja e kontrolluesit ruhet te Issue i Javës 12.
