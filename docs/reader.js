// Leest een foto van een bord op het apparaat zelf. Er wordt niets verstuurd.
window.SignReader=(()=>{
 const base=new URL('lib/',document.currentScript.src).href;
 const canvas=(src,max)=>{const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);return c};

 // Kleur: 1 = rood, 2 = blauw, 0 = iets anders
 const colour=(r,g,b)=>{const mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);if(mx<35||d/mx<.38)return 0;
  const hue=(mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4)*60;return hue<18||hue>335?1:hue>190&&hue<250?2:0};

 // Zoekt een rode ring met blauw erin. Twee rode armen = E1 (één streep), vier = E2 (kruis).
 function shape(src){
  const c=canvas(src,480),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,m=new Uint8Array(w*h),seen=new Uint8Array(w*h);
  for(let i=0;i<m.length;i++)m[i]=colour(d[i*4],d[i*4+1],d[i*4+2]);
  let best=null;
  for(let i=0;i<m.length;i++){if(m[i]!==1||seen[i])continue;
   let x0=w,x1=0,y0=h,y1=0,n=0;const q=[i];seen[i]=1;
   while(q.length){const j=q.pop(),x=j%w,y=(j-x)/w;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const k=Y*w+X;if(m[k]===1&&!seen[k]){seen[k]=1;q.push(k)}}}
   const W=x1-x0+1,H=y1-y0+1;if(Math.min(W,H)<28||W/H<.55||W/H>1.8)continue;
   const at=(r,t)=>m[Math.round((y0+y1)/2+Math.sin(t)*r*H/2)*w+Math.round((x0+x1)/2+Math.cos(t)*r*W/2)];
   const N=180;let ring=0;for(let t=0;t<N;t++)if([.76,.82,.88].some(r=>at(r,t*2*Math.PI/N)===1))ring++;
   if(ring/N<.8)continue;
   const arms=r=>{const v=[];let blue=0;for(let t=0;t<N;t++){const k=at(r,t*2*Math.PI/N);v.push(k===1);if(k===2)blue++}
    let runs=0;for(let t=0;t<N;t++)if(v[t]&&v[(t+1)%N]&&!v[(t+N-1)%N])runs++;return{runs,blue:blue/N}};
   const a=[.38,.45,.52].map(arms);if(a.some(z=>z.blue<.3))continue;
   const count=k=>a.filter(z=>z.runs===k).length,sign=count(2)>=2?'e1':count(4)>=2?'e2':null;
   if(sign&&(!best||n>best.n))best={sign,n}}
  return best&&best.sign}

 // Vanaf deze gelijkenis is het een rolstoel. Gemeten: rolstoelen .63 en hoger, andere tekens en letters .56 en lager.
 const LIKE=.6;
 // De rolstoel als lijntekening, breedte x hoogte in hokjes. Licht vervaagd, zodat een kleine afwijking niet uitmaakt.
 const soft=(a,W,H)=>{const o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let n=0;for(let b=-1;b<2;b++)for(let e=-1;e<2;e++)if(y+b>=0&&y+b<H&&x+e>=0&&x+e<W)n+=a[(y+b)*W+x+e];o[y*W+x]=n/9}return o};
 let chairs;
 const chair=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.scale(W,H);x.fillStyle=x.strokeStyle='#fff';x.lineWidth=.09;x.lineJoin='round';
  x.beginPath();x.arc(.36,.08,.08,0,7);x.fill();
  x.beginPath();x.moveTo(.36,.16);x.lineTo(.38,.52);x.lineTo(.68,.52);x.lineTo(.84,.86);x.lineTo(.98,.8);x.moveTo(.37,.33);x.lineTo(.64,.33);x.stroke();
  x.beginPath();x.ellipse(.37,.68,.32,.27,0,.35,4.25);x.stroke();
  const d=x.getImageData(0,0,W,H).data;return{W,H,a:soft(Float32Array.from({length:W*H},(_,i)=>d[i*4+3]/255),W,H)}};
 // De vier hoeken van een schuin bord: de grootste vierhoek in de omtrek
 const corners=pts=>{pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=l=>{const v=[];for(const p of l){while(v.length>1&&turn(v.at(-2),v.at(-1),p)<=0)v.pop();v.push(p)}v.pop();return v};
  const u=[...half(pts),...half(pts.slice().reverse())],n=u.length;let best=0,q=null;
  for(let i=0;i<n;i++)for(let k=i+2;k<n;k++){let s=0,t=0,a,b;for(let j=i+1;j<k;j++){const z=Math.abs(turn(u[i],u[k],u[j]));if(z>s){s=z;a=j}}
   for(let j=k+1;j<n+i;j++){const z=Math.abs(turn(u[i],u[k],u[j%n]));if(z>t){t=z;b=j%n}}if(a!=null&&b!=null&&s+t>best){best=s+t;q=[u[i],u[a],u[k],u[b]]}}
  if(!q)return null;
  // Begin linksboven, dan met de klok mee
  const i=q.reduce((m,p,j)=>p[0]+p[1]<q[m][0]+q[m][1]?j:m,0);return[0,1,2,3].map(j=>q[(i+j)%4])};
 // Hoe goed lijkt iets op het onderste deel van het bord op een rolstoel? 1 = precies gelijk. "white" zegt of een punt wit is.
 function wheelchair(q,white){
  const W=64,H=96,[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx=x0-x1+x2-x3,dy=y0-y1+y2-y3,D=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2);if(!D)return 0;
  const g=(dx*(y3-y2)-(x3-x2)*dy)/D,k=((x1-x2)*dy-dx*(y1-y2))/D,flat=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H,z=g*u+k*v+1;
   flat[y*W+x]=white(Math.round(((x1-x0+g*x1)*u+(x3-x0+k*x3)*v+x0)/z),Math.round(((y1-y0+g*y1)*u+(y3-y0+k*y3)*v+y0)/z))}
  const a=soft(flat,W,H);chairs||=[24,28,32,36,40,44].flatMap(w=>[28,32,36,40,44,48].map(h=>chair(w,h)));let best=0;
  for(const t of chairs){const n=t.W*t.H;let tm=0,tt=0;for(const v of t.a){tm+=v;tt+=v*v}tm/=n;tt-=n*tm*tm;
   for(let Y=Math.round(H*.36);Y+t.H<=H;Y+=2)for(let X=2;X+t.W<=W-2;X+=2){let s=0,ss=0,st=0;
    for(let y=0;y<t.H;y++)for(let x=0,i=(Y+y)*W+X,j=y*t.W;x<t.W;x++,i++,j++){const v=a[i];s+=v;ss+=v*v;st+=v*t.a[j]}
    const e=ss-s*s/n;if(e>1)best=Math.max(best,(st-s*tm)/Math.sqrt(e*tt))}}
  return best}

 // Zoekt een blauw bord met een witte P. Twee tekens naast elkaar onder de P (hand met pas, hand met munt) = betaald. Een rolstoel = gehandicaptenplek.
 // Eerst fel blauw. Lukt dat niet, dan ook valer blauw, door licht op het bord. Daarna ook donker blauw: in de avond is het bord veel donkerder dan de lucht of een lamp.
 // Niets gevonden? Dan nog eens op een grotere foto: het bord kan klein in beeld staan.
 function panel(src){
  let found=null,last=0;
  for(const max of[480,960]){const c=canvas(src,max),w=c.width,h=c.height;if(w===last)break;last=w;const d=c.getContext('2d').getImageData(0,0,w,h).data;
   for(const dark of[.35,.18])for(const pale of[.7,.62,.55]){const z=plain(d,w,h,pale,dark);if(z==='paid'||z==='gpk')return z;found||=z}
   if(found)break}
  return found}
 function plain(d,w,h,pale,dark){
  const m=new Uint8Array(w*h);let top=0;for(let i=0;i<m.length;i++)top=Math.max(top,d[i*4+2]);
  for(let i=0;i<m.length;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];m[i]=b>top*dark&&(b-r)/b>pale&&b>g*1.25?1:0}
  // Aaneengesloten vlakken met waarde v binnen een kader
  const parts=(a,W,H,v)=>{const s=new Uint8Array(W*H),out=[];for(let i=0;i<a.length;i++){if(a[i]!==v||s[i])continue;
    const p=[i];s[i]=1;let x0=W,x1=0,y0=H,y1=0;for(let n=0;n<p.length;n++){const j=p[n],x=j%W,y=(j-x)/W;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
     for(const[X,Y]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(X<0||Y<0||X>=W||Y>=H)continue;const k=Y*W+X;if(a[k]===v&&!s[k]){s[k]=1;p.push(k)}}}
    out.push({p,x0,x1,y0,y1,w:x1-x0+1,h:y1-y0+1})}return out};
  let found=null;
  for(const b of parts(m,w,h,1).filter(b=>b.w>=30&&b.h>=40&&b.p.length>b.w*b.h*.35).sort((a,b)=>b.p.length-a.p.length).slice(0,4)){
   const W=b.w,H=b.h,a=new Uint8Array(W*H);for(const j of b.p){const x=j%w;a[((j-x)/w-b.y0)*W+x-b.x0]=1}
   // Alleen vlakken die helemaal door blauw omringd zijn
   const inner=parts(a,W,H,0).filter(q=>q.x0>0&&q.y0>0&&q.x1<W-1&&q.y1<H-1&&q.p.length>=6);
   // Van dichtbij en van onderen lijkt de letter breder dan hoog
   let tilt;const P=inner.filter(q=>q.h>H*.2&&q.h>q.w*.7&&q.h<q.w*2.6).sort((a,b)=>b.p.length-a.p.length).find(q=>[0,-6,6,-12,12,-18,18].some(deg=>{
    // Zet de letter recht en kijk of het een P is: steel links, open oog, niets rechtsonder
    const C=Math.cos(deg*Math.PI/180),S=Math.sin(deg*Math.PI/180);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const j of q.p){const x=j%W,y=(j-x)/W,u=x*C+y*S,v=y*C-x*S;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    const at=(x0,x1,y0,y1)=>{let n=0;for(let a=0;a<8;a++)for(let e=0;e<8;e++){const u=u0+(x0+(x1-x0)*(a+.5)/8)*(u1-u0),v=v0+(y0+(y1-y0)*(e+.5)/8)*(v1-v0);
     const X=Math.round(u*C-v*S)+b.x0,Y=Math.round(u*S+v*C)+b.y0;if(X>=0&&Y>=0&&X<w&&Y<h&&m[Y*w+X]!==1)n++}return n/64};
    const z=[at(.05,.2,.1,.9),at(.42,.6,.24,.36),at(.62,1,.76,1),at(.4,.65,.02,.1),at(.84,.96,.22,.38)];
    tilt=[C,S,v1,u1-u0];return z[0]>.7&&z[1]<.35&&z[2]<.15&&z[3]>.5&&z[4]>.5}));
   if(!P)continue;
   // Tekens onder de P, rechtgezet en samengevoegd als ze boven elkaar staan
   const[C,S,foot,pw]=tilt,sg=[];
   for(const q of inner){if(q===P)continue;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const j of q.p){const x=j%W,y=(j-x)/W,u=x*C+y*S,v=y*C-x*S;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    if(v0>foot)sg.push({u0,u1,v0,v1,n:q.p.length})}
   sg.sort((a,b)=>a.u0-b.u0);const gr=[];for(const q of sg){const g=gr.at(-1);if(g&&q.u0<=g.u1){g.u1=Math.max(g.u1,q.u1);g.v0=Math.min(g.v0,q.v0);g.v1=Math.max(g.v1,q.v1);g.n+=q.n}else gr.push({...q})}
   const all=gr.reduce((n,g)=>n+g.n,0),big=gr.filter(g=>g.n>all*.08);
   // Handjes zijn breed; cijfers en letters zijn smal en hoog. Is de P platgedrukt, dan zijn de tekens dat ook.
   const flat=Math.min(1,P.h/P.w/1.5);
   const two=big.length===2&&big.every(g=>g.n>all*.25&&g.u1-g.u0>pw*.35&&g.u1-g.u0>(g.v1-g.v0)*.8/flat);
   if(two)return'paid';found='p';
   const own=new Set(P.p.map(j=>((j-j%W)/W+b.y0)*w+j%W+b.x0)),q=corners(b.p.map(j=>[j%w,(j-j%w)/w]));
   if(q&&wheelchair(q,(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x]!==1&&!own.has(y*w+x)?1:0)>LIKE)return'gpk'}
  return found}

 // Zekere woorden op het bord. Bij twijfel liever niets dan een verkeerd "gratis".
 function meaning(text){
  const t=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9.,:\-\s]/g,' ').replace(/\s+/g,' ');
  const card=/gehandi|invalide|\bgpk\b/.test(t),free=/\bgratis\b/.test(t)&&!/(niet|geen|nooit)\s(\w+\s){0,2}gratis/.test(t);
  const max=t.match(/max[a-z.]*\s*(\d{1,2})\s*(uur|u\b|h\b|min)/);
  let kind=null;
  if(card&&free)kind='free';
  else if(/betaald|betaal|automaat|parkeerapp|zonecode/.test(t))kind='paid';
  else if(/vergunning/.test(t))kind='permit';
  else if(/blauwe zone|parkeerschijf/.test(t)&&!card)kind='blue';
  return{kind,max:max?max[1]+(max[2]==='min'?' minuten':' uur'):null}}

 let worker;
 const load=()=>worker||=(async()=>{
  if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'tesseract.min.js';s.onload=ok;s.onerror=()=>no(new Error('lezer niet geladen'));document.head.append(s)});
  const w=await Tesseract.createWorker('nld',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base,workerBlobURL:false});
  await w.setParameters({tessedit_pageseg_mode:'11'});return w})().catch(e=>{worker=null;throw e});
 // Leest de tekst. Lukt dat niet, dan nog eens: gedraaid of vergroot, tot ongeveer 6 seconden.
 const turned=(src,deg,k)=>{const b=canvas(src,1600),c=document.createElement('canvas'),z=Math.min(k,2400/Math.max(b.width,b.height));c.width=b.width*z;c.height=b.height*z;const x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.scale(z,z);x.drawImage(b,-b.width/2,-b.height/2);return c};
 async function words(src){const w=await load(),t0=performance.now();let first='';
  for(const[deg,k,auto]of[[0,1,true],[0,2,false],[-11,1,false],[11,1,false]]){
   if(first!==''&&performance.now()-t0>6000||performance.now()-t0>9000)break;
   const{data}=await w.recognize(turned(src,deg,k),{rotateAuto:auto},{text:true,blocks:true}),all=[];
   for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines)for(const x of l.words)all.push(x);
   let text=all.filter(x=>x.confidence>=60).map(x=>x.text).join(' ');
   // Een onduidelijk "niet" of "geen" telt altijd mee: nooit ten onrechte "gratis" zeggen.
   if(all.some(x=>x.confidence<60&&/^(n[il1]et|geen)$/i.test(x.text)))text=text.replace(/gratis/gi,'niet gratis');
   if(meaning(text).kind)return text;
   if(text.length>first.length)first=text;
   if(/gratis/i.test(text)&&/niet|geen/i.test(text))break}
  return first}
 return{shape,panel,meaning,words}})();
