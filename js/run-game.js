// ---------- 状態 ----------
let G,mode='demo',sound=true,rec=null; // mode: demo(題名の裏) / count / run / pick / goal
let paused=false,parts=[],says=[],shake=0,stop=0,flashA=0,flashC='#fff',big=null;
try{sound=localStorage.getItem('slime-mute')!=='1';rec=JSON.parse(localStorage.getItem('run-best'))}catch{}
if(!(rec&&rec.t>0&&Array.isArray(rec.s)))rec=null;
const newPerk=()=>({top:0,acc:1,slow:1,range:0,air:0,shield:0,smash:0,leap:0,need:C.comboDash});
function reset(){
  G={d:0,t:0,v:C.v0,y:0,vy:0,air:0,buf:0,atk:0,cd:0,inv:0,dash:0,hurt:0,foot:0,stepN:0,combo:0,maxCombo:0,hits:0,sinceDash:0,
    obs:[],next:1500,gate:1,perk:newPerk(),got:[],cards:null,splits:[0],last:'',topV:0};
  parts=[];says=[];shake=stop=flashA=0;big=null;
}
const prog=()=>G.d/C.len,topSpeed=()=>C.top+C.topEnd*prog()+G.perk.top;
const pace=()=>G.v*(G.dash>0?C.dashMul:1);   // 実際に進む速さ
const range=()=>(C.range+G.perk.range)+G.v*.05;
const GRAV=8*C.jumpH/C.jumpT**2,JUMPV=4*C.jumpH/C.jumpT;
const buzz=v=>{if(sound&&!calm&&!simming)try{navigator.vibrate?.(v)}catch{}};
let simming=false;

// ---------- 演出の部品。位置はコース上の場所 x と、地面からの高さ y ----------
function burst(x,y,n,cols,sp=260,r=6,k=0,up=120,fwd=0){if(simming)return;for(let i=0;i<n&&parts.length<420;i++){const a=rnd(TAU),v=rnd(sp,sp*.25),l=rnd(.7,.3);parts.push({x,y,vx:Math.cos(a)*v+fwd,vy:Math.sin(a)*v+up,l,m:l,r:rnd(r,r*.5),c:pick(cols),k,a:rnd(TAU),w:rnd(12,-12)})}}
function ring(x,y,R,c,l=.35){if(!simming)parts.push({x,y,vx:0,vy:0,l,m:l,r:R,c,k:3})}
function say(x,y,s,size,c,l=.7){if(simming)return;if(says.length>8)says.shift();says.push({x,y,s,size,c,l,m:l})}
function shout(s,c='#ffd21f',l=1.1,sub=''){big={s,c,l,m:l,sub}}
const bump=v=>{if(!calm)shake=Math.min(16,Math.max(shake,v))},flash=(c,a)=>{if(!calm){flashC=c;flashA=a}};

