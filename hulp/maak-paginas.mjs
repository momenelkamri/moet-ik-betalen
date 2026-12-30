// Maakt een gewone pagina per gemeente, zodat zoekmachines en AI-assistenten de regels kunnen lezen.
// Uitvoeren na elke wijziging in docs/regels/, en op de dag dat een regel ingaat of verloopt: node hulp/maak-paginas.mjs
// Alles komt uit docs/regels/ en docs/index.html. Pas de pagina's zelf nooit met de hand aan.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../docs/nakijken.js'; // zet globalThis.Nakijken

// Het adres van de site. Krijgt de site een eigen domein, pas dan alleen deze regel aan en voer dit script uit.
export const BASIS = 'https://momenelkamri.github.io/moet-ik-betalen/';

const DOCS = new URL('../docs/', import.meta.url);
const lees = pad => readFileSync(new URL(pad, DOCS), 'utf8');
const json = pad => JSON.parse(lees(pad));
export const vandaag = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const datum = d => new Date(d + 'T12:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });

// Namen, uitleg en tekeningen van de borden, het meldadres en de houdbaarheid staan in de app. Zo blijven ze gelijk.
function uitApp(html) {
  const pak = (patroon, wat) => html.match(patroon)?.[1] ?? (() => { throw Error(`${wat} niet gevonden in index.html`); })();
  const code = pak(/(const O=\[\[[\s\S]*?)\nconst icon=/, 'keuzes en tekeningen').replace(/^let s=.*$/m, '');
  return {
    ...new Function(code + ';return {O,TEKENING}')(),
    mail: pak(/const MELDADRES='([^']*)'/, 'MELDADRES'),
    oudNa: pak(/const OUD_NA=(\d+)\*24/, 'OUD_NA'),
  };
}

// De teksten zijn geschreven voor de app, waar je knoppen aantikt. Op een pagina zijn die er niet.
const zonderKnoppen = t => t
  .replace(/ ?Tik aan wat je ziet\./, '')
  .replace('Kies die dan hieronder.', 'Kijk dan bij "Gehandicaptenplek".')
  .replace(/Kies dan "/g, 'Kijk dan bij "');

// Geeft alle bestanden als { pad: inhoud }. Een regel die op `dag` nog niet geldt, komt nergens in te staan.
export function maak(dag = vandaag()) {
  const html = lees('index.html'), app = uitApp(html);
  const land = json('regels/landelijk.json'), index = json('regels/index.json');
  const namen = new Map(json('kaart/grenzen.json').gemeenten.map(g => [g.code, g.naam]));
  const noodknop = lees('regels/noodknop.txt');
  const plaatsen = json('kaart/plaatsen.json');
  const soorten = app.O.filter(([id]) => id !== 'none');
  const uit = {};

  const kop = ({ pad, titel, uitleg }) => {
    const op = '../'.repeat(pad.split('/').length - 1), url = BASIS + pad;
    return `<!DOCTYPE html>
<!-- Gemaakt met hulp/maak-paginas.mjs. Niet met de hand aanpassen. -->
<html lang="nl"><head><meta charset="utf-8">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(uitleg)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="Moet ik betalen?">
<meta property="og:title" content="${esc(titel)}">
<meta property="og:description" content="${esc(uitleg)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASIS}beeld/delen.png">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="${op}beeld/icoon.svg" type="image/svg+xml">
<link rel="icon" href="${op}beeld/icoon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${op}beeld/icoon-180.png">
<link rel="stylesheet" href="${op}gemeente/stijl.css">
<script>try{document.documentElement.classList.toggle('big',!!localStorage.big)}catch{}</script>
</head><body>
`;
  };
  const voet = (op, extra = '') => `<footer><p><b>Het bord en de regels van de gemeente gaan altijd voor.</b> Deze pagina kan een fout bevatten. Kijk dus altijd zelf op het bord en bij de automaat.</p>
${extra}<p><a href="${op}">Naar de app</a> <a href="${op}gemeente/">Alle gemeenten</a> <a href="${op}landelijke-regels/">Landelijke regels</a> <a href="${op}verwachten.html">Wat kun je verwachten?</a> <a href="${op}privacy.html">Privacyverklaring</a></p></footer>
</body></html>
`;
  const lijst = doen => `<ul>${doen.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const tekening = id => `<svg viewBox="0 0 120 150" aria-hidden="true">${app.TEKENING[id]}</svg>`;
  const bronnen = lijst => `<ul>${lijst.map(b => `<li><a href="${esc(b.url)}">${esc(b.titel)}</a>, gecontroleerd op ${datum(b.gecontroleerd)}</li>`).join('')}</ul>`;
  const oudste = lijst => lijst.map(b => b.gecontroleerd).sort()[0];
  // Zonder JavaScript staat de controledatum er ook gewoon. Met JavaScript komt er na een half jaar een waarschuwing bij, net als in de app.
  const gecontroleerd = d => `<p>Gecontroleerd op <time datetime="${d}">${datum(d)}</time>.</p>
<p id="oud" hidden><b>Let op:</b> deze regels zijn al een tijd niet gecontroleerd. Kijk extra goed op het bord en bij de automaat.</p>
<script>if(Date.now()-new Date('${d}T12:00')>${app.oudNa}*864e5)document.getElementById('oud').hidden=false</script>`;
  const blok = (id, regel, naam, wat, invul) => `<section class="bord"${id ? ` id="${id}"` : ''}>${app.TEKENING[id] ? tekening(id) : ''}<div><h3>${esc(naam)}</h3>${wat ? `<p class="wat">${esc(wat)}</p>` : ''}
<p class="kop">${esc(regel.kop)}</p>
<p>${esc(invul(regel.uitleg))}</p>
${lijst(regel.doen.map(invul))}</div></section>`;

  const geldig = Object.entries(index).filter(([, x]) => !x.vanaf || x.vanaf <= dag)
    .map(([code, x]) => ({ code, bestand: x.bestand || x, naam: namen.get(code), ...json(`regels/${x.bestand || x}.json`), titel: namen.get(code) }))
    .map(g => ({ ...g, namen: [g.titel, g.naam, g.bestand, g.code], tot: Object.values(g.regels).map(r => Nakijken.einde(r, g.bronnen)).filter(Boolean).sort()[0] || '' }))
    .map(g => ({ ...g, alle: Nakijken.regels(land, g, Nakijken.staatUit(noodknop, g.namen), dag) }))
    .sort((a, b) => a.titel.localeCompare(b.titel, 'nl'));

  // Hiermee kijkt nakijken.js bij het openen of het antwoord nog mag blijven staan.
  const data = g => `data-namen="${esc(g.namen.join('|'))}" data-tot="${g.tot}" data-gemeente="${esc(g.naam)}"`;
  const nakijken = op => `<script src="${op}nakijken.js" data-pagina></script>\n`;

  for (const g of geldig) {
    const pad = `gemeente/${g.bestand}/`, regels = g.alle, alle = { ...land.bronnen, ...g.bronnen };
    const invul = t => zonderKnoppen(t).replaceAll('{gemeente}', 'de gemeente ' + g.naam);
    const eigen = soorten.filter(([id]) => g.regels[id] || ['gpk', 'paid'].includes(id));
    const rest = soorten.filter(x => !eigen.includes(x));
    // Twee vragen die de app stelt als het bord van de gemeente zegt dat het gratis is.
    const extra = [['free', 'Op het bord staat: gratis voor gehandicapten'], ['unsure', 'Je weet niet of het bord "gratis" zegt']].filter(([id]) => regels[id]);
    const start = regels.start;
    const gebruikt = [...new Set([start, ...[...eigen, ...extra].map(([id]) => regels[id])].flatMap(r => r.bronnen))].map(b => alle[b]);
    const dorpen = [...new Set(plaatsen.filter(([, code]) => code === g.code).map(([n]) => n.replace(/ (gem\. |\().*/, '')))].filter(n => n !== g.naam && n !== g.titel);
    const mail = app.mail && `<p>Klopt er iets niet? <a href="mailto:${app.mail}?subject=${encodeURIComponent('Klopt dit niet? ' + g.titel)}">Mail ons</a>.</p>\n`;
    uit[pad + 'index.html'] = kop({
      pad,
      titel: `Gehandicaptenparkeerkaart ${g.titel}: moet ik betalen?`,
      uitleg: `Moet je in ${g.titel} betalen met een gehandicaptenparkeerkaart? ${start.kop}. ${invul(start.uitleg)}`,
    }) + `<header><p><a href="../../">Moet ik betalen?</a></p></header>
<main ${data(g)}>
<h1>Parkeren met een gehandicaptenparkeerkaart in ${esc(g.titel)}</h1>
<section id="antwoord"><h2>Moet ik betalen?</h2>
<p class="kop">${esc(start.kop)}</p>
<p>${esc(invul(start.uitleg))}</p>
${lijst(start.doen.map(invul))}
${gebruikt.length ? gecontroleerd(oudste(gebruikt)) : ''}</section>
<p><a class="knop" href="../../" onclick="try{localStorage.gemeente='${g.code}';localStorage.removeItem('plaats')}catch{}">Open ${esc(g.titel)} in de app</a></p>
<p>Sta je er al? In de app tik je aan wat je ziet, of je maakt een foto van het bord.</p>
<div id="eigen">
<h2>Wat zie je waar je staat?</h2>
${eigen.map(([id, naam, wat]) => blok(id, regels[id], naam, wat, invul)).join('\n')}
${extra.map(([id, naam]) => blok(id, regels[id], naam, '', invul)).join('\n')}
</div>
${rest.length ? `<h2>Andere borden en strepen</h2>
<p>Hiervoor gelden in ${esc(g.titel)} de landelijke regels.</p>
<ul>${rest.map(([id, naam]) => `<li><a href="../../landelijke-regels/#${id}">${esc(naam)}</a>: ${esc(regels[id].kop.replace(/^./, c => c.toLowerCase()))}.</li>`).join('')}</ul>
` : ''}${dorpen.length ? `<h2>Plaatsen in deze gemeente</h2>
<p>Bij de gemeente ${esc(g.naam)} horen ook: ${esc(dorpen.join(', '))}.</p>
` : ''}<h2>Bronnen</h2>
${bronnen(Object.values({ ...g.bronnen, ...land.bronnen }))}
<p>Twijfel je? Bel de gemeente ${esc(g.naam)}: <a href="tel:${g.telefoon.replace(/\D/g, '')}">${esc(g.telefoon)}</a>.</p>
</main>
` + nakijken('../../') + voet('../../', mail);
  }

  const algemeen = t => zonderKnoppen(t).replaceAll('{gemeente}', 'je gemeente');
  uit['landelijke-regels/index.html'] = kop({
    pad: 'landelijke-regels/',
    titel: 'Gehandicaptenparkeerkaart: regels in heel Nederland',
    uitleg: 'Waar mag je parkeren met een gehandicaptenparkeerkaart, en hoe lang? Blauwe zone, parkeerverbod, gele streep en vergunninghouders, met de bronnen erbij.',
  }) + `<header><p><a href="../">Moet ik betalen?</a></p></header>
<main>
<h1>Parkeren met een gehandicaptenparkeerkaart: regels in heel Nederland</h1>
<p>Deze regels gelden overal, behalve als je gemeente een eigen regel heeft. Of je moet betalen, verschilt per gemeente. <a href="../gemeente/">Zoek je gemeente op</a>.</p>
${gecontroleerd(oudste(Object.values(land.bronnen)))}
<h2>Wat zie je waar je staat?</h2>
${soorten.map(([id, naam, wat]) => blok(id, land.regels[id], naam, wat, algemeen)).join('\n')}
<h2>Bronnen</h2>
${bronnen(Object.values(land.bronnen))}
</main>
` + voet('../');

  uit['gemeente/index.html'] = kop({
    pad: 'gemeente/',
    titel: 'Gehandicaptenparkeerkaart: moet ik betalen? Regels per gemeente',
    uitleg: `Moet je betalen met een gehandicaptenparkeerkaart? Dat verschilt per gemeente. Bekijk de regels van ${geldig.length} gemeenten, met bron en controledatum.`,
  }) + `<header><p><a href="../">Moet ik betalen?</a></p></header>
<main>
<h1>Gehandicaptenparkeerkaart: regels per gemeente</h1>
<p>Of je met je kaart moet betalen, verschilt per gemeente. We kennen nu de eigen regels van ${geldig.length} van de ${namen.size} gemeenten.</p>
<p>Staat je gemeente er niet bij? Bekijk dan de <a href="../landelijke-regels/">landelijke regels</a> en kijk goed op het bord en bij de automaat.</p>
<ul class="gemeenten">
${geldig.map(g => `<li ${data(g)}><a href="${g.bestand}/">${esc(g.titel)}</a><span>${esc(g.alle.start.kop)}</span></li>`).join('\n')}
</ul>
</main>
` + nakijken('../') + voet('../');

  const laatste = lijst => lijst.map(b => b.gecontroleerd).sort().at(-1);
  const adressen = [['', ''], ['gemeente/', ''], ['landelijke-regels/', laatste(Object.values(land.bronnen))], ...geldig.map(g => [`gemeente/${g.bestand}/`, laatste(Object.values(g.bronnen))])];
  uit['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adressen.map(([pad, d]) => `<url><loc>${BASIS}${pad}</loc>${d && `<lastmod>${d}</lastmod>`}</url>`).join('\n')}
</urlset>
`;
  // Alle zoekmachines en AI-assistenten mogen alles lezen. Werkt pas op een eigen domein: in een submap kijkt niemand naar robots.txt.
  uit['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${BASIS}sitemap.xml\n`;
  const nu = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (!nu) throw Error('canonical niet gevonden in index.html');
  uit['index.html'] = html.replaceAll(nu, BASIS);

  for (const [pad, inhoud] of Object.entries(uit)) if (pad.endsWith('/index.html')) {
    const fout = inhoud.match(/\{gemeente\}|hieronder|Tik aan|Kies (die|dan)|undefined/);
    if (fout) throw Error(`${pad}: "${fout[0]}" hoort niet op een pagina`);
  }
  return uit;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const uit = maak();
  // Ruim eerst de oude pagina's op, zodat een vervallen gemeente niet blijft staan. stijl.css blijft.
  if (existsSync(new URL('gemeente/', DOCS))) for (const x of readdirSync(new URL('gemeente/', DOCS), { withFileTypes: true }))
    if (x.isDirectory()) rmSync(new URL(`gemeente/${x.name}`, DOCS), { recursive: true });
  for (const [pad, inhoud] of Object.entries(uit)) {
    const doel = fileURLToPath(new URL(pad, DOCS));
    mkdirSync(dirname(doel), { recursive: true });
    writeFileSync(doel, inhoud);
  }
  console.log(`${Object.keys(uit).filter(p => /^gemeente\/.+\//.test(p)).length} gemeenten, regels van ${vandaag()}`);
}
