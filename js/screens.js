// ---------- 勝ち負けと画面 ----------
let winT=0;const WIN=2.1;
function win(){
  S.hp=0;
  if(mode==='demo'){newStage();return}
  mode='win';winT=WIN;rays=3;raysC='#ffd21f';flash('#fff',.75);zoom(.14);buzz([80,50,80,50,160]);wave(200,80,420,'#fff',.9);wave(200,80,300,'#ffd21f',.7);
  gain(Math.ceil(S.t)*50*UP.stage);stop=.18;bump(12);boom(.4);shout(world().name+'をぶっこわした！','#ffd21f',1.5);
  for(let i=0;i<5;i++)burst(rnd(260,140),rnd(100,40),26,PARTY,380,8,i%2?1:3,60);for(const x of[20,110,200,290,380])burst(x,20,26,PARTY,260,7,4,20);
  tune([523,659,784,1047,784,1047,1319],90);
}
function show(html,dim){$('ov').innerHTML=html;$('ov').className=dim?'dim':'';$('ov').hidden=false}
function armed(el,fn){const t=performance.now();el.onclick=()=>{if(performance.now()-t>450)fn()}} // 連打の誤タップ防止
function choose(){
  mode='pick';
  let c=[];const fill=UP.stage%5===0?CFG.reroll:0;UP.rr+=fill; // 引き直しは持ち越し式。ステージ5の倍数をクリアするたびに補給
  const deal=again=>{
    c=shuffle(CARDS.filter(x=>!c.includes(x))).slice(0,3); // 引き直すと、今の3枚以外から出る
    show(`<h2>ごほうびを1つ選ぶ</h2><p>のこり ${Math.ceil(S.t)}秒で突破、最大 ${S.maxCombo}コンボ</p><div id="cards">${c.map(x=>`<button class="${!usable(x)?'miss':x.i!==undefined?'only':x.rare?'rare':''}"><span class="big">${x.n}</span>${cardText(x)}<span class="tots">${totals(x)}</span></button>`).join('')}</div><button id="reroll"${UP.rr?'':' disabled'}>${UP.rr?`引き直す（あと${UP.rr}回）`:`引き直しは品切れ（ステージ${Math.floor(UP.stage/5+1)*5}で補給）`}${fill&&!again?`<em>＋${fill}回 補給！</em>`:''}</button>`,1);
    const bs=[...$('cards').children];
    bs.forEach((b,i)=>armed(b,()=>{c[i].f(UP);UP.stage++;tune([659,988],70);play()}));
    armed($('reroll'),()=>{if(UP.rr<1)return;UP.rr--;tune([440,554,659,880],45);deal(1)});
    if(again&&!calm)bs.forEach((b,i)=>b.animate([{transform:'rotateX(90deg) scale(.8)'},{transform:'rotateX(0) scale(1.05)',offset:.7},{transform:'none'}],{duration:320,delay:i*70,fill:'backwards',easing:'ease-out'}));
  };
  deal();
}
function lose(){
  if(mode==='demo'){newStage();return}
  mode='over';UP.score=Math.round(UP.score);tune([392,330,262,196],130);
  const rec=!UP.test&&UP.score>best,left=Math.max(1,Math.ceil(S.hp/S.max*100));if(rec){best=UP.score;try{localStorage.setItem(bestKey(),best)}catch{}}
  show(`<h2>${left<=25?'おしい！':'時間切れ'}</h2><p>${MODE.name}・ステージ ${UP.stage}、${world().name}の体力はあと ${left}%</p><p class="big" style="font-size:40px">${UP.score.toLocaleString()}</p><p>${rec?'自己ベスト更新！':'自己ベスト '+best.toLocaleString()}</p><button class="go" id="again">ガチャを引いてもう1回</button><button class="sub" id="change">難易度を変える</button>`,1);
  armed($('again'),fresh);armed($('change'),()=>{begin();newStage();banner=null;mode='demo';title()});
}
function play(){ // まず道を選ぶ。選ぶまで時間は進まない
  newStage();mode='route';banner=null;
  const w=world(),m=S.map,count=l=>S.towers.filter(t=>t.lane===l).length;
  const good=l=>{const a=TEAM.filter(d=>onRoad(d,l)).map(nameOf);return a.length?`<em>得意：${a.join('・')}</em>`:''};
  const card=l=>l===m.short?`<button id="r${l}" class="near"><span class="big">近道</span><span>道が短い</span><span>守りが激しい</span><span>すぐ城に届く</span><b>見えるタワー ${count(l)}</b>${good(l)}</button>`
    :`<button id="r${l}" class="far"><span class="big">遠回り</span><span>道が長い</span><span>守りはゆるそう…？</span><span>マナ回復アップ</span><b>見えるタワー ${count(l)}</b>${good(l)}</button>`;
  show(`<div class="ask"><span>${MODE.name}　ステージ ${UP.stage} ${w.name}</span><h2>どっちの道で攻める？</h2></div><div id="routes">${card(0)}${card(1)}</div>`);$('ov').className='route';
  for(const l of[0,1])armed($('r'+l),()=>route(l));
}
function route(l){
  if(mode!=='route')return;
  S.lane=l;mode='play';{const c=l===S.map.short?'#ff3d8b':'#38b6ff',q=S.map.path[l];flash(c,.4);zoom(.08);bump(6);buzz(30);for(let i=10;i<q.length;i+=14)burst(q[i].x,q[i].y,2,[c,'#fff'],190,7,1);wave(q[20].x,580,200,c,.6)}$('ov').hidden=true;tune([523,784],70);shout(l===S.map.short?'近道を強行突破！':'遠回りで攻める！',l===S.map.short?'#ff3d8b':'#5fc8ff',1.1);
}
// 確認用: URLの最後に #stage5 や #stage10 を付けると、そのステージから始まる(強化はおまかせ、ベストは記録しない)
function resetUp(){UP=newUp();sets().forEach(s=>s.f(UP))}
function begin(){resetUp();const n=Math.min(60,+(/^#stage(\d+)$/.exec(location.hash)||[])[1]||1);if(n>1){UP.test=1;UP.stage=n;UP.rr+=CFG.reroll*Math.floor((n-1)/5);for(let i=1;i<n;i++)pick(CARDS.filter(usable)).f(UP)}}
function fresh(){ // 毎回ガチャを引く。前回とまったく同じ3体にはしない
  wake();const old=TEAM.map(d=>d.i).join();do TEAM=drawTeam();while(TEAM.map(d=>d.i).join()===old);begin();newStage();gacha()}
let gachaRun=0;
const TYPEC=['#38b6ff','#ff8a1f','#ff3d8b'];
function spray(x,y,n,cols,dist,rain){ // ガチャ画面用の星と紙ふぶき(暗い幕の手前に出す)
  const box=$('gfx');if(!box||calm)return;
  for(let i=0;i<n;i++){const e=document.createElement('i'),a=rnd(TAU),d=rnd(dist,dist*.35),s=rnd(24,9),star=!rain&&i%3;
    e.style.cssText=`left:${rain?rnd(x*2):x}px;top:${rain?-20:y}px;width:${s}px;height:${star?s:s*.6}px;background:${pick(cols)};${star?'clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,81% 97%,50% 75%,19% 97%,30% 60%,0 38%,38% 36%)':''}`;
    box.append(e);
    const to=rain?`translate(${rnd(60,-60)}px,${y*2+60}px) rotate(${rnd(1080,-1080)}deg)`:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+40}px) rotate(${rnd(720,-720)}deg) scale(.2)`;
    e.animate([{transform:'none',opacity:1},{opacity:1,offset:.7},{transform:to,opacity:rain?1:0}],{duration:rain?rnd(2600,1500):rnd(1000,550),delay:rain?rnd(700):0,easing:rain?'linear':'cubic-bezier(.1,.8,.3,1)',fill:'both'}).onfinish=()=>e.remove();
  }
}
function gacha(){ // カプセルが1つずつ光って開き、今回の3体が決まる
  mode='gacha';banner=null;dress(1);const run=++gachaRun;let open=0,fast=false;
  show(`<div id="gfx"></div><h2 id="gt">出撃する仲間</h2><div id="caps">${TEAM.map(()=>'<div class="cap shut"><i></i><b>？？？</b></div>').join('')}</div><div id="sets"></div><button class="go" id="gachago">全部あける</button>`,1);$('ov').className='dim gacha';
  const caps=[...$('caps').children],alive=()=>run===gachaRun&&mode==='gacha';
  const at=e=>{const a=e.getBoundingClientRect(),b=$('ov').getBoundingClientRect();return[a.left-b.left+a.width/2,a.top-b.top+a.height/2]};
  const light=(c,o,ms)=>{if(calm)return;const e=document.createElement('u');e.style.background=c;$('gfx').append(e);e.animate([{opacity:o},{opacity:0}],{duration:ms,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove()};
  const ring=(x,y,c)=>{if(calm)return;for(let i=0;i<2;i++){const e=document.createElement('s');e.style.cssText=`left:${x}px;top:${y}px;border-color:${i?'#fff':c}`;$('gfx').append(e);e.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(-50%,-50%) scale(${i?3.4:2.4})`,opacity:0}],{duration:650,delay:i*90,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove()}};
  const heat=()=>{const e=caps[open];if(!alive()||!e)return;e.classList.add('hot');e.style.setProperty('--c',TYPEC[TEAM[open].k]);tune([262,311,370,440,523],70)}; // 開く直前の溜め
  const next=()=>{
    if(!alive()||open>2)return;
    const d=TEAM[open],e=caps[open],[x,y]=at(e),c=TYPEC[d.k];e.className='cap on t'+d.k;e.style.setProperty('--c',c);
    e.innerHTML=`<img src="${ART[CHARS[d.c].art[d.k]]}" alt=""><b>${nameOf(d)}</b><em>${TYPES[d.k]}・マナ${d.cost}</em><strong>${d.tag}</strong><span>${d.desc}</span><strong class="${d.road||''}">${d.tag2}</strong><span>${d.desc2}</span>`;
    if(!calm){
      e.animate([{transform:'scale(.2) rotate(-200deg)',filter:'brightness(4)'},{transform:'scale(1.32) rotate(8deg)',filter:'brightness(1.8)',offset:.5},{transform:'scale(.93) rotate(-3deg)',filter:'none',offset:.75},{transform:'none'}],{duration:520,easing:'ease-out'});
      e.firstChild.animate([{transform:'translateY(-14px) scale(1.25)'},{transform:'none'}],{duration:380,delay:330,easing:'cubic-bezier(.3,2,.5,1)',fill:'backwards'});
      $('caps').animate([0,9,-8,6,-4,2,0].map(v=>({transform:`translate(${v}px,${-v*.8}px)`})),{duration:380});
    }
    ring(x,y,c);spray(x,y,26,[c,'#ffd21f','#fff'],210);if(!fast)light(c,.5,380);boom(.3);buzz(40);
    tune([[523,784,1047],[587,880,1175],[659,988,1319]][open],60);
    if(++open>2)setTimeout(decide,fast?420:620);
    else if(fast)setTimeout(next,190);
  };
  const decide=()=>{ // 3体そろった
    if(!alive())return;dress();
    const on=sets();$('sets').innerHTML=on.map(s=>`<b>セット「${s.n}」${s.d}</b>`).join('');
    if(!calm)[...$('sets').children].forEach((e,i)=>e.animate([{transform:'scale(0)'},{transform:'scale(1.15)',offset:.7},{transform:'none'}],{duration:380,delay:350+i*160,easing:'ease-out',fill:'backwards'}));
    const msg=allSame('c')?CHARS[TEAM[0].c].name+'そろい踏み！':allSame('k')?TYPES[TEAM[0].k]+'だらけ！':on.length?'セット発動！':new Set(TEAM.map(d=>d.k)).size===3?'バランス最高！':'この3体に決定！';
    const g=$('gt'),o=$('ov');g.textContent=msg;g.classList.add('fix');
    if(!calm)g.animate([{transform:'scale(3)',opacity:0},{transform:'scale(.9)',opacity:1,offset:.6},{transform:'none'}],{duration:420,easing:'ease-in'});
    light('#fff',.75,520);spray(o.clientWidth/2,o.clientHeight/2,70,PARTY,0,1);caps.forEach((e,i)=>{const [x,y]=at(e);ring(x,y,TYPEC[TEAM[i].k]);spray(x,y,10,PARTY,170)});
    boom(.4);buzz([50,40,50,40,120]);tune([523,659,784,1047,784,1047,1319,1568],80);
    const b=$('gachago');b.textContent='この3体で攻める';b.classList.add('beat');armed(b,play);
  };
  const born=performance.now();armed($('gachago'),()=>{if(fast||open>2||performance.now()-born<1100)return;fast=true;next()});
  [600,1650,2700].forEach((ms,i)=>{setTimeout(()=>{if(!fast&&open===i)heat()},ms);setTimeout(()=>{if(!fast&&open===i)next()},ms+480)});
}
function title(){
  const who=[['yuto1',0,'城をけずる'],['piyo-bomb',1,'タワーを爆破'],['fuji-tank',2,'攻撃を受ける盾']];
  show(`<h1>進撃のYuto</h1>
<div id="modes" role="group" aria-label="難易度を選ぶ">${MODES.map(m=>`<button id="m-${m.id}">${m.name}<small>${m.note}</small></button>`).join('')}</div>
<div class="note"><b class="big">45秒で殿さまの城をこわせ！</b>
<ol><li>ガチャで、9種類から3体が決まる</li><li>攻める道を選ぶ（近道か遠回り）</li><li>キャラのボタンを押すと一斉出撃</li></ol>
<div class="who">${who.map(([a,k,r])=>`<div><img src="${ART[a]}" alt=""><b>${TYPES[k]}</b><span>${r}</span></div>`).join('')}</div>
<p>押すとマナを全部使う。ためるほど大軍に！<br>時間がたつと、敵の増援が建つ。</p></div><button class="go" id="start">攻めこむ</button>`);
  const pickMode=m=>{setMode(m);try{localStorage.setItem('slime-mode',m.id)}catch{}MODES.forEach(o=>$('m-'+o.id).setAttribute('aria-pressed',o===m))};
  MODES.forEach(m=>$('m-'+m.id).onclick=()=>{wake();pickMode(m)});pickMode(MODE);
  $('start').onclick=fresh;
}