// ---------- 障害物 ----------
const KIND={low:{w:58,h:42,act:0,pics:['run-low-rock','run-low-log','run-low-bucket']},tall:{w:78,h:168,act:1,pics:['run-tall-crates','run-tall-sign','run-tall-totem']},air:{w:58,h:62,act:1,base:72,pics:['run-air-balloon']}};
const add=(k,x)=>G.obs.push({k,x,K:KIND[k],pic:pick(KIND[k].pics),fly:0,y:KIND[k].base||0,vx:0,vy:0,a:0,w:0,ph:rnd(TAU)});
function spawn(){ // 見える範囲の先まで、進み具合に合った並びを置いていく。間隔は秒数なので、速くなるほど広がる
  while(G.next<G.d+1900&&G.next<C.len-700){
    const p=G.next/C.len,ok=PATTERNS.filter(q=>p>=q.from&&p<q.to),q=pick(ok),v=Math.max(G.v,C.v0);
    for(const e of q.s){if(typeof e==='number')G.next+=e*v;else if(e==='B'){add('low',G.next);add('air',G.next+4)}else add(e==='J'?'low':'tall',G.next)}
    G.next+=q.rest*rnd(1.15,.92)*(1-.12*p)*v;
  }
}
function good(o,just){ // うまくいった: 加速してコンボ
  const act=o.K.act;G.combo++;if(G.dash<=0)G.sinceDash++;G.maxCombo=Math.max(G.maxCombo,G.combo);
  G.v+=(just?C.just:C.clear)+(act?G.perk.smash:G.perk.leap);
  if(just)say(G.d+70,130,'ジャスト！',24,act?'#ff9cc4':'#a5e0ff');
  beep('ok',note(G.combo%15),.12,'triangle',.13);
  if(G.combo%5===0)say(G.d+20,175,G.combo+'コンボ',30,'#ffd21f',.9);
  if(G.sinceDash>=G.perk.need&&G.dash<=0){G.sinceDash=0;startDash(C.dash,'ダッシュ！')}
}
function startDash(s,msg){G.dash=Math.max(G.dash,s);if(msg)shout(msg,'#ffd21f',.8);flash('#ffd21f',.35);bump(8);buzz(40);ring(G.d,50,170,'#ffd21f',.5);burst(G.d,40,26,['#ffd21f','#ff3d8b','#5db7ff','#fff'],420,8,1);tune([523,784,1047,1568],50)}
function blast(o,pow=1){ // はねとばす
  o.fly=1;o.vx=pace()*.55+rnd(650,350)*pow;o.vy=rnd(950,620)*pow;o.w=rnd(16,-16);const y=o.y+o.K.h/2,c=o.K.act?PINK:BLUE;
  burst(o.x,y,14,[c,'#fff','#ffd21f'],420,9,0,160,G.v*.6);burst(o.x,y,7,['#fff','#ffd21f'],330,11,1,120,G.v*.5);ring(o.x,y,90,'#fff');bump(6);if(!simming&&!calm)stop=Math.max(stop,.03);boom(.2);buzz(18);
}
function crash(o){
  if(G.dash>0){blast(o,1.2);good(o,0);return}
  if(G.perk.shield>0){G.perk.shield--;G.inv=.5;blast(o);say(G.d+20,150,'みがわり！',26,'#7dffce');beep('sh',880,.2,'triangle',.14,1500);return}
  o.fly=1;o.vx=G.v*.7;o.vy=260;o.w=7;G.v=Math.max(170,G.v*(1-(1-C.hit)*G.perk.slow));G.inv=C.inv;G.hurt=.55;G.combo=0;G.sinceDash=0;G.hits++;
  burst(G.d+20,50,12,['#fff','#ff5a5a','#ffd21f'],260,10,1);say(G.d+20,150,'ゴツン！',30,'#ff5a5a');bump(12);flash('#ff3d1f',.3);buzz([30,30,60]);boom(.3);beep('hit',220,.25,'sawtooth',.08,70);
}
function jump(){
  if(G.y<=0&&G.vy<=0){G.vy=JUMPV;G.air=0}
  else if(G.air<G.perk.air){G.air++;G.vy=JUMPV*.92;ring(G.d,G.y,60,'#a5e0ff')}
  else{G.buf=.13;return}
  G.buf=0;const o=G.obs.find(o=>!o.fly&&!o.K.act&&o.x>G.d);if(o&&(o.x-G.d)/pace()<.27)o.just=1;
  burst(G.d-10,4,8,['#fff','#e9dcc0'],150,12,2,40,-60);beep('jump',330,.16,'square',.05,760);
}
function attack(){if(G.cd>0)return;G.atk=C.atk;G.cd=C.cd;beep('atk',500,.1,'sawtooth',.05,140)}

