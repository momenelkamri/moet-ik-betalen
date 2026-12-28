# Moet ik betalen?

Een toegankelijke parkeerhulp voor mensen met een gehandicaptenparkeerkaart. Je tikt aan wat je op straat ziet, of maakt een foto van het bord. Je kunt ook een foto uit je galerij kiezen. Daarna zie je in grote letters of je moet betalen, hoe lang je mag staan en wat je achter de voorruit legt.

De app kent de eigen regels van de gemeenten in `docs/regels/`. Voor andere gemeenten toont de app alleen landelijke regels. De app kan zich vergissen. Het bord en de regels van de gemeente gaan altijd voor.

## Bekijken op je computer

Je hebt alleen [Node.js](https://nodejs.org) nodig. Er is geen installatie of bouwstap.

```
node serve.js
```

Open daarna http://localhost:4173.

## Privacy

De app leest je foto op je eigen apparaat en stuurt de foto nergens naartoe. Ook je locatie wordt alleen op je apparaat gebruikt: de gemeentegrenzen zitten in de app. De app onthoudt alleen welke plaats of gemeente je als laatste koos of zag. Ook het lettertype zit in de app.

De app telt bezoeken en fouten met [GoatCounter](https://www.goatcounter.com), zonder cookies. Er gaan alleen vaste woorden mee, zoals `fout-foto-lezen`, en nooit een plaats, locatie of foto. Staat in de browser "Global Privacy Control" aan, dan telt de app niet.

## Mappen

| Map of bestand | Inhoud |
| --- | --- |
| `docs/` | De app. Dit is wat GitHub Pages online zet. |
| `docs/index.html` | Scherm en vragen |
| `docs/regels/` | Parkeerregels, elk met bron en controledatum |
| `docs/gemeente/`, `docs/landelijke-regels/` | Gewone pagina's met de regels, voor zoekmachines. Maken met `node hulp/maak-paginas.mjs` |
| `docs/plaats.js` | Zoekt je gemeente op locatie of naam |
| `docs/kaart/` | Gemeentegrenzen en plaatsnamen |
| `hulp/` | Scripts die de kaart, het beeld en de pagina's per gemeente maken |
| `docs/reader.js` | Herkent borden aan vorm en tekst |
| `docs/manifest.json` | Maakt de app installeerbaar op je telefoon |
| `docs/lettertype/` | Lettertype Overpass |
| `docs/beeld/` | Icoon en voorbeeld bij delen. Maken met `node hulp/maak-beeld.cjs` |
| `docs/lib/` | Software van anderen voor het lezen van tekst |
| `test/` | Controle van de regels en proef met nagemaakte borden |

## Software en gegevens van anderen

Bezoekers zien dit op `docs/bronnen.html`.

- Gemeentegrenzen: CBS en Kadaster, via [PDOK](https://www.pdok.nl), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.nl), vereenvoudigd en afgerond. Plaatsnamen: Kadaster (BAG), via PDOK.
- [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0 en tesseract.js-core 7.0.0, Apache 2.0. Zie `docs/lib/LICENSE-tesseract.txt`.
- Lettertype [Overpass](https://github.com/RedHatOfficial/Overpass), SIL Open Font License 1.1, uit `@fontsource-variable/overpass` 6.0.0. Zie `docs/lettertype/LICENSE-overpass.txt`.
- `@tesseract.js-data/nld` 1.0.0, Nederlandse taaldata, MIT volgens het pakket.

## Auteursrecht

© 2026 Moet ik betalen, alle rechten voorbehouden.

Dit geldt niet voor de software en gegevens van anderen hierboven. Daarvoor gelden hun eigen licenties. De parkeerregels zelf komen uit openbare bronnen.
