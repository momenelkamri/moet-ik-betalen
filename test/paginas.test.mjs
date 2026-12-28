// Controleert de pagina's voor zoekmachines. Uitvoeren: node --test test/paginas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { BASIS, maak, vandaag } from '../hulp/maak-paginas.mjs';

const docs = new URL('../docs/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('regels/index.json', docs), 'utf8'));
const mappen = Object.keys(maak()).map(p => p.match(/^gemeente\/(.+)\/index\.html$/)?.[1]).filter(Boolean).sort();

test('pagina\'s zijn bijgewerkt', () => {
  for (const [pad, inhoud] of Object.entries(maak())) {
    const url = new URL(pad, docs);
    assert.ok(existsSync(url) && readFileSync(url, 'utf8') === inhoud, `${pad} is oud: voer uit "node hulp/maak-paginas.mjs"`);
  }
  const echt = readdirSync(new URL('gemeente/', docs), { withFileTypes: true }).filter(x => x.isDirectory()).map(x => x.name).sort();
  assert.deepEqual(echt, mappen);
});

test('een regel die nog niet geldt, heeft geen pagina', () => {
  for (const x of Object.values(index)) if (x.vanaf) {
    const pad = `gemeente/${x.bestand}/index.html`, dagErvoor = new Date(Date.parse(x.vanaf) - 864e5).toISOString().slice(0, 10);
    for (const inhoud of [maak(dagErvoor)]) {
      assert.ok(!(pad in inhoud), `${pad} is er te vroeg`);
      assert.ok(!inhoud['sitemap.xml'].includes(`/${x.bestand}/`));
      assert.ok(!inhoud['gemeente/index.html'].includes(`"${x.bestand}/"`));
    }
    assert.ok(pad in maak(x.vanaf), `${pad} ontbreekt vanaf ${x.vanaf}`);
  }
});

test('links en adressen kloppen', () => {
  const uit = maak(vandaag());
  for (const [pad, inhoud] of Object.entries(uit)) if (pad.endsWith('/index.html')) {
    assert.ok(inhoud.includes(`<link rel="canonical" href="${BASIS}${pad.replace('index.html', '')}">`), pad);
    for (const [, href] of inhoud.matchAll(/(?:href|src)="([^":]+)"/g)) {
      const doel = new URL(href.split('#')[0], new URL(pad, docs));
      if (doel.pathname.endsWith('/')) doel.pathname += 'index.html';
      assert.ok(existsSync(doel), `${pad} verwijst naar ${href}`);
    }
  }
  assert.equal(uit['sitemap.xml'].match(/<loc>/g).length, mappen.length + 3);
});