// ---------- 1コマ進める ----------
function step(dt){
  const slow=mode==='pick'?.05:1;dt*=slow;
  const live=mode==='run',was=G.d;
  if(live)G.t+=dt;
  const top=topSpeed();
  if(mode==='goal')G.v=Math.max(0,G.v-G.v*1.1*dt-60*dt);
  else if(G.v<top)G.v+=C.acc*G.perk.acc*(1-G.v/top)*dt+6*dt;else G.v-=(G.v-top)*.35*dt;
  G.topV=Math.max(G.topV,pace());
  G.d+=pace()*dt;G.dash=Math.max(0,G.dash-dt);G.inv-=dt;G.hurt-=dt;G.atk-=dt;G.cd-=dt;
  // ジャンプ
  if(G.y>0||G.vy>0){G.y+=G.vy*dt-GRAV*dt*dt/2;G.vy-=GRAV*dt;if(G.y<=0){G.y=0;G.vy=0;G.air=0;burst(G.d,4,6,['#fff','#e9dcc0'],130,11,2,30,-80);if(G.buf>0)jump()}}
  G.buf-=dt;
  // 足音。速いほどテンポが上がる
  if(G.y<=0&&(G.foot+=pace()*dt)>92){G.foot-=92;G.stepN++;if(live)beep('st',[98,98,147,98,131,98,165,147][G.stepN%8]*2,.07,'triangle',.06);if(G.v>380)burst(G.d-14,3,1,['#fff','#e9dcc0'],80,9,2,40,-G.v*.2)}
  if(mode!=='goal')spawn();
  for(const o of G.obs){
    if(o.fly){o.far=(o.far||0)+dt;if(o.far>.62){if(o.y>120){ring(o.x,o.y,34,"#fff",.3);burst(o.x,o.y,3,["#fff","#ffd21f"],120,10,1,0,G.v)}o.y=-999;continue}o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy-=900*dt;o.a+=o.w*dt;continue}
    if(mode==='goal')continue;
    const dx=o.x-G.d,w=o.K.w/2;
    if(o.K.act&&G.atk>0&&dx>-20&&dx-w<range()&&G.y+92>o.y&&G.y<o.y+o.K.h){const j=dx-w<48+G.v*.05;blast(o);good(o,j);continue}
    if(G.dash>0){if(dx<70){crash(o)}continue}
    if(G.inv>0){if(dx<-w)o.past=1;continue}
    if(dx<w+10&&dx>-w-8){ // 重なっている。見た目より少し甘く判定する
      const touch=o.k==='low'?G.y<o.K.h-10:o.k==='tall'?true:G.y+80>o.y+6&&G.y<o.y+o.K.h-6;if(touch){crash(o);continue}}
    if(dx<-w-8&&!o.past){o.past=1;if(!o.K.act)good(o,o.just)}
  }
  G.obs=G.obs.filter(o=>o.x>G.d-420&&o.x<G.d+3600&&o.y>-700);
  while(G.splits.length<=100&&G.d>=C.len*G.splits.length/100)G.splits.push(G.t);
  if(live&&G.gate<C.gates&&G.d>=C.len*G.gate/C.gates){G.gate++;openKuji()}
  if(live&&G.d>=C.len){G.t-=(G.d-C.len)/Math.max(1,pace());G.splits[100]=G.t;goal()}
}
function fx(dt){
  for(const p of parts){p.l-=dt;if(p.k!==3){p.vy-=(p.k===2?-30:620)*dt;if(p.k===2){p.vx*=1-dt*2;p.vy*=1-dt*2}p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt}}
  parts=parts.filter(p=>p.l>0);for(const s of says){s.l-=dt;s.y+=40*dt;s.x+=pace()*dt*(mode==='pick'?.05:1)}says=says.filter(s=>s.l>0);
  shake=Math.max(0,shake-dt*34);flashA=Math.max(0,flashA-dt*1.8);if(big&&(big.l-=dt)<=0)big=null;
}

// ---------- くじ ----------
function openKuji(){
  const ok=shuffle(PERKS.filter(p=>!p.ok||p.ok(G.perk)));G.cards=ok.slice(0,2);mode='pick';
  const i=G.gate-1,df=rec&&rec.s[i*100/C.gates]!==undefined?G.splits[i*100/C.gates]-rec.s[i*100/C.gates]:null;
  G.diff=df;if(!simming){ring(G.d,60,220,'#ffd21f',.5);flash('#fff',.5);tune([659,880,1109,1319],70);showKuji(i,df)}
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function draw1(i){ // 選んだほうの効き目を、おみくじで決める
  const p=G.cards[i];let r=Math.random(),L=LUCK.find(l=>(r-=l.p)<0)||LUCK[2];mode='run';G.cards=null;
  p.f(G.perk,L.n);G.got.push({p,L});startDash(C.dash,'');
  if(!simming){hideKuji();shout(L.t+'！',L.c,1.25,p.n+' '+p.u(L.n));if(L.n===3){burst(G.d+60,120,50,['#ffd21f','#ff3d8b','#5db7ff','#7dff8a','#fff'],620,10,1,260,G.v);tune([784,988,1175,1568,1976],60);bump(12);flash('#ffd21f',.6)}}
}
