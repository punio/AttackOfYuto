// ---------- ループ ----------
let prev=0,acc=0;const DT=1/60;
function tick(dt){ // 1コマぶん進める
  if(cut&&(cut.l-=dt)<=0){cut=null;if(mode==='play')feverGo()}
  if(stop>0){stop-=dt;fx(dt*.3);return}
  if(mode==='demo')runBot(dt);
  if(mode==='play'||mode==='demo'||mode==='win')step(dt);
  fx(dt);
  if(mode==='win'){ // 崩れるあいだ、連続で爆発する
    if(winT%.16<dt&&winT>.5){const x=rnd(275,125),y=rnd(115,20);rings.push({x,y,R:rnd(60,30),l:.3,m:.3,c:pick(FIRE)});burst(x,y,14,FIRE,320,6,3);burst(x,y,5,['#5a5266','#8b8fa8'],70,20,2);bump(8);boom(.2);if(Math.random()<.45)pop(x,y+20,pick(['ドーン！','バキバキ！','ドカーン！']),28,'#ff8a1f')}
    if((winT-=dt)<=0)choose();
  }
}
function frame(t){
  acc+=Math.min(.07,(t-prev)/1000||0);prev=t;
  while(acc>=DT){acc-=DT;tick(DT)}
  draw();if(cut)cutIn(cx,performance.now()/1000);hud();requestAnimationFrame(frame);
}
// 開発用: コンソールで SLIME.sim(true) を呼ぶと、お手本が何ステージまで行けるかを試算
window.SLIME={CFG,ROSTER,TOWERS,teams:[],nameOf,get team(){return TEAM},set team(a){TEAM=a;dress();resetUp()},CARDS,sets,usable,get state(){return{mode,stage:UP.stage,S,UP}},
  scores:[],setMode:id=>setMode(MODES.find(m=>m.id===id)),world,
  sim(smart=true,runs=20,way='',cap=60,team){this.scores=[];this.teams=[];const keep=[UP,S,mode,TEAM],res=[];const so=sound;sound=false;mode='sim';
    for(let r=0;r<runs;r++){TEAM=team||drawTeam();resetUp();this.teams.push(TEAM);for(;UP.stage<cap;UP.stage++){newStage();bot.next=1;bot.wait=0;mode='play';if(way)S.lane=way==='short'?S.map.short:1-S.map.short;let i=0;while(mode==='play'&&S.t>DT*2&&i++<9999){runBot(DT,smart);step(DT);parts=[];texts=[];rings=[];pops=[]}if(mode!=='win')break;pick(CARDS.filter(usable)).f(UP)}res.push(UP.stage);this.scores.push(UP.score)}
    [UP,S,mode,TEAM]=keep;sound=so;stop=0;shake=0;punch=0;flashA=0;rays=0;banner=null;return res.sort((a,b)=>a-b)}};

function start(d){
  TEAM=d&&d.team?d.team.map(i=>ROSTER[i]):drawTeam();begin();dress();muteText();
  if(d&&d.up&&d.up.stage){UP={...UP,...d.up};newStage();mode='pause';show(`<h2>ステージ ${UP.stage} から再開</h2><button class="go" id="cont">つづける</button>`,1);$('cont').onclick=()=>{wake();play()}}
  else{newStage();title();for(let i=0;i<420;i++){runBot(DT);step(DT);fx(DT)}}
  const ro=new ResizeObserver(resize);ro.observe(cv);resize();requestAnimationFrame(frame);
}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>mode==='demo'||mode==='over'?{}:{up:UP,team:TEAM.map(d=>ROSTER.indexOf(d))});
if(hot?.ready)hot.ready(start);else start(hot?.data??{});

// sw.js: keep the loaded parts in the browser, so unchanged parts are not downloaded again after an update
if('serviceWorker' in navigator&&location.protocol!=='file:')Promise.all(PICS.map(s=>s.ready)).then(async()=>{try{
  await navigator.serviceWorker.register('sw.js');const r=await navigator.serviceWorker.ready;
  r.active.postMessage(performance.getEntriesByType('resource').map(e=>e.name).filter(n=>n.includes('?v=')));
}catch{}});
