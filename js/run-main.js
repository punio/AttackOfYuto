// ---------- 画面の切りかえ ----------
const over=$('over'),fmt=t=>{const c=Math.floor(t*100+1e-6);return`${c/6000|0}:${String((c/100|0)%60).padStart(2,'0')}.${String(c%100).padStart(2,'0')}`};
const diff=d=>`<em class="${d<=0?'fast':'late'}">${d<=0?'-':'+'}${Math.abs(d).toFixed(2)}秒</em>`;
const RANK=[[75,'富士山級'],[88,'白鳥級'],[110,'ワカサギ級'],[999,'さんぽ級']];
let armed=0,count=0,held={};
const panel=h=>{over.innerHTML=`<div class="panel">${h}</div>`;over.hidden=false;armed=performance.now()+450;$('ctl').inert=true;over.querySelector('button')?.focus({preventScroll:true})};
const closePanel=()=>{over.hidden=true;over.innerHTML='';$('ctl').inert=false;document.activeElement?.blur()};
function title(){
  reset();mode='demo';G.v=420;paused=false;hideKuji();
  panel(`<h1>湖畔を走り抜け</h1><p>山中湖をぐるっと1周するタイムアタック</p>
  <ul class="how"><li class="j"><b>▲ 青</b>はジャンプで跳びこえる</li><li class="a"><b>★ ピンク</b>はアタックで壊す</li></ul>
  <p>ぶつかるとスピードダウン。うまくいくほど速くなる！<br>とちゅうの鳥居で、強くなるくじが引けます</p>
  ${rec?`<p>自己ベスト <b class="best">${fmt(rec.t)}</b></p>`:''}<button id="go" class="go">スタート</button><a href="./">ゲームをえらぶ</a>`);
  $('go').onclick=start;
}
function start(){if(performance.now()<armed)return;wake();closePanel();reset();trail=[];mode='count';count=1.5;shout('よーい','#fff',.95);beep('c1',440,.2,'triangle',.14)}
function goal(){
  mode='goal';if(simming)return;
  const old=rec,best=!old||G.t<old.t;if(best){rec={t:G.t,s:G.splits.map(v=>+v.toFixed(2))};try{localStorage.setItem('run-best',JSON.stringify(rec))}catch{}}
  const me=G;shout('ゴール！','#ffd21f',2);flash('#fff',.8);bump(14);buzz([40,40,120]);tune([784,988,1175,1568,1175,1568,1976],95);
  for(let i=0;i<7;i++)setTimeout(()=>{if(G===me){burst(G.d+rnd(420,-80),rnd(300,140),30,['#ffd21f','#ff3d8b','#5db7ff','#7dff8a','#fff'],420,9,1,160);boom(.12)}},i*230);
  setTimeout(()=>{if(G!==me)return;
    panel(`<h2>${best?'自己ベスト！':'ゴール！'}</h2><p class="time">${fmt(G.t)}</p><p>${RANK.find(r=>G.t<r[0])[1]}${old?'　前のベストと '+diff(G.t-old.t):''}</p>
    <dl><div><dt>ぶつかった</dt><dd>${G.hits}回</dd></div><div><dt>最大コンボ</dt><dd>${G.maxCombo}</dd></div><div><dt>最高速</dt><dd>${Math.round(G.topV/10)}km/h</dd></div></dl>
    <p class="got">${G.got.map(x=>`<span>${x.L.t} ${x.p.n}</span>`).join('')}</p><button id="go" class="go">もう一度走る</button><a href="./">ゲームをえらぶ</a>`);$('go').onclick=start},2100);
}
function pause(){
  if(paused||mode==='demo'||mode==='goal'||!over.hidden)return;paused=true;
  panel('<h2>ひとやすみ</h2><button id="go" class="go">つづける</button><button id="re">最初から</button><a href="./">ゲームをえらぶ</a>');
  $('go').onclick=()=>{if(performance.now()<armed)return;closePanel();paused=false};$('re').onclick=()=>{if(performance.now()<armed)return;paused=false;hideKuji();start2()};
}
const start2=()=>{armed=0;start()};
// ---------- くじの画面: 左はジャンプ、右はアタックのボタンで選ぶ ----------
function showKuji(i,df){
  const k=$('kuji');k.innerHTML=`<p>${i*10}%通過！${df===null?'':'　ベストと '+diff(df)}</p>`+G.cards.map((p,j)=>`<button class="${j?'a':'j'}" data-i="${j}"><small>${j?'★ アタック':'▲ ジャンプ'}</small><b>${p.n}</b><span>${p.d}</span><i>${p.u(1)}〜${p.u(3)}</i></button>`).join('');
  k.hidden=false;armed=performance.now()+450;document.body.classList.add('pick');
}
function hideKuji(){$('kuji').hidden=true;document.body.classList.remove('pick')}
$('kuji').addEventListener('click',e=>{const b=e.target.closest('button');if(b)act(+b.dataset.i)});
// ---------- 操作 ----------
function act(i){
  if(paused||!over.hidden)return;wake();
  if(mode==='pick'){if(performance.now()>armed)draw1(i);return}
  if(mode==='run')i?attack():jump();
}
const lit=(i,on)=>$(i?'atk':'jmp').classList.toggle('on',on);
[['jmp',0],['atk',1]].forEach(([id,i])=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();lit(i,true);act(i)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>lit(i,false));b.addEventListener('click',e=>{if(e.detail===0)act(i)})});
cv.addEventListener('pointerdown',e=>{if(mode==='run')act(e.offsetX>cw/2?1:0)});
const KEY={Space:0,ArrowUp:0,KeyZ:0,KeyF:0,ArrowLeft:0,KeyX:1,KeyJ:1,Enter:1,ArrowRight:1};
addEventListener('keydown',e=>{
  if(e.code==='Escape'||e.code==='KeyP'){pause();return}
  const i=KEY[e.code];if(i===undefined||!over.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest?.('#hud button')&&(e.code==='Enter'||e.code==='Space'))return;
  e.preventDefault();if(e.repeat)return;lit(i,true);act(i)});
