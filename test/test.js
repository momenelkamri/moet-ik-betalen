// Proef met nagemaakte borden. Start serve.js, open http://localhost:4173 en voer uit in de browserconsole:
//   (await import('/test/test.js')).shapes()   vormen, snel
//   (await import('/test/test.js')).run()      vormen en tekst, langzamer
//   (await import('/test/test.js')).keuze()    oude keuze weg als je van plaats wisselt, ook na een storing
// Foto's in test/prive/ staan niet in git. Ontbreken ze, dan slaat de proef ze over.
const photo=async u=>{try{const i=new Image();i.src=u;await i.decode();return i}catch{return null}};
const X=(w,h,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);return[c,x]};
function text(lines,fg,bg){const[c,x]=X(1000,700,'#8d9489');x.fillStyle=bg;x.fillRect(150,120,700,460);x.fillStyle=fg;x.font='600 62px Arial';x.textAlign='center';lines.forEach((l,i)=>x.fillText(l,500,350+(i-(lines.length-1)/2)*84+20));return c}
function round(kind){const[c,x]=X(1000,700,'#8d9489');x.translate(500,350);const o=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(0,0,r,0,7);x.fill()};o(250,'#fff');o(242,'#cc2229');
 if(kind==='30'){o(180,'#fff');x.fillStyle='#111';x.font='700 190px Arial';x.textAlign='center';x.fillText('30',0,66);return c}
 o(170,'#1f64ad');x.fillStyle='#cc2229';for(const a of kind==='e2'?[45,-45]:[45]){x.save();x.rotate(a*Math.PI/180);x.fillRect(-190,-20,380,40);x.restore()}return c}
