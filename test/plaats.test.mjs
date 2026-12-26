// Controleert locatie en zoeken. Uitvoeren: node --test test/plaats.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lees = n => readFileSync(new URL('../docs/' + n, import.meta.url), 'utf8');
const c = vm.createContext({ document: {}, fetch: async u => ({ ok: true, json: async () => JSON.parse(lees(u)) }) });
c.window = c;
vm.runInContext(lees('plaats.js'), c);
const P = c.Plaats;
const { gemeenten } = JSON.parse(lees('kaart/grenzen.json'));

const PUNTEN = { // openbare plekken, midden in de stad
  Amsterdam: [52.3731, 4.8926], Harderwijk: [52.3488, 5.6206], Utrecht: [52.0907, 5.1214], Rotterdam: [51.9225, 4.4792],
  'Den Haag': [52.0799, 4.3113], Groningen: [53.2194, 6.5665], Maastricht: [50.8514, 5.6910], Texel: [53.0550, 4.7970],
};
for (const [naam, [b, l]] of Object.entries(PUNTEN)) test('locatie ' + naam, async () => {
  assert.deepEqual([...await P.bij(b, l, 20)].map(g => g.naam), [naam]);
});
test('Weesp hoort bij Amsterdam', async () => assert.equal((await P.bij(52.3075, 5.0417, 20))[0].naam, 'Amsterdam'));
test('buiten Nederland geeft niets', async () => {
  assert.equal((await P.bij(50.8467, 4.3525, 50)).length, 0);
  assert.equal((await P.bij(0, 0, 50)).length, 0);
});
test('onnauwkeurige locatie geeft meer keuzes', async () => {
  const l = await P.bij(52.3731, 4.8926, 8000);
  assert.ok(l.length > 1);
  assert.equal(l[0].naam, 'Amsterdam');
});
test('bij een grens vraagt de app het', async () => {
  const [x, y] = gemeenten.find(g => g.naam === 'Harderwijk').grens[0][0].find(([x, y]) => y < 52.33);
  assert.ok((await P.bij(y, x, 10)).length > 1);
});
for (const [q, naam, gemeente] of [['amsterd', 'Amsterdam', 'Amsterdam'], ['hierden', 'Hierden', 'Harderwijk'], ['den haag', 'Den Haag', 'Den Haag'],
  ['s-gravenhage', "'s-Gravenhage", 'Den Haag'], ['DEN BOSCH', 'Den Bosch', "'s-Hertogenbosch"], ['sudwest', 'Súdwest-Fryslân', 'Súdwest-Fryslân'], ['weesp', 'Weesp', 'Amsterdam'],
  ['hoofddorp', 'Hoofddorp', 'Haarlemmermeer']])
  test('zoek ' + q, async () => { const [r] = await P.zoek(q); assert.deepEqual([r?.naam, r?.gemeente], [naam, gemeente]); });
test('zoek amst toont Amstelveen en Amsterdam', async () => {
  const l = (await P.zoek('amst')).map(x => x.naam);
  assert.ok(l.includes('Amsterdam') && l.includes('Amstelveen'));
});
test('onzin geeft niets', async () => assert.equal((await P.zoek('qqqq')).length, 0));
