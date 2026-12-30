// Controleert de regelbestanden. Uitvoeren: node --test test/regels.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const map = new URL('../docs/regels/', import.meta.url);
const lees = naam => JSON.parse(readFileSync(new URL(naam, map), 'utf8'));
const landelijk = lees('landelijk.json');
const gemeenten = readdirSync(map).filter(f => f.endsWith('.json') && !['landelijk.json', 'index.json'].includes(f));
const NODIG = ['start', 'gpk', 'paid', 'blue', 'permit', 'e1', 'e2', 'yellow', 'solid', 'none'];
const index = lees('index.json');
// Een kop over betalen begint met "Ja" of "Nee". Alleen als de app het niet weet, mag het een van deze koppen zijn.
const WEET_NIET = ['Betaal voor de zekerheid', 'Kijk goed op de automaat', 'Je mag hier staan'];
const HANGT_AF = ['Dat hangt af van je plek', 'Kies wat je ziet'];

function controleer(bestand, data) {
  for (const [id, bron] of Object.entries(data.bronnen)) {
    assert.ok(bron.titel, `${bestand}: bron ${id} heeft geen titel`);
    assert.match(bron.url, /^https:\/\//, `${bestand}: bron ${id} heeft geen https-link`);
    assert.match(bron.gecontroleerd, /^\d{4}-\d{2}-\d{2}$/, `${bestand}: bron ${id} heeft geen datum`);
    assert.ok(new Date(bron.gecontroleerd) <= new Date(), `${bestand}: datum van ${id} ligt in de toekomst`);
    // "tot" is de laatste dag waarop de bron geldt. Staat er een jaar vanaf 2027 in de titel, dan is die dag verplicht.
    if ('tot' in bron) assert.match(bron.tot, /^\d{4}-\d{2}-\d{2}$/, `${bestand}: "tot" van ${id} is geen datum`);
    else assert.doesNotMatch(bron.titel, /\b20(2[7-9]|[3-9]\d)\b/, `${bestand}: bron ${id} noemt een jaar maar heeft geen "tot"`);
  }
  for (const [id, regel] of Object.entries(data.regels)) {
    const plek = `${bestand}:${id}`;
    assert.ok(regel.kop && regel.uitleg && regel.doen.length, `${plek} is niet compleet`);
    for (const b of regel.bronnen) assert.ok(data.bronnen[b], `${plek} verwijst naar onbekende bron ${b}`);
    // "advies" is geen regel maar uitleg, zoals "kijk op het bord". Alleen start en none mogen dat zijn.
    const mag = id === 'start' ? HANGT_AF : ['gpk', 'paid', 'free', 'unsure'].includes(id) && WEET_NIET;
    if (mag) assert.ok(/^(Ja|Nee)\b/.test(regel.kop) || mag.includes(regel.kop), `${plek}: kop "${regel.kop}" begint niet met Ja of Nee`);
    // Overal staat "Moet ik betalen?" boven. "Ja" mag dus nooit "ja, je mag hier staan" betekenen.
    if (!['start', 'gpk', 'paid', 'free', 'unsure'].includes(id)) assert.doesNotMatch(regel.kop, /^Ja\b/, `${plek}: "Ja" betekent betalen, gebruik een kop zoals "Nee, gratis met je kaart"`);
    // De keuzes staan bij "start" boven dit antwoord en daarna eronder.
    if (id === 'start') assert.doesNotMatch(regel.uitleg, /hieronder/, `${plek}: schrijf "Tik aan wat je ziet."`);
    if (regel.advies) assert.ok(bestand === 'landelijk.json' && ['start', 'none'].includes(id), `${plek} mag geen advies zijn`);
    else assert.ok(regel.bronnen.length, `${plek} heeft geen bron`);
  }
}

test('landelijke regels', () => controleer('landelijk.json', landelijk));

for (const bestand of gemeenten) test(bestand, () => {
  const data = lees(bestand);
  controleer(bestand, data);
  assert.ok(data.naam && data.telefoon, `${bestand}: naam of telefoon ontbreekt`);
  const alle = { ...landelijk.regels, ...data.regels };
  for (const id of NODIG) assert.ok(alle[id], `${bestand}: regel ${id} ontbreekt`);
  const plek = index[data.code];
  assert.equal(plek?.bestand || plek, bestand.replace('.json', ''), `${bestand} staat niet goed in index.json`);
  const nummers = JSON.stringify(data.regels).match(/\b0\d{2,3} \d{3} \d{3,4}\b/g) || [];
  for (const n of nummers) assert.equal(n, data.telefoon, `${bestand}: ander telefoonnummer in een regel`);
});

test('aantal gemeenten in de voettekst', () => {
  const { gemeenten: alle } = JSON.parse(readFileSync(new URL('../kaart/grenzen.json', map), 'utf8'));
  const html = readFileSync(new URL('../index.html', map), 'utf8');
  assert.equal(+html.match(/const GEMEENTEN=(\d+)/)[1], alle.length);
});

test('index.json', () => {
  assert.equal(Object.keys(index).length, gemeenten.length);
  const { gemeenten: alle } = JSON.parse(readFileSync(new URL('../kaart/grenzen.json', map), 'utf8'));
  for (const [code, x] of Object.entries(index)) {
    assert.ok(alle.some(g => g.code === code), `${code} bestaat niet`);
    if (typeof x !== 'string') assert.match(x.vanaf, /^\d{4}-\d{2}-\d{2}$/, `${code}: "vanaf" is geen datum`);
  }
});
