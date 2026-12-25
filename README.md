# Moet ik betalen?

Een toegankelijke parkeerhulp voor mensen met een gehandicaptenparkeerkaart. Je tikt aan wat je op straat ziet, of maakt een foto van het bord. Daarna zie je in grote letters of je moet betalen, hoe lang je mag staan en wat je achter de voorruit legt.

**Dit is een prototype.** Het kent alleen Harderwijk en kan zich vergissen. Het bord en de regels van de gemeente gaan altijd voor.

## Bekijken op je computer

Je hebt alleen [Node.js](https://nodejs.org) nodig. Er is geen installatie of bouwstap.

```
node serve.js
```

Open daarna http://localhost:4173.

## Privacy

De app leest je foto op je eigen apparaat en stuurt de foto nergens naartoe. Het lettertype wordt wel geladen bij Google Fonts.

## Mappen

| Map of bestand | Inhoud |
| --- | --- |
| `docs/` | De app. Dit is wat GitHub Pages online zet. |
| `docs/index.html` | Scherm en vragen |
| `docs/regels/` | Parkeerregels, elk met bron en controledatum |
| `docs/reader.js` | Herkent borden aan vorm en tekst |
| `docs/lib/` | Software van anderen voor het lezen van tekst |
| `test/` | Controle van de regels en proef met nagemaakte borden |

## Software van anderen

- [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0 en tesseract.js-core 7.0.0, Apache 2.0. Zie `docs/lib/LICENSE-tesseract.txt`.
- `@tesseract.js-data/nld` 1.0.0, Nederlandse taaldata, MIT volgens het pakket.
