// Maakt docs/kaart/ opnieuw. Eén keer per jaar nodig, als gemeenten samengaan.
// Uitvoeren: node hulp/maak-kaart.mjs 2026
import { mkdirSync, writeFileSync } from 'node:fs';

const jaar = process.argv[2];
if (!/^20\d\d$/.test(jaar || '')) throw Error('Geef een jaar mee, bijvoorbeeld 2026');
const uit = new URL('../docs/kaart/', import.meta.url);
const haal = async url => {
  const r = await fetch(url);
  if (!r.ok) throw Error(`${r.status} bij ${url}`);
  return r.json();
};

const wfs = await haal(`https://service.pdok.nl/cbs/gebiedsindelingen/${jaar}/wfs/v1_0?request=GetFeature&service=WFS&version=2.0.0&typeName=gemeente_gegeneraliseerd&outputFormat=json&srsName=EPSG:4326`);
const gemeenten = wfs.features.map(f => ({
  code: f.properties.statcode,
  naam: f.properties.statnaam === "'s-Gravenhage" ? 'Den Haag' : f.properties.statnaam,
  // Lijst van vlakken, elk vlak een lijst van ringen, elke ring een lijst van [lengte, breedte].
  grens: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)
    .map(vlak => vlak.map(ring => ring.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]))),
})).sort((a, b) => a.naam.localeCompare(b.naam, 'nl'));

const pagina = start => haal(`https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=*:*&fq=type:woonplaats&fl=woonplaatsnaam,gemeentecode&sort=id%20asc&rows=100&start=${start}`);
const eerste = await pagina(0);
const totaal = eerste.response.numFound;
const docs = [...eerste.response.docs];
for (let start = 100; start < totaal; start += 500) { // vijf tegelijk, om de dienst niet te belasten
  const starts = [0, 100, 200, 300, 400].map(x => start + x).filter(x => x < totaal);
  for (const p of await Promise.all(starts.map(pagina))) docs.push(...p.response.docs);
}
if (docs.length !== totaal) throw Error(`${docs.length} van ${totaal} plaatsen opgehaald`);
const plaatsen = docs.map(p => [p.woonplaatsnaam, 'GM' + p.gemeentecode]);
const codes = new Set(gemeenten.map(g => g.code));
const onbekend = plaatsen.filter(p => !codes.has(p[1]));
if (onbekend.length) console.warn('Plaatsen zonder gemeente in dit jaar:', onbekend);
plaatsen.sort((a, b) => a[0].localeCompare(b[0], 'nl'));

mkdirSync(uit, { recursive: true });
writeFileSync(new URL('grenzen.json', uit), JSON.stringify({ jaar: +jaar, gemeenten }) + '\n');
writeFileSync(new URL('plaatsen.json', uit), JSON.stringify(plaatsen.filter(p => codes.has(p[1]))) + '\n');
console.log(gemeenten.length, 'gemeenten,', plaatsen.length - onbekend.length, 'plaatsen');
