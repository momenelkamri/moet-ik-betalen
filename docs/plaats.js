// Zoekt de gemeente bij een locatie of een naam. Alles gebeurt op het apparaat zelf:
// de locatie wordt nergens naartoe gestuurd.
window.Plaats = (() => {
  const basis = document.currentScript ? new URL('kaart/', document.currentScript.src).href : 'kaart/';
  const bewaard = {};
  const haal = naam => (bewaard[naam] ??= fetch(basis + naam).then(r => {
    if (!r.ok) throw Error(naam);
    return r.json();
  }).catch(e => { delete bewaard[naam]; throw e; }));

  const GRENS_ONZEKER = 200; // De grenzen zijn vereenvoudigd: houd minstens zoveel meter marge.
  const BIJNAMEN = [['Den Haag', 'GM0518'], ['Den Bosch', 'GM0796']];

  const binnen = ([x, y], ring) => {
    let in_ = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i], [bx, by] = ring[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) in_ = !in_;
    }
    return in_;
  };

  // Afstand in meters van een punt tot de rand van een ring.
  const afstand = ([x, y], ring) => {
    const my = 111320, mx = my * Math.cos(y * Math.PI / 180);
    let kortst = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ax = (ring[j][0] - x) * mx, ay = (ring[j][1] - y) * my;
      const dx = (ring[i][0] - x) * mx - ax, dy = (ring[i][1] - y) * my - ay;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      kortst = Math.min(kortst, Math.hypot(ax + t * dx, ay + t * dy));
    }
    return kortst;
  };

  // Geeft alle gemeenten waar je kunt zijn, de waarschijnlijkste eerst.
  async function bij(breedte, lengte, nauwkeurig = 0) {
    const punt = [lengte, breedte], marge = Math.max(GRENS_ONZEKER, nauwkeurig);
    const { gemeenten } = await haal('grenzen.json');
    return gemeenten.map(g => {
      const erin = g.grens.some(([buiten, ...gaten]) => binnen(punt, buiten) && !gaten.some(gat => binnen(punt, gat)));
      return { code: g.code, naam: g.naam, meter: erin ? 0 : Math.min(...g.grens.flat().map(r => afstand(punt, r))) };
    }).filter(g => g.meter <= marge).sort((a, b) => a.meter - b.meter);
  }

  const kaal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  // Zoekt op gemeente en op dorp of stad. Geeft [{ naam, code, gemeente }].
  async function zoek(tekst, max = 8) {
    const q = kaal(tekst);
    if (q.length < 2) return [];
    const [{ gemeenten }, plaatsen] = await Promise.all([haal('grenzen.json'), haal('plaatsen.json')]);
    const naam = new Map(gemeenten.map(g => [g.code, g.naam]));
    const gezien = new Set(), uit = [];
    for (const [n, code] of [...gemeenten.map(g => [g.naam, g.code]), ...BIJNAMEN, ...plaatsen]) {
      const k = kaal(n), sleutel = k + code;
      if (gezien.has(sleutel)) continue;
      gezien.add(sleutel);
      const score = k === q ? 0 : k.startsWith(q) ? 1 : k.includes(' ' + q) ? 2 : k.includes(q) ? 3 : -1;
      if (score >= 0) uit.push({ naam: n, code, gemeente: naam.get(code), score });
    }
    return uit.sort((a, b) => a.score - b.score).slice(0, max);
  }

  const naamVan = async code => (await haal('grenzen.json')).gemeenten.find(g => g.code === code)?.naam;
  return { bij, zoek, naamVan };
})();
