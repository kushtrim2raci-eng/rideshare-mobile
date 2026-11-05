# RideShare — Java 8

## Çfarë ndërtova

Me ndihmën e AI shtova zgjedhjen lokale të vendtakimit te detajet e udhëtimit në RideShare. Fusha e shkrimit dhe vendtakimi i konfirmuar kanë gjendje të ndara me useState. Konfirmimi pastron tekstin me trim(); teksti bosh ose vetëm me hapësira shfaq gabim dhe nuk e fshin zgjedhjen e mëparshme.

Butoni “Përdor vendndodhjen time” thërret navigator.geolocation.getCurrentPosition vetëm pas klikimit, me timeout 10000 ms. Komponenti shfaq pritjen, suksesin dhe saktësinë në metra. Refuzimi (kodi 1), pozicioni i padisponueshëm (kodi 2), koha e mbaruar (kodi 3) dhe mungesa e API-së kanë mesazhe përkatëse. Pas rezultatit mund të provohet sërish dhe alternativa manuale mbetet aktive. Komponenti nuk ruan koordinata dhe nuk i dërgon serverit.

I njëjti komponent përdoret te detajet reale dhe te /java-08-test. Faqja e provës përdor të dhëna fiktive lokale të udhëtimit 2: Arta, Dritoni, Ferizaj → Kolegji AAB, ora 08:15. Nuk kërkon login, Neon ose shërbime të jashtme. Në këtë rrugë nuk aktivizohet parapërgatitja e listës offline, që faqja të mos thërrasë API-në e udhëtimeve.

## Provat që bëra

Provat e vendndodhjes të dokumentuara më poshtë u kryen më 05.11.2026 automatikisht nga AI në Microsoft Edge lokal përmes Playwright. Vendndodhja dhe gabimet u simuluan; këto nuk janë matje GPS reale ose raporti i botit të GitHub-it. Më pas i provova vetë ndryshimin e vendtakimit pa konfirmim dhe konfirmimin vetëm me hapësira: të dyja dolën siç pritej, siç përshkruaj te “Prova me një hyrje të re”. Këto prova personale i bëra vetë, pa koleg; demonstrimi me kolegun mbetet për t'u kryer.

### Prova 1: Leja nuk kërkohet sapo hapet faqja.

Hapat: Testi hapi /java-08-test dhe numëroi thirrjet e API-së së vendndodhjes. Pastaj klikoi butonin me përgjigje suksesi të simuluar dhe saktësi 37 m.

Pritshmëria: Në hapje nuk kërkohet vendndodhja. Klikimi nis pritjen, suksesi shfaq saktësinë dhe e bën butonin sërish të përdorshëm.

Vëzhgimi: Në hapje u regjistruan 0 thirrje dhe gjendja idle. Pas klikimit u shfaq loading, butoni u çaktivizua përkohësisht, pastaj u shfaq success dhe “Saktësia rreth 37 m”; butoni u riaktivizua. Faqja e provës nuk dërgoi kërkesa te /api/ ose shërbime të jashtme. Kjo provon thirrjen e kontrolluar nga klikimi me API të simuluar; dialogu real i lejes nuk është provuar nga studenti.

Dëshmia: deshmi/java-08/suksesi.png dhe deshmi/java-08/rezultatet.json.

### Prova 2: Refuzimi i lejes nuk e bllokon përdoruesin.

Hapat: Testi simuloi refuzimin me kodin 1 pas klikimit. Shkroi “Parkingu” dhe konfirmoi. Më pas simuloi timeout me kodin 3, shkroi “Biblioteka” dhe konfirmoi. Provoi edhe kodin 2 dhe mungesën e navigator.geolocation.

Pritshmëria: Çdo degë përfundon pritjen, shfaq mesazhin e duhur dhe lejon konfirmim manual. Pas gabimit mund të provohet sërish.

Vëzhgimi: Refuzimi dha gjendjen denied dhe lejoi konfirmimin e “Parkingu”. Timeout-i dha timeout dhe lejoi konfirmimin e “Biblioteka”. Kodi 2 shfaqi pozicion të padisponueshëm; mungesa e API-së shfaqi mungesën e mbështetjes. Konfirmimi manual punoi edhe pa API. Riprovimi me sukses pas gabimit kaloi. Saktësia e leximit të mëparshëm u pastrua në kërkesën e re dhe pas gabimit. Timeout-i ishte simulim i funksionit të gabimit, jo pritje reale 10-sekondëshe.

Dëshmitë: deshmi/java-08/denied.png, deshmi/java-08/timeout.png dhe deshmi/java-08/rezultatet.json.

### Prova 3: Dëshmitë në GitHub nuk tregojnë adresën time reale.

Hapat: U shqyrtuan skedarët e rinj dhe ndryshimet e Javës 8, pamjet dhe përmbledhja e testeve. Faqja e provës përdori udhëtim fiktiv; API-ja e simuluar ktheu saktësi 37 m. U kontrollua lista e skedarëve për dorëzim dhe përjashtimet .gitignore.

Pritshmëria: Ndryshimet dhe dëshmitë e kësaj jave nuk duhet të përmbajnë koordinata reale, adresë personale ose sekrete. .env, node_modules dhe .next nuk duhet të ngarkohen.