addEventListener('keyup',e=>{const i=KEY[e.code];if(i!==undefined)lit(i,false)});
addEventListener('blur',()=>{lit(0,false);lit(1,false)});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('pause').onclick=pause;
const muteText=()=>{$('mute').textContent=sound?'音あり':'音なし';$('mute').setAttribute('aria-pressed',sound)};muteText();
$('mute').onclick=()=>{sound=!sound;try{localStorage.setItem('slime-mute',sound?'0':'1')}catch{}wake();muteText()};

// ---------- 毎フレーム ----------
let before=0,rest=0;const put=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
function frame(t){
  requestAnimationFrame(frame);const dt=Math.min(.05,(t-before)/1000||0);before=t;if(paused)return;now=t/1000;
  if(mode==='count'){const a=count;count-=dt;if(a>.5&&count<=.5){shout('ドン！','#ffd21f',.7);beep('c2',880,.4,'triangle',.16);mode='run';burst(G.d,10,26,['#fff','#e9dcc0'],300,16,2,60,-200);bump(8)}}
  if(stop>0)stop-=dt;else if(mode!=='count'){rest+=dt;while(rest>=1/120){rest-=1/120;if(mode==='demo'){botPlay(.02);if(G.d>C.len*.9){reset();G.v=420}}step(1/120)}}
  fx(dt);draw();
  put('clock',mode==='demo'?'0:00.00':fmt(G.t));put('speed',Math.round(pace()/10)+'km/h');put('combo',G.combo>1&&mode!=='demo'?G.combo+'コンボ':'');
  const left=G.perk.need-G.sinceDash;$('dash').style.transform=`scaleX(${mode==='demo'?0:G.dash>0?1:clamp(1-left/G.perk.need,0,1)})`;put('dashText',G.dash>0?'ダッシュ中':`ダッシュまで ${Math.max(0,left)}`);$('gauge').classList.toggle('on',G.dash>0&&mode!=='demo');
}
title();requestAnimationFrame(frame);
// 2回目からは、変わっていない部品を通信なしで読み込む(attack.html と同じ sw.js)
if('serviceWorker' in navigator&&location.protocol!=='file:')new Promise(ok=>document.readyState==='complete'?ok():addEventListener('load',ok)).then(async()=>{try{
  await navigator.serviceWorker.register('sw.js');const r=await navigator.serviceWorker.ready;
  r.active.postMessage(performance.getEntriesByType('resource').map(e=>e.name).filter(n=>n.includes('?v=')));
}catch{}});
