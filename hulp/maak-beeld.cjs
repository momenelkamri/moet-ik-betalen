// Maakt het icoon als PNG en het voorbeeld bij delen (WhatsApp en andere apps).
// Uitvoeren: node hulp/maak-beeld.cjs (Playwright met Chromium moet er zijn)
const { chromium } = require('playwright');
const { readFileSync } = require('fs');
const { pathToFileURL } = require('url');
const path = require('path');
const docs = path.join(__dirname, '..', 'docs'), uit = path.join(docs, 'beeld');
const icoon = readFileSync(path.join(uit, 'icoon.svg'), 'utf8');
const letter = readFileSync(path.join(docs, 'lettertype', 'overpass.woff2')).toString('base64');

(async () => {
  const browser = await chromium.launch();
  const maak = async (naam, width, height, html) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<style>@font-face{font-family:Overpass;font-weight:100 900;src:url(data:font/woff2;base64,${letter})}
      *{box-sizing:border-box}body{margin:0;font-family:Overpass}svg{display:block}</style>${html}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(uit, naam), omitBackground: true });
    await page.close();
  };
  // Het bord komt uit de app zelf, zoals het bij het welkom staat. Zonder internet, anders telt dit als bezoek.
  const app = await browser.newPage();
  await app.route(/^https?:/, r => r.abort());
  await app.goto(pathToFileURL(path.join(docs, 'index.html')).href);
  const bord = await app.locator('#wbeeld svg').evaluate(e => e.outerHTML);
  await app.close();
  await maak('icoon-48.png', 48, 48, icoon);
  // Een telefoon rondt de hoeken zelf af, dus dit icoon is een vol vierkant.
  const vierkant = icoon.replace(' rx="12"', '');
  for (const maat of [180, 192, 512]) await maak(`icoon-${maat}.png`, maat, maat, vierkant);
  // Android kan er een rondje uit snijden. Daarom staat de P hier kleiner, met meer blauw eromheen.
  await maak('icoon-rond-512.png', 512, 512, vierkant.replace('<path ', '<path transform="translate(6.4 6.4) scale(.8)" '));
  await maak('delen.png', 1200, 630, `<div style="width:1200px;height:630px;background:#0b4ea2;color:#fff;display:grid;grid-template-columns:1fr 320px;gap:56px;align-items:center;padding:0 80px">
    <div><div style="font-size:108px;font-weight:800;line-height:1.02">Moet ik betalen?</div>
    <div style="font-size:42px;font-weight:600;line-height:1.3;margin-top:32px">Parkeerhulp voor mensen met een gehandicaptenparkeerkaart</div></div>${bord}</div>`);
  await browser.close();
})();
