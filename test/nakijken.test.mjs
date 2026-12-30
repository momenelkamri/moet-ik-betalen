// Controleert de noodknop en regels met een einddatum. Uitvoeren: node --test test/nakijken.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../docs/nakijken.js';

const { KOP, BETALEN, kaal, lijst, staatUit, regels } = globalThis.Nakijken;
const lees = n => readFileSync(new URL('../docs/' + n, import.meta.url), 'utf8');
const json = n => JSON.parse(lees(`regels/${n}.json`));
const land = json('landelijk'), index = json('index');
const alle = Object.entries(index).map(([code, x]) => ({ code, bestand: x.bestand || x, ...json(x.bestand || x) }));

test('namen in noodknop.txt bestaan', () => {
  const namen = new Set(JSON.parse(lees('kaart/grenzen.json')).gemeenten.flatMap(g => [g.naam, g.code]).concat(alle.flatMap(g => [g.naam, g.bestand])).map(kaal));
  for (const n of lijst(lees('regels/noodknop.txt'))) assert.ok(namen.has(n), `"${n}" in noodknop.txt is geen gemeente`);
});

test('noodknop leest wat iemand met de hand typt', () => {
  const t = '# uitleg over Utrecht\r\n  den haag  # melding van 3 januari\r\nGemeente Noardeast-Fryslan\r\n\r\n';
  assert.ok(staatUit(t, ['Den Haag']) && staatUit(t, ['den-haag']) && staatUit(t, ['Noardeast-Fryslân']));
  assert.ok(!staatUit(t, ['Utrecht']) && !staatUit(t, ['Haarlem']) && !staatUit('', ['Haarlem', '']));
});

test('noodknop haalt alle eigen regels weg, landelijke regels blijven', () => {
  for (const g of alle) {
    const r = regels(land, g, true, '2027-01-02');
    for (const id of [...BETALEN, 'blue', 'permit', 'yellow', 'solid']) {
      if (BETALEN.includes(id) || g.regels[id]) assert.equal(r[id].kop, KOP, `${g.bestand}:${id}`);
      else assert.deepEqual(r[id], land.regels[id]);
    }
    assert.ok(!r.free && !r.unsure, g.bestand);
    assert.deepEqual(r.none, land.regels.none);
  }
});

test('een regel verdwijnt de dag na "tot"', () => {
  const gem = { bronnen: { a: { tot: '2027-12-31' }, b: {} }, regels: { start: { kop: 'Nee', bronnen: ['b'] }, gpk: { kop: 'Nee', bronnen: ['b', 'a'] }, paid: { kop: 'Ja', bronnen: ['b'] } } };
  assert.equal(regels(land, gem, false, '2027-12-31').gpk.kop, 'Nee');
  const r = regels(land, gem, false, '2028-01-01');
  assert.equal(r.gpk.kop, KOP);
  assert.match(r.gpk.uitleg, /31 december 2027/);
  assert.equal(r.start.kop, KOP, 'de samenvatting mag geen verlopen antwoord geven');
  assert.equal(r.paid.kop, 'Ja');
});

test('op 1 januari 2027 verliest geen gemeente haar antwoord', () => {
  for (const g of alle) for (const [id, r] of Object.entries(regels(land, g, false, '2027-01-01'))) assert.notEqual(r.kop, KOP, `${g.bestand}:${id}`);
});
