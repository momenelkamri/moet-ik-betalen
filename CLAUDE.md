# Moet ik betalen?

Toegankelijke parkeerhulp voor houders van een gehandicaptenparkeerkaart (GPK) in Nederland. Doel: ter plekke in een paar seconden weten of je moet betalen, hoe lang je mag staan en wat je achter de voorruit legt.

## Vaste regels

- **Kosten:** maximaal € 50 per jaar in totaal. Geen betaalde AI of betaalde dienst toevoegen zonder akkoord van de eigenaar.
- **Privacy:** foto's blijven op het apparaat. Geen tracking van personen, geen cookies, geen accounts. Alleen anoniem tellen met GoatCounter (akkoord van de eigenaar, 26 december 2026): bezoeken en vaste foutnamen via `tel()`. Stuur nooit een plaats, gemeente, locatie, keuze of foto mee.
- **Regels hebben een bron:** elke parkeerregel krijgt een officiële bron (gemeente, Rijksoverheid, wet) en een controledatum. Verzin nooit een regel. Is iets onzeker, laat de app dat dan zeggen.
- **Liever "weet ik niet" dan fout:** na een foto vraagt de app altijd "Klopt dat?" voordat het antwoord komt.
- **Taal:** korte, eenvoudige Nederlandse zinnen.
- **Foto's:** alleen eigen foto's in git, zonder kentekens of herkenbare mensen. Andere foto's horen in `test/prive/` (staat in `.gitignore`).

## Toegankelijkheid

Richt je op WCAG 2.2 AA. Knoppen minstens 44 px hoog, alles werkt met toetsenbord en schermlezer, nooit alleen kleur gebruiken, "Grotere tekst" en 375 px breed moeten goed blijven.

## Techniek

