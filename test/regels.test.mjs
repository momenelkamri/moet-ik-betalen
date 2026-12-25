// Controleert de regelbestanden. Uitvoeren: node --test test/regels.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const map = new URL('../docs/regels/', import.meta.url);
const lees = naam => JSON.parse(readFileSync(new URL(naam, map), 'utf8'));
const landelijk = lees('landelijk.json');
const gemeenten = readdirSync(map).filter(f => f.endsWith('.json') && f !== 'landelijk.json');
const NODIG = ['start', 'paid', 'free', 'unsure', 'blue', 'permit', 'e1', 'e2', 'yellow', 'solid', 'none'];
// Regels zonder bron die we kennen. Deze lijst mag alleen korter worden.
const ZONDER_BRON = ['landelijk.json:e2'];

function controleer(bestand, data) {
  for (const [id, bron] of Object.entries(data.bronnen)) {
    assert.ok(bron.titel, `${bestand}: bron ${id} heeft geen titel`);
    assert.match(bron.url, /^https:\/\//, `${bestand}: bron ${id} heeft geen https-link`);
    assert.match(bron.gecontroleerd, /^\d{4}-\d{2}-\d{2}$/, `${bestand}: bron ${id} heeft geen datum`);
    assert.ok(new Date(bron.gecontroleerd) <= new Date(), `${bestand}: datum van ${id} ligt in de toekomst`);
  }
  for (const [id, regel] of Object.entries(data.regels)) {
    const plek = `${bestand}:${id}`;
    assert.ok(regel.kop && regel.uitleg && regel.doen.length, `${plek} is niet compleet`);
    for (const b of regel.bronnen) assert.ok(data.bronnen[b], `${plek} verwijst naar onbekende bron ${b}`);
    if (ZONDER_BRON.includes(plek)) assert.ok(regel.bronOntbreekt, `${plek} moet zeggen dat de bron ontbreekt`);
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
  const nummers = JSON.stringify(data.regels).match(/\b0\d{2,3} \d{3} \d{3,4}\b/g) || [];
  for (const n of nummers) assert.equal(n, data.telefoon, `${bestand}: ander telefoonnummer in een regel`);
});
