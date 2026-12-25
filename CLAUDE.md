# Moet ik betalen?

Toegankelijke parkeerhulp voor houders van een gehandicaptenparkeerkaart (GPK) in Nederland. Doel: ter plekke in een paar seconden weten of je moet betalen, hoe lang je mag staan en wat je achter de voorruit legt.

## Vaste regels

- **Kosten:** maximaal € 50 per jaar in totaal. Geen betaalde AI of betaalde dienst toevoegen zonder akkoord van de eigenaar.
- **Privacy:** foto's blijven op het apparaat. Geen tracking, geen accounts.
- **Regels hebben een bron:** elke parkeerregel krijgt een officiële bron (gemeente, Rijksoverheid, wet) en een controledatum. Verzin nooit een regel. Is iets onzeker, laat de app dat dan zeggen.
- **Liever "weet ik niet" dan fout:** na een foto vraagt de app altijd "Klopt dat?" voordat het antwoord komt.
- **Taal:** korte, eenvoudige Nederlandse zinnen.
- **Foto's:** alleen eigen foto's in git, zonder kentekens of herkenbare mensen. Andere foto's horen in `test/prive/` (staat in `.gitignore`).

## Toegankelijkheid

Richt je op WCAG 2.2 AA. Knoppen minstens 44 px hoog, alles werkt met toetsenbord en schermlezer, nooit alleen kleur gebruiken, "Grotere tekst" en 375 px breed moeten goed blijven.

## Techniek

- Gewone HTML, CSS en JavaScript. Geen framework en geen bouwstap.
- `docs/` gaat online via GitHub Pages. Gebruik relatieve paden: de site staat in een submap.
- `docs/regels/`: parkeerregels als data. `landelijk.json` geldt overal, `<gemeente>.json` gaat daarvoor. Elke regel verwijst naar een bron, elke bron heeft een controledatum. Een regel zonder bron krijgt `bronOntbreekt`.
- `docs/index.html`: scherm en keuzes (`O`). Laadt nu altijd Harderwijk.
- `docs/reader.js`: `shape` (rond bord), `panel` (blauw P-bord), `words` (tekst lezen), `meaning` (tekst naar regel).
- `docs/lib/`: Tesseract.js 7.0.0. Niet met de hand aanpassen.

## Testen

Na elke wijziging aan regels: `node --test test/regels.test.mjs`.

Start `node serve.js`, open http://localhost:4173 en voer uit in de browserconsole:

- `(await import('/test/test.js')).shapes()` na elke wijziging aan vormherkenning
- `(await import('/test/test.js')).run()` ook na wijzigingen aan tekst lezen

Elke regel is `[bord, variant, goed, uitkomst]`. Bekende missers zijn kleine of wazige foto's. Een "niet herkend" is acceptabel, een verkeerde regel tonen niet.

## Nog te doen

1. Regel bij "Verboden stil te staan" (E2) controleren in een officiële bron. Die ontbreekt nu.
2. Testen op echte telefoons en met eigen straatfoto's.
3. Meer gemeenten toevoegen in `docs/regels/`, met een keuze op het scherm.
   Waarschuwen als een controledatum te oud is.
4. Installeerbaar maken (PWA) en offline laten werken.
5. Lettertype zelf meeleveren in plaats van via Google Fonts.
6. Locatie gebruiken om de gemeente te kiezen.
