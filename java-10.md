# RideShare – Java 10

## Çfarë ndërtova

Shtova kërkesat për vende dhe sinkronizimin mes shoferit dhe udhëtarit. Java 9 ruante preferimet e përdoruesit. Në javën 10, udhëtari dërgon një kërkesë në Neon dhe shoferi pronar e pranon. Detajet e udhëtimit e rilexojnë gjendjen çdo pesë sekonda.

## Përgatitja e provës

Në Neon krijova dy udhëtime fiktive me nga dy vende. `java10-a` shërben për kërkesën dhe pranimin. `java10-b` shërben për ndërprerjen dhe rilidhjen. Shoferi pronar dhe udhëtari duhet të hyjnë me dy llogari të ndryshme GitHub, në një dritare normale dhe një private.

## Provat që bëra

### Prova 1 – Kërkesa mbërrin te shoferi

- Hapat e provës në ekran: hap `/udhetimi/java10-a` në të dy sesionet dhe kliko “Kërko një vend” si udhëtar.
- Pritja: shoferi dhe udhëtari shohin “Në pritje” me dy vende, pa rifreskim manual.
- Verifikimi real: në Neon krijova një kërkesë fiktive dhe verifikova se statusi ishte `ne_pritje` dhe vendet mbetën dy. Shfaqja te të dy sesionet mbetet për t’u verifikuar në aplikacion.

### Prova 2 – Pranimi përditëson të dy ekranet

- Hapat e provës në ekran: si pronar, prano kërkesën për `java10-a`. Prit që udhëtari të shohë “U pranua” dhe një vend të lirë.
- Verifikimi real në Neon: një udhëtar mori `ndaluar` kur tentoi pranimin. Pranimi nga pronari uli vendet nga dy në një. Përsëritja me të njëjtën ID e la numrin në një. Pas zënies së vendit të fundit, kërkesa tjetër mori `plot`, mbeti në pritje dhe vendet mbetën zero. Prova SQL u krye në një transaksion me `ROLLBACK`.
- Shfaqja e pranimit në të dy sesionet mbetet për t’u verifikuar në aplikacion.

### Prova 3 – Ndërprerja dhe rilidhja

- Dërgo kërkesë për `java10-b`. Te udhëtari zgjidh DevTools → Network → Offline. Në dritaren e shoferit prano kërkesën.
- Pritja: udhëtari mban “Në pritje” dhe dy vende me paralajmërimin “Po rilidhemi”. Kur rikthehet rrjeti, leximi i suksesshëm shfaq “U pranua” dhe një vend pa rifreskim manual.
- Rezultati: prova me dy sesione dhe ndërprerje rrjeti mbetet për t’u kryer në aplikacion.

## Ku gjendet puna

- `aplikacioni/schema-java10.sql` krijon tabelën dhe funksionin PostgreSQL që serializon pranimet e të njëjtit udhëtim.
- `aplikacioni/src/app/api/udhetimet/[id]/gjendja/route.ts` lexon gjendjen sipas sesionit dhe trajton kërkesën e pranimin.
- `aplikacioni/src/components/GjendjaUdhetimit.tsx` shfaq vendet dhe statusin, përsërit leximin dhe trajton rilidhjen.
- Kontrolli lokal i TypeScript, ESLint dhe ndërtimi Next.js kaluan. Migrimi u zbatua në Neon.
- Aplikacioni: https://rideshare-mobile-ruby.vercel.app

## Prova me kolegun

Mbetet për t’u kryer. Kolegu mund të zgjedhë udhëtimin e dytë dhe të parashikojë kur duhet të ndryshojë numri i vendeve. Rregulli kontrollohet nga funksioni `prano_kerkesen`.

## Çfarë mbetet për përmirësim

Polling-u ka vonesë deri te leximi i radhës. Nëse më vonë duhet njoftim më i shpejtë, mund të matet ngarkesa dhe të shqyrtohet SSE.

## Ndihma nga AI

Përdora Codex për implementimin, kontrollet e kodit dhe skenarin e provave SQL në Neon. Provat me dy llogari dhe me kolegun mbeten për t’u kryer.

## Pas dorëzimit të parë

Pas përgjigjes së kontrolluesit, këtu shënohen Issue-i, commit-i i kontrolluar dhe rezultati.
