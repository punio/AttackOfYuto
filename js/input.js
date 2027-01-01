// ---------- 操作 ----------
const go=k=>{if(mode==='play'&&send(k,S.lane)&&!calm)$('u'+k).animate([{transform:'scale(.86)',filter:'brightness(1.7)'},{transform:'scale(1.12)',filter:'brightness(1.3)'},{transform:'none',filter:'none'}],{duration:260,easing:'ease-out'})};
cv.addEventListener('contextmenu',e=>e.preventDefault());const KEY={ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1};
addEventListener('keydown',e=>{
  if(mode==='route'&&e.code in KEY){e.preventDefault();wake();if(!e.repeat)route(KEY[e.code]);return}
  if(mode!=='play')return;wake();
  if(/^(Digit|Numpad)[123]$/.test(e.code)){if(!e.repeat)go(+e.code.slice(-1)-1)}
  else if(e.code==='Space'){e.preventDefault();if(!e.repeat)fever()}
});
addEventListener('keyup',e=>{if(e.code==='Space'&&mode==='play')e.preventDefault()});

$('btns').innerHTML=[0,1,2].map(i=>`<button id="u${i}"><canvas width="126" height="126"></canvas><span></span><small></small></button>`).join('')+'<button id="fever"><i></i><span>フィーバー</span><span id="fl" class="big">0%</span><small id="fd"></small></button>';
[0,1,2].forEach(i=>{const b=$('u'+i);b.addEventListener('pointerdown',e=>{if(!e.button){wake();go(i)}});b.onclick=e=>{if(!e.detail)go(i)}}); // detail 0 = Enterキーなど
function dress(hide){ // 今回の3体の絵と名前をボタンに出す。hide はガチャが開く前
  const now=TEAM;now.forEach((d,i)=>{const [c,n,m]=$('u'+i).children,g=c.getContext('2d'),s=CHARS[d.c].sp[d.k];g.clearRect(0,0,126,126);
    n.textContent=hide?'？？？':nameOf(d);n.style.fontSize=!hide&&nameOf(d).length>5?'11.5px':'';m.textContent=hide?'':'マナ '+d.cost;if(hide){c.dataset.for='';return}
    const id=c.dataset.for=d.c+'-'+d.k;s.ready.then(()=>{if(c.dataset.for!==id||!s.i)return;const z=126/Math.max(s.w,s.h);g.clearRect(0,0,126,126);g.imageSmoothingQuality='high';g.drawImage(s.i,63-s.w*z/2,63-s.h*z/2,s.w*z,s.h*z)})});
}
$('fever').onclick=()=>{wake();if(mode==='play')fever()};
const muteText=()=>$('mute').textContent=sound?'音 ON':'音 OFF';
$('mute').onclick=()=>{sound=!sound;wake();muteText();try{localStorage.setItem('slime-mute',sound?'0':'1')}catch{}};

const was={};const set=(id,v,f)=>{if(was[id]!==v){was[id]=v;f(v)}};
let scoreShown=0;
function hud(){
  scoreShown+=(UP.score-scoreShown)*.2;if(UP.score-scoreShown<1)scoreShown=UP.score;
  set('lv','ステージ '+UP.stage,v=>$('lv').textContent=v);
  set('time',Math.max(0,S.t).toFixed(1),v=>$('time').textContent=v+'秒');set('low',S.t<10,v=>$('time').className=v?'big low':'big');
  set('score',Math.round(scoreShown),v=>$('score').textContent=v.toLocaleString()+'点');
  set('hp',S.shown.toFixed(3),v=>$('hp').firstChild.style.transform=`scaleX(${v})`);set('hpt',`${world().name} ${Math.max(0,Math.ceil(S.hp))} / ${S.max}`,v=>$('hp').lastChild.textContent=v);
  TEAM.forEach((u,i)=>set('can'+i,mode==='play'&&S.mana>=u.cost,v=>$('u'+i).classList.toggle('ready',v)));
  const free=S.fever>0,mf=manaFever();set('mana',(S.mana/manaMax()).toFixed(3),v=>$('mana').firstChild.style.transform=`scaleX(${v})`);set('manat',(mf?'超回復！ ':'')+'マナ '+Math.floor(S.mana),v=>$('mana').lastChild.textContent=v);
  const p=free?S.fever/(CFG.feverTime+UP.fever):S.gauge/100;set('fe',p.toFixed(2),v=>$('fever').firstChild.style.transform=`scaleY(${v})`);
  // フィーバーボタン: ためている間も、次に何が起こるかを出す
  const d=TEAM[S.fk],ok=S.gauge>=100&&feverTarget(),who=d?nameOf(d):'マナ超回復';
  set('fn',free?who:'フィーバー',v=>{const e=$('fever').children[1];e.textContent=v;e.style.fontSize=v.length>5?'11.5px':''});
  set('fd',free?(d?`体力${CFG.feverPower}倍<br>攻撃${CFG.feverPower}倍<br>速さ${CFG.feverSpeed}倍`:`マナ回復${CFG.feverRegen}倍<br>全員の速さ・<br>攻撃アップ`)
    :d?`${who}<br>${S.gauge>=100&&!ok?'の出撃待ち':`能力${CFG.feverPower}倍`}`:`マナ回復${CFG.feverRegen}倍<br>全員もアップ`,v=>$('fd').innerHTML=v);
  set('fl',free?S.fever.toFixed(1)+'秒':ok?'押せ！':Math.floor(S.gauge)+'%',v=>$('fl').textContent=v);set('on',ok&&!free,v=>$('fever').classList.toggle('on',v));
}