Vëzhgimi: Komponenti merr vetëm saktësinë nga përgjigjja dhe nuk shfaq, ruan ose dërgon latitude/longitude. Pamjet e faqes së provës tregojnë emra dhe vendtakime fiktive. Në listën e ndryshimeve të përgatitura nuk ka .env, node_modules ose .next; .gitignore i përjashton. Kontrolli i privatësisë u kufizua te ndryshimet dhe dëshmitë e Javës 8, jo te i gjithë historiku i repository-t. Publikimi në GitHub ende nuk është kryer.

## Ku gjendet puna

Repository: https://github.com/kushtrim2raci-eng/rideshare-mobile

- aplikacioni/src/components/Vendtakimi.tsx: fusha, konfirmimi, vendndodhja dhe trajtimi i gabimeve.
- aplikacioni/src/components/Vendtakimi.module.css: pamja e formularit në telefon dhe kompjuter.
- aplikacioni/src/app/udhetimi/[id]/page.tsx: përdor komponentin te detajet; key sipas ID-së shmang bartjen e zgjedhjes në udhëtim tjetër.
- aplikacioni/src/app/java-08-test/page.tsx: i njëjti komponent me të dhëna fiktive lokale.
- aplikacioni/src/components/Pwa.tsx: nuk nis parapërgatitjen offline në faqen e provës.
- mobile-week08.json: aktivizon kontrollin për /java-08-test.
- aplikacioni/package.json dhe aplikacioni/package-lock.json: ruhen bashkë në strukturën ekzistuese.
- deshmi/java-08/: pamje dhe rezultatet e verifikimit lokal.

Demonstrimi lokal: http://127.0.0.1:3008/java-08-test gjatë sesionit të punës. Me npm run dev hapet zakonisht http://localhost:3000/java-08-test. Nuk është publikuar një demonstrim i ri në Vercel.

Rezultatet lokale: kaluan tetë sjelljet e udhëzimit, kodi 2, riprovimi, rifreskimi dhe pamja në 320/390/1280 px. Komponenti u provua edhe te /udhetimi/2 me konfirmim manual. Kaluan npm run lint, TypeScript --noEmit dhe npm run build. Këto rezultate lokale nuk po paraqiten si 6/6 ose 8/8 nga boti i GitHub-it; ato raporte priten pas dorëzimit.

## Çfarë mbetet për përmirësim

Vendtakimi ruhet vetëm në gjendjen e komponentit dhe humbet pas rifreskimit. Konfirmimi nuk dërgohet te Dritoni, nuk shkruhet në Neon dhe nuk rezervon vend. Hapi i ardhshëm mund të jetë dërgimi i autorizuar te serveri dhe leximi nga shoferi. GPS-i real dhe vendimi real i lejes duhet të provohen personalisht në pajisje. Provat personale të ndryshimit pa konfirmim dhe të hapësirave përfunduan me sukses. Mbeten demonstrimi me kolegun dhe pastaj Commit, Push, Issue i Javës 8 dhe leximi i të dy raporteve të botit.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për shpjegimin e materialeve të profesorit dhe kërkova që ta ndërtonte ushtrimin. AI shkroi komponentin dhe stilet, e lidhi te detajet, përgatiti faqen e provës dhe konfigurimin, kreu kontrollet lokale dhe përgatiti këtë raport. Provat automatike të shfletuesit u ekzekutuan nga AI me API të simuluar. Unë i provova vetë ndryshimin nga “Biblioteka” në “Parkingu” pa konfirmim dhe konfirmimin vetëm me hapësira; konfirmova se të dyja dolën siç pritej. Nuk i kam kryer me koleg. Duhet ta shpjegoj dallimin mes tekstit dhe zgjedhjes së konfirmuar, funksionin konfirmoVendtakimin dhe degët e kurDeshtonLeximi, si dhe ta ndryshoj kodin në klasë sipas kërkesës.

## Prova me një hyrje të re

- Hyrja që provova: konfirmova “Biblioteka”, pastaj shkrova “Parkingu” pa konfirmuar. Provova edhe konfirmimin vetëm me hapësira. I bëra vetë, pa koleg.
- Parashikimi im para klikimit: nuk është regjistruar ende një parashikim personal nga studenti. Pritshmëria e testit automatik ishte që zgjedhja të mbetej “Biblioteka” në të dy rastet dhe hapësirat të jepnin gabim.
- Çfarë pashë realisht: pas shkrimit të “Parkingu” pa konfirmim mbeti “Biblioteka”. Kur konfirmova vetëm hapësira, u shfaq gabim. Të dyja rezultatet i konfirmova pas testimit personal. Veçmas, testi automatik i AI verifikoi edhe ruajtjen e zgjedhjes së mëparshme pas gabimit.
- Skedari dhe funksioni që e shpjegojnë: aplikacioni/src/components/Vendtakimi.tsx, funksioni konfirmoVendtakimin. onChange përditëson vetëm teksti; konfirmimi përditëson vendtakimi vetëm kur trim() jep tekst jo bosh.
- Çfarë kuptova ose korrigjova: prova personale përputhet me sjelljen e kërkuar: shkrimi i një vendi tjetër nuk e ndryshon konfirmimin dhe vetëm hapësirat nuk pranohen. Nuk raportova ndonjë gabim në këto dy prova. Shpjegimi në klasë dhe demonstrimi me kolegun mbeten për t'u kryer.

Këtë pjesë duhet ta shpjegoj në klasë. Kontrolli automatik nuk verifikon vërtetësinë e provës.