function vary(s,k){const w=s.naturalWidth||s.width,h=s.naturalHeight||s.height,[c,x]=X(w,h,'#8d9489');
 if(k==='scheef'){x.translate(w/2,h/2);x.rotate(.2);x.scale(.75,.85);x.drawImage(s,-w/2,-h/2)}
 // Van dichtbij en van onderen
 else if(k==='plat')x.drawImage(s,0,h*.18,w,h*.64);
 else if(k==='klein')x.drawImage(s,w*.4,h*.4,w*.25,h*.25);
 else{if(k==='wazig')x.filter=`blur(${w/250}px)`;x.drawImage(s,0,0);x.filter='none'}
 // Licht op het bord: linksboven is het blauw valer
 if(k==='valer'){const g=x.createLinearGradient(0,0,w,h);g.addColorStop(.3,'rgba(210,215,225,.22)');g.addColorStop(.7,'rgba(210,215,225,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 // Donker bord met een felle lamp in beeld
 if(k==='avond'){x.fillStyle='rgba(0,0,0,.58)';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(w*.02,h*.02,w*.03,w*.03)}
 if(k==='donker'){const d=x.getImageData(0,0,w,h);let q=7;for(let i=0;i<d.data.length;i+=4)for(let j=0;j<3;j++){q=q*16807%2147483647;d.data[i+j]=d.data[i+j]*.28+(q%25)-12}x.putImageData(d,0,0)}
 return c}
function plate(kind){const[c,x]=X(1000,700,'#8fb4dc');x.fillStyle='#fff';x.fillRect(330,60,340,580);x.fillStyle='#0b56b4';x.fillRect(342,72,316,556);x.strokeStyle=x.fillStyle='#fff';x.lineWidth=38;x.beginPath();x.moveTo(440,370);x.lineTo(440,120);x.lineTo(500,120);x.arc(500,185,65,-1.571,1.571);x.lineTo(440,250);x.stroke();
 if(kind==='hand')for(const o of[370,520]){x.beginPath();x.ellipse(o+40,530,40,22,-.4,0,7);x.fill();x.fillRect(o+72,470,14,50)}
 if(/^\d/.test(kind||'')){x.font='700 130px Arial';x.textAlign='center';x.fillText(kind,500,560)}
 if(kind==='R'){x.font='700 200px Arial';x.textAlign='center';x.fillText('R',500,590)}
 if(kind==='klok'){x.lineWidth=16;x.beginPath();x.arc(500,515,72,0,7);x.stroke();x.beginPath();x.moveTo(500,455);x.lineTo(500,515);x.lineTo(540,535);x.stroke()}
 if(kind==='fiets'){x.lineWidth=12;for(const o of[430,560]){x.beginPath();x.arc(o,550,42,0,7);x.stroke()}x.beginPath();x.moveTo(430,550);x.lineTo(465,480);x.lineTo(540,480);x.lineTo(500,550);x.lineTo(430,550);x.moveTo(560,550);x.lineTo(535,450);x.stroke()}
 if(kind==='rolstoel'){x.lineWidth=18;x.beginPath();x.arc(480,428,15,0,7);x.fill();x.beginPath();x.moveTo(482,445);x.lineTo(486,520);x.lineTo(545,520);x.lineTo(572,590);x.lineTo(598,580);x.moveTo(484,480);x.lineTo(538,480);x.stroke();x.beginPath();x.arc(486,548,52,.3,4.3);x.stroke()}
 return c}
export async function shapes(){const R=SignReader,out=[],all=s=>R.shape(s)||R.panel(s);
 for(const[n,s,want]of[['foto betaald',await photo('/test/prive/betaald.jpg'),'paid'],['P handjes',plate('hand'),'paid'],['foto rolstoel',await photo('/test/prive/gpk-hoofddorp.png'),'gpk'],['scherm dag',await photo('/test/prive/scherm-dag.jpg'),'gpk'],['scherm avond',await photo('/test/prive/scherm-avond.jpg'),'gpk'],['foto avond',await photo('/test/prive/gpk-avond.png'),'gpk'],['P rolstoel',plate('rolstoel'),'gpk'],['P klok',plate('klok'),'p'],['P fiets',plate('fiets'),'p'],['P R',plate('R'),'p'],['P kaal',plate(),'p'],['P 2 uur',plate('2 u'),'p'],['P 24',plate('24'),'p'],['foto E1',await photo('/test/prive/e1.webp'),'e1'],['E1',round('e1'),'e1'],['E2',round('e2'),'e2'],['30',round('30'),null],['tekst gratis',text(['Gehandicapten','parkeren gratis','max. 3 uur'],'#fff','#1456a0'),null],['tekst P',text(['Parkeren','alleen voor','personeel'],'#fff','#1456a0'),null]].filter(x=>x[1]))
  for(const v of['scherp','scheef','donker','klein','wazig','valer','avond','plat']){const got=all(vary(s,v));out.push([n,v,got===want,got])}
 for(const[t,want]of[['max 3h','3 uur'],['max. 3 uur','3 uur'],['max 30 min','30 minuten'],['max 3 huizen',null]]){const got=R.meaning(t).max;out.push([t,'tijd',got===want,got])}
 return out}
export async function run(){
 const R=SignReader,V=['scherp','scheef','donker','klein','wazig'],out=[];
 const img=await photo('/test/prive/e1.webp');
 for(const[n,s,want]of[['foto E1',img,'e1'],['E1',round('e1'),'e1'],['E2',round('e2'),'e2'],['30-bord',round('30'),null]].filter(x=>x[1]))for(const v of V){const got=R.shape(vary(s,v));out.push([n,v,got===want,got])}
 const W='#fff',B='#1456a0';
 for(const[n,l,f,b,want]of[['gratis',['Gehandicapten','parkeren gratis','max. 3 uur'],W,B,'free'],['niet gratis',['Gehandicapten','parkeren hier','niet gratis'],W,B,null],['betaald',['Betaald parkeren','ma t/m za','08.00 - 21.00 uur'],'#111',W,'paid'],['vergunning',['Uitsluitend','vergunninghouders'],'#111',W,'permit']])
  for(const v of V){const t0=performance.now();let t='',got;try{t=await R.words(vary(text(l,f,b),v));got=R.meaning(t).kind}catch(e){got=String(e)}out.push([n,v,got===want,got,t,Math.round(performance.now()-t0)])}
 return out}
// Opent de app in een frame en tikt zoals een gebruiker. Zet daarna je eigen opgeslagen plaats terug.
export async function keuze(){
 const out=[],oud={...localStorage},wacht=async(f,n=100)=>{while(n--){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false};
 for(const storing of[false,true]){
  localStorage.clear();const el=document.createElement('iframe');el.style='width:375px;height:800px';el.src='/';document.body.append(el);await new Promise(r=>el.onload=r);
  const w=el.contentWindow,d=w.document,$=i=>d.getElementById(i),echt=w.fetch;
  const plaats=async n=>{$('q').value=n;$('q').dispatchEvent(new w.Event('input'));await wacht(()=>[...$('qres').children].some(b=>b.firstChild.data===n));[...$('qres').children].find(b=>b.firstChild.data===n).click()};
  const klaar=n=>wacht(()=>$('place').textContent.includes(n)),tik=x=>d.querySelector(x).click(),aan=x=>d.querySelector(x).getAttribute('aria-pressed')==='true';
  await wacht(()=>$('place').textContent);await plaats('Harderwijk');await klaar('Harderwijk');tik('[data-o=paid]');tik('[data-f=ja]');
  out.push(['keuze staat',storing?'storing':'gewoon',aan('[data-o=paid]')&&aan('[data-f=ja]'),$('head').textContent]);
  if(storing){w.fetch=(u,...a)=>String(u).includes('regels/')?Promise.reject(Error('storing')):echt.call(w,u,...a);await plaats('Rotterdam');await wacht(()=>$('head').textContent==='Dat weet ik nu niet');w.fetch=echt;await wacht(()=>{w.dispatchEvent(new w.Event('online'));return $('place').textContent.includes('Rotterdam')})}
  else{await plaats('Rotterdam');await klaar('Rotterdam')}
  out.push(['andere plaats',storing?'storing':'gewoon',$('place').textContent.includes('Rotterdam')&&!d.querySelector('#opts [aria-pressed=true]')&&$('head').textContent!=='Volgens het bord gratis',$('head').textContent]);
  // Zonder keuze staat er in het kaartje geen antwoord, ook niet als de gemeente een algemeen antwoord heeft.
  await plaats('Hoofddorp');await klaar('Hoofddorp');out.push(['kaartje zonder keuze',storing?'storing':'gewoon',!/^(Ja|Nee)\b/.test($('keus').textContent),$('keus').textContent]);
  el.remove()}
 localStorage.clear();Object.assign(localStorage,oud);return out}
