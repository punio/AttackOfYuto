// ---------- 絵 ----------
// キャラ絵。描き直したら art/embed.ps1 を実行すると ART に埋め込まれる。数字はゲーム内での身長
// 毎コマ回転させると大群で重いので、傾き7段階の絵を画面サイズに合わせて先に作っておく
function fit(s,k){
  if(!s.i)return;if(s.still){const c=s.c=document.createElement('canvas');c.width=Math.ceil(s.w*k);c.height=Math.ceil(s.h*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s.i,0,0,c.width,c.height);return}
  const amp=s.h>70?.07:.17;s.fw=s.w+s.h*amp*2.2;s.fh=s.h+s.w*amp*1.2;
  s.f=[-3,-2,-1,0,1,2,3].map(n=>{const c=document.createElement('canvas');c.width=Math.ceil(s.fw*k);c.height=Math.ceil(s.fh*k);const g=c.getContext('2d');
    g.imageSmoothingQuality='high';g.translate(c.width/2,(s.fh-s.w*amp*.6)*k);g.rotate(n/3*amp);g.drawImage(s.i,-s.w*k/2,-s.h*k,s.w*k,s.h*k);return c});
}
let vw=1,vh=1,dpr=1,sc=1,ox=0,oy=0,bg;
const PICS=[];
function pic(id,h,still){const s={w:h,h,still},i=new Image();PICS.push(s);s.ready=new Promise(ok=>{i.onerror=ok;i.onload=()=>{s.w=h*i.width/i.height;s.i=i;fit(s,dpr*sc);ok()}});i.src=ART[id];return s}
// ---------- 選べるキャラ。強さは同じで、絵と名前だけ変わる ----------
const CHARS=[
  {id:'yuto',name:'Yuto',dust:'#2b1238',art:['yuto1','bomb','tank','gold']},
  {id:'piyo',name:'ピヨ',dust:'#7ccbe2',art:['piyo1','piyo-bomb','piyo-tank','piyo-gold']},
  {id:'fuji',name:'フジさん',dust:'#00a2e8',art:['fuji1','fuji-bomb','fuji-tank','fuji-gold']},
].map(c=>({...c,sp:c.art.map((a,i)=>pic(a,({yuto:[46,60,80,104],piyo:[38,58,78,100],fuji:[42,62,76,98]})[c.id][i]))}));
// ---------- 舞台。from のステージから切り替わる ----------
const JP=['tower-bow','tower-cannon','tower-ice'].map(n=>pic(n,66,1)),TK=['tower-signal','tower-vending','tower-aircon'].map(n=>pic(n,66,1));
const WORLDS=[
  {from:1,name:'名古屋城',castle:pic('castle-nagoya',126,1),towers:JP,back:pic('back-nagoya',52,1),props:[pic('prop-pine',50,1)],crack:1,
   sky:['#6fc3f7','#dff4ff'],ground:'#7fd14f',stripe:'#93de62',tuft:'#5fb234',slot:'#5fb23499',road:[[50,INK],[44,'#f0cf8e'],[34,'#ffe5b0']]},
  {from:5,name:'松本城',castle:pic('castle',126,1),towers:JP,back:pic('back-matsumoto',78,1),props:[pic('prop-sakura',54,1)],crack:1,petals:1,
   sky:['#4f9fe8','#d8ecff'],ground:'#b4d873',stripe:'#c3e386',tuft:'#8ab648',slot:'#8ab64899',road:[[50,INK],[44,'#cbb9a3'],[34,'#e6d8c4']]},
  {from:10,name:'東京タワー',castle:pic('castle-tokyo',128,1),towers:TK,back:pic('back-tokyo',76,1),props:[pic('prop-building',68,1),pic('prop-taxi',26,1)],crack:.55,city:1,
   sky:['#1d2a5c','#ff9a5c'],ground:'#93a0b3',stripe:'#a2aec0',tuft:'#7b889c',slot:'#6c798e99',road:[[50,INK],[44,'#eef1f6'],[38,'#4b5263']]},
];
// 5ステージごとに次の舞台へ。3つを1周するたびに色が抜ける: 0 色あり / 1 彩度を落とす / 2 白黒の濃淡 / 3 白黒くっきり
const TONES=['','色あせた','灰色の','白黒の'],WC={};
const world=()=>{const i=Math.floor(UP.stage/5);return WC[i]??=(()=>{const tone=Math.min(3,Math.floor(i/3)),w=WORLDS[i%3];return{...w,tone,name:TONES[tone]+w.name}})()};
function recolor(c,tone){ // canvas の色を直接書き換える(ctx.filter が使えないブラウザでも動く)
  if(!tone||!c.width||!c.height)return c;
  const g=c.getContext('2d');let im;try{im=g.getImageData(0,0,c.width,c.height)}catch{return c} // file: direct open
  const d=im.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const y=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
    if(tone===1)for(let j=0;j<3;j++)d[i+j]=y+(d[i+j]-y)*.3;
    else d[i]=d[i+1]=d[i+2]=tone===2?y:(y-125)*5+128}
  g.putImageData(im,0,0);return c;
}
function toned(s,tone){ // 城とタワーの絵の、色を抜いた版(作ったら使い回す)
  if(!tone||!s.c)return s;const m=s.tn??={};
  if(m[tone]?.src!==s.c){const c=document.createElement('canvas');c.width=s.c.width;c.height=s.c.height;c.getContext('2d').drawImage(s.c,0,0);m[tone]={w:s.w,h:s.h,src:s.c,c:recolor(c,tone)}}
  return m[tone];
}
const cv=$('c'),cx=cv.getContext('2d');
function resize(){
  const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;
  vw=r.width;vh=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;sc=Math.min(vw/W,vh/H);ox=(vw-W*sc)/2;oy=vh-H*sc;for(const s of PICS)fit(s,dpr*sc);paint();
}
let painted;
function paint(){ // 動かない背景を1枚に描いておく
  const w=world(),PATH=S.map.path,SLOTS=S.map.slots,HZ=76;painted=w.name+S.map.short;
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const g=bg.getContext('2d');
  g.setTransform(dpr*sc,0,0,dpr*sc,ox*dpr,oy*dpr);g.lineJoin=g.lineCap='round';
  const x0=-ox/sc,x1=W-x0,y0=-oy/sc;let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  g.fillStyle=w.ground;g.fillRect(x0-1,y0-1,x1-x0+2,H-y0+2);
  if(w.city){g.fillStyle=w.stripe;for(let y=HZ;y<H;y+=66)for(let x=Math.floor(x0/66)*66;x<x1;x+=66)g.fillRect(x+3,y+3,60,60)}
  else{g.fillStyle=w.stripe;for(let y=HZ;y<H;y+=120)g.fillRect(x0,y,x1-x0,60);
    g.strokeStyle=w.tuft;g.lineWidth=2.5;for(let i=0;i<90*(x1-x0)/W;i++){const x=x0+R()*(x1-x0),y=HZ+12+R()*(H-HZ);g.beginPath();g.moveTo(x-4,y-5);g.lineTo(x,y);g.lineTo(x+4,y-6);g.stroke()}}
  const sky=g.createLinearGradient(0,y0,0,HZ);sky.addColorStop(0,w.sky[0]);sky.addColorStop(1,w.sky[1]);g.fillStyle=sky;g.fillRect(x0-1,y0-1,x1-x0+2,HZ-y0+1);
  if(w.back.c){const b=w.back,n=Math.ceil((x1-x0)/b.w/2+1);for(let i=-n;i<=n;i++){g.save();g.translate(200+(i+.34)*b.w,HZ-b.h/2+1);if(i%2)g.scale(-1,1);g.drawImage(b.c,-b.w/2-.3,-b.h/2,b.w+.6,b.h);g.restore()}}
  g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(x0-2,HZ);g.lineTo(x1+2,HZ);g.stroke();
  const line=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke()};
  for(const[lw,c]of w.road){g.lineWidth=lw;g.strokeStyle=c;PATH.forEach(line)}
  if(w.city){g.lineCap='butt';g.lineWidth=3;g.strokeStyle='#fff';g.setLineDash([14,14]);PATH.forEach(line);g.setLineDash([]);g.lineCap='round'}
  for(const s of SLOTS){g.fillStyle=w.slot;g.beginPath();g.ellipse(s.x,s.y+20,20,8,0,0,TAU);g.fill()}
  if(w.petals)for(let i=0;i<150*(x1-x0)/W;i++){g.fillStyle=i%3?'#ffd3e2':'#fff';g.beginPath();g.ellipse(x0+R()*(x1-x0),HZ+8+R()*(H-HZ),3,1.8,R()*3,0,TAU);g.fill()}
  const tr=[[200,590,.9],[200,470,1],[205,330,.8],[22,74,.9],[378,74,.9],[58,122,.75],[342,122,.75]];
  for(let x=-40;x>x0-30;x-=62)for(let y=100;y<H+20;y+=88){const e=R()*36;tr.push([x-e,y+R()*40,.9+R()*.5],[W-x+e,y+R()*40,.9+R()*.5])}
  tr.filter(([x,y])=>y<80||!PATH.some(p=>p.some(q=>Math.abs(q.x-x)<44&&q.y>y-38&&q.y<y+46))&&!SLOTS.some(s=>Math.hypot(s.x-x,s.y-y)<42)).sort((a,b)=>a[1]-b[1]).forEach(([x,y,s],i)=>{const p=w.props[i%3===2&&w.props[1]?1:0],h=p.h*s,pw=p.w*s;if(!p.c)return;
    g.fillStyle='#2b123833';g.beginPath();g.ellipse(x+3,y+20,pw*.42,5*s,0,0,TAU);g.fill();g.drawImage(p.c,x-pw/2,y+22-h,pw,h)});
  recolor(bg,w.tone);
}
Promise.all(PICS.map(s=>s.ready)).then(()=>{if(bg)paint()});