- Gewone HTML, CSS en JavaScript. Geen framework en geen bouwstap.
- `docs/` gaat online via GitHub Pages. Het adres is https://moetikbetalen.nl/ (ingesteld met `docs/CNAME`, dat GitHub zelf maakt: niet weghalen). Gebruik relatieve paden, dan werkt de site ook in een submap.
- `docs/regels/`: parkeerregels als data. `landelijk.json` geldt overal, `<gemeente>.json` gaat daarvoor. `index.json` koppelt de CBS-code aan het bestand. Gaat een regel pas later in, schrijf dan `{"bestand": "...", "vanaf": "jjjj-mm-dd"}`: tot die dag toont de app de landelijke regels. Elke regel verwijst naar een bron, elke bron heeft een controledatum. Na een half jaar (`OUD_NA` in `index.html`) toont de app een waarschuwing. Pas de datum alleen aan als je de bron echt opnieuw hebt gelezen. Geldt een bron tot een bepaalde dag, zet die dag er dan bij: `"tot": "jjjj-mm-dd"`. Verplicht als er een jaar vanaf 2027 in de titel staat. Na die dag toont de app "Dat weten we nog niet" bij elke regel die naar deze bron verwijst. Is er een nieuwe versie, vervang de oude bron dan en laat hem niet naast de nieuwe staan. Alleen `start` en `none` in `landelijk.json` mogen `advies` zijn, zonder bron. De kop van `start`, `gpk` en `paid` begint met "Ja" of "Nee" (moet ik betalen?), zoals "Nee, eerste 3 uur gratis". Bij de andere regels mag een kop nooit met "Ja" beginnen: dat leest als "ja, betalen". Weet de app het niet, dan mogen alleen de vaste koppen uit `test/regels.test.mjs`.
- `docs/regels/noodknop.txt`: de noodknop. Zet de naam van een gemeente op een eigen regel en de app zegt daar "Dat weten we nog niet", tot de naam weer weg is. Doe dat meteen bij een melding die kan kloppen, en kijk de bron daarna na. Het werkt ongeveer een kwartier nadat het op `main` staat, zonder ander script. Voer daarna wel `node hulp/maak-paginas.mjs` uit voor de zoekmachines.
- `docs/nakijken.js`: haalt antwoorden weg door de noodknop of door `tot`. Gebruikt door de app, de gewone pagina's en `hulp/maak-paginas.mjs`.
- `docs/verwachten.html`: "Wat kun je van deze app verwachten?". Pas die aan als de app iets anders gaat doen dan daar staat. Schrijf er niet dat we nergens voor aansprakelijk zijn: dat klopt juridisch niet.
- `docs/plaats.js`: zoekt de gemeente bij een locatie of naam, helemaal op het apparaat. Locatie nooit versturen of bewaren.
- `docs/kaart/`: gemeentegrenzen en plaatsnamen. Niet met de hand aanpassen, maar elk jaar opnieuw maken met `node hulp/maak-kaart.mjs <jaar>`.
- `docs/index.html`: scherm en keuzes (`O`). Is de plaats bekend maar nog niets gekozen, dan zet `orden()` de keuzes boven het antwoord. Na elke keuze zet `go()` de focus op het antwoord of de volgende vraag. `ververs()` kijkt of er nieuwe regels of een nieuwe app zijn als je terugkomt in de app, hooguit eens per 10 minuten: regels ververst hij in beeld, een nieuwe app laadt opnieuw met behoud van plaats en keuze. Komt er een los scriptbestand bij, zet het dan in `DELEN`. `MELDADRES` is het e-mailadres achter de knop "Klopt dit niet?" en `TELCODE` de code van het GoatCounter-account. Leeg betekent uit.
- `docs/privacy.html`: privacyverklaring. Pas die aan als er iets verandert aan wat de app bewaart of verstuurt. Zet er nooit de naam of het adres van de eigenaar in.
- `docs/bronnen.html`: makers en licenties van kaart, software en letter. De naamsvermelding is verplicht (CC BY 4.0), dus haal de pagina en de link onderaan de app niet weg. Pas de pagina aan als er gegevens of software van anderen bij komen of weggaan.
- `docs/gemeente/`, `docs/landelijke-regels/`, `docs/sitemap.xml` en `docs/robots.txt`: gewone pagina's voor zoekmachines en AI-assistenten. Niet met de hand aanpassen (behalve `gemeente/stijl.css`), maar maken met `node hulp/maak-paginas.mjs`. Doe dat na elke wijziging in `docs/regels/` of aan de keuzes in `docs/index.html`, en ook op elke dag dat een `vanaf` ingaat of een `tot` voorbij is: een gemeente krijgt pas een pagina als haar regels gelden. `BASIS` in dat script is het adres van de site, ook voor `docs/index.html`.
- `docs/reader.js`: `shape` (rond bord), `panel` (blauw P-bord, met rolstoel of handjes), `words` (tekst lezen), `meaning` (tekst naar regel).
- `docs/manifest.json`: maakt de app installeerbaar. Chrome op Android heeft de naam, `start_url`, `display` en de iconen van 192 en 512 px nodig.
- `docs/beeld/`: icoon en voorbeeld bij delen. Niet met de hand aanpassen, maar maken met `node hulp/maak-beeld.cjs` (heeft Playwright nodig).
- `docs/lib/`: Tesseract.js 7.0.0. Niet met de hand aanpassen.

## Testen

Na elke wijziging aan regels: `node hulp/maak-paginas.mjs` en dan `node --test test/regels.test.mjs test/nakijken.test.mjs test/paginas.test.mjs`. Na wijzigingen aan locatie of zoeken: `node --test test/plaats.test.mjs`.

Start `node serve.js`, open http://localhost:4173 en voer uit in de browserconsole:

- `(await import('/test/test.js')).shapes()` na elke wijziging aan vormherkenning
- `(await import('/test/test.js')).run()` ook na wijzigingen aan tekst lezen
- `(await import('/test/test.js')).keuze()` na wijzigingen aan `kies()`

Elke regel is `[bord, variant, goed, uitkomst]`. Bekende missers zijn kleine of wazige foto's. Een "niet herkend" is acceptabel, een verkeerde regel tonen niet.

## Nog te doen

1. Amsterdam: amsterdam.nl zelf nalezen (blokkeert automatisch lezen). De regels komen nu alleen uit de verordening. Garages en terreinen met slagboom ontbreken daardoor.
2. Testen op echte telefoons en met eigen straatfoto's.
3. Meer gemeenten toevoegen in `docs/regels/`. Let op: op lokaleregelgeving.overheid.nl altijd kijken welke versie nu geldt.
   Zwolle: de website blokkeert automatisch lezen, dus zelf nalezen. Amstelveen stapt over op een digitale kaart: ingangsdatum nog uitzoeken.
4. Offline laten werken (installeren kan al). Let op: toon nooit ongemerkt oude regels.
5. Werkt moetikbetalen.nl? Meld dan `sitemap.xml` aan bij Google Search Console en Bing.
