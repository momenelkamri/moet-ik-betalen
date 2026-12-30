// Haalt een antwoord weg als we niet meer zeker weten of het klopt. Gebruikt door de app, de gewone pagina's en hulp/maak-paginas.mjs.
// Dat gebeurt in twee gevallen:
// 1. De gemeente staat in regels/noodknop.txt.
// 2. Een bron van de regel is verlopen: "tot" is de laatste dag waarop de bron geldt.
globalThis.Nakijken = (() => {
  const KOP = 'Dat weten we nog niet';
  const BETALEN = ['start', 'gpk', 'paid'];
  const TERUGVAL = ['free', 'unsure', 'none']; // hiervoor heeft de app al een veilig antwoord
  const datum = d => new Date(d + 'T12:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
  // Hoofdletters, streepjes en accenten maken niet uit, want de lijst wordt met de hand getypt.
  const kaal = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/^gemeente /, '');
  const lijst = tekst => tekst.split(/\r?\n/).map(r => kaal(r.split('#')[0])).filter(Boolean);
  const staatUit = (tekst, namen) => { const uit = lijst(tekst); return namen.some(n => n && uit.includes(kaal(n))); };
  const uitlegUit = 'We kijken de regels van {gemeente} opnieuw na. Tot die tijd geven we hier geen antwoord.';
  const uitlegVerlopen = tot => `De regels die we van {gemeente} kennen, golden tot en met ${datum(tot)}. De nieuwe regels hebben we nog niet gecontroleerd.`;
  const onbekend = (uitleg, betalen = true) => ({
    kop: KOP, uitleg, bronnen: [],
    doen: betalen
      ? ['Kijk goed op het bord en bij de automaat.', 'Twijfel je? Betaal dan voor de zekerheid, of bel de gemeente.', 'Leg je kaart goed zichtbaar achter de voorruit.']
      : ['Kijk goed op het bord.', 'Twijfel je? Zoek een andere plek, of bel de gemeente.'],
  });
  // De eerste einddatum van de bronnen achter deze regel.
  const einde = (regel, bronnen) => (regel?.bronnen || []).map(b => bronnen[b]?.tot).filter(Boolean).sort()[0];

  // Geeft de landelijke en eigen regels samen, met "Dat weten we nog niet" waar we het niet meer zeker weten.
  function regels(land, gem, uit, dag) {
    const bronnen = { ...land.bronnen, ...gem.bronnen }, alle = { ...land.regels, ...gem.regels };
    const verlopen = id => { const tot = einde({ ...land.regels, ...gem.regels }[id], bronnen); return tot && tot < dag ? tot : ''; };
    for (const id of new Set([...Object.keys(alle), ...BETALEN])) {
      // "start" vat de regels over betalen samen. Is daarvan één verlopen, dan klopt de samenvatting ook niet meer.
      const tot = id === 'start' ? BETALEN.map(verlopen).filter(Boolean).sort()[0] : verlopen(id);
      const weg = uit && (gem.regels[id] || BETALEN.includes(id)) ? uitlegUit : tot ? uitlegVerlopen(tot) : '';
      if (!weg) continue;
      if (!TERUGVAL.includes(id)) alle[id] = onbekend(weg, BETALEN.includes(id));
      else if (land.regels[id]) alle[id] = land.regels[id];
      else delete alle[id];
    }
    return alle;
  }

  // De gewone pagina's zijn vooraf gemaakt. Dit kijkt bij het openen of het antwoord nog mag blijven staan.
  async function pagina(adres) {
    const d = new Date(), dag = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    const doe = tekst => { for (const el of document.querySelectorAll('[data-namen]')) {
      const { namen, tot, gemeente } = el.dataset, uit = staatUit(tekst, namen.split('|'));
      if (!uit && !(tot && tot < dag)) continue;
      if (el.tagName === 'LI') { el.querySelector('span').textContent = KOP; continue; }
      const c = onbekend((uit ? uitlegUit : uitlegVerlopen(tot)).replace('{gemeente}', 'de gemeente ' + gemeente));
      const maak = (soort, t, klas = '') => { const x = document.createElement(soort); x.textContent = t; x.className = klas; return x; };
      const ul = document.createElement('ul'); ul.append(...c.doen.map(t => maak('li', t)));
      document.getElementById('antwoord').replaceChildren(maak('h2', 'Moet ik betalen?'), maak('p', c.kop, 'kop'), maak('p', c.uitleg), ul);
      document.getElementById('eigen').hidden = true;
    } };
    doe(''); // verlopen regels ook zonder internet
    try { const r = await fetch(adres); if (r.ok) doe(await r.text()); } catch {}
  }
  return { KOP, BETALEN, lijst, kaal, staatUit, einde, regels, pagina };
})();
if (globalThis.document?.currentScript?.dataset.pagina !== undefined) Nakijken.pagina(new URL('regels/noodknop.txt', document.currentScript.src));
