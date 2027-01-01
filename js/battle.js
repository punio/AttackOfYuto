// ---------- ゲームの中身 ----------
function put(U,lane,o={}){
 const k=U.k,hp=U.hp*hpMul(U);
  const u={U,k,lane,d:rnd(14),off:rnd(11,-11),hp,max:hp,dmg:U.dmg*dmgMul(U),r:U.r,sp:U.spd*spdMul(U)*rnd(1.08,.92),slow:0,ph:rnd(TAU),gold:0,x:0,y:0,...o};
  
  // 満員なら合体: うしろのほうの同じキャラに、体力と攻撃を足す(n は何体ぶんか)
  if(S.units.length>=CFG.unitMax+(u.k||u.gold?50:0)){let h=null,hs=1/0;for(const o of S.units){if(o.dead||o.U!==U||o.gold!==u.gold)continue;const v=o.d+(o.n||1)*40;if(v<hs){hs=v;h=o}}
    if(h){const m=h.up||1;h.hp+=u.hp*m;h.max+=u.max*m;h.dmg+=u.dmg;h.n=(h.n||1)+1;return h}
    if(u.k===0&&!u.gold&&S.units.length>=CFG.unitMax+100)return null}
  S.units.push(u);place(u);return u;
}
function place(u){const w=S.map.path[u.lane],p=w[clamp(u.d/STEP|0,0,w.length-1)];u.x=p.x+p.nx*u.off;u.y=p.y+p.ny*u.off}
// 1回押す = 今あるマナで出せるだけ、選んだキャラを一斉に出す
function send(i,lane){
  const U=TEAM[i],k=U.k,hot=manaFever();let n=0,row=0;
  while(S.mana>=U.cost){
    S.mana-=U.cost;n++;
    const m=k===0?UP.multi*(hot?2:1):k===1?1+Math.floor(UP.extra+Math.random()):1;
    for(let i=0;i<m;i++){
      const d=-row++*U.gap/m;
      if(Math.random()<CFG.jackpot+UP.jack){
        const hp=Math.max(140,U.hp*1.5)*hpMul(U),u=put(U,lane,{k:0,gold:1,hp,max:hp,dmg:Math.max(12,U.dmg*2)*dmgMul(U),r:24,off:0,d});
        if(u){pop(200,345,'大当たり！',38,'#ffd21f',1);rays=1.4;raysC='#ffd21f';flash('#ffd21f',.45);zoom(.06);buzz(60);burst(u.x,580,40,['#ffd21f','#fff','#ffef9a'],300,9,1,160);wave(u.x,580,150,'#ffd21f',.6);tune([784,988,1175,1568],60)}
      }else put(U,lane,{d});
    }
  }
  if(!n){beep('no',150,.06,'square',.03,110,180);return 0}
  S.sent=1;S.push[lane]=.35;
  const x=S.map.path[lane][20].x,big=n*U.cost,c=['#7fd8ff','#ff8a1f','#ff3d8b'][k];
  say(x,500,row+'人 突撃！',Math.min(36,18+row*.6),'#fff',1.1);
  burst(x,590,Math.min(26,6+row),['#ffe5b0','#fff'],190,13,2,60);          // 土けむり
  burst(x,590,8+big,[c,'#fff'],330,4,3,260);                               // 吹き上がる火花
  burst(x,590,4+big*.5,[c,'#ffd21f'],240,8,1,170);
  wave(x,585,60+big*3,c,.45);if(big>=12){wave(x,585,110+big*4,'#fff',.6);zoom(.012+big*.001);flash(c,.2)}
  if(big>=20)pop(x,430,['ワーッ！','ドドドド！','ズシン！'][k],30,c,1);
  bump(Math.min(10,2+big*.25));buzz(Math.min(50,10+big));
  beep('sp',180,.22,'square',.06,620);if(n*U.cost>=15)boom(.16);
  return n;
}
// フィーバーの中身は、ため始め(ステージ開始時と、前のフィーバーが終わったとき)に抽選: fk 0〜2 場に出ているそのキャラを強化 / 3 マナ超回復
const feverRoll=()=>Math.random()*4|0;
const manaFever=()=>S.fever>0&&S.fk===3;
const feverTarget=()=>S.fk===3||S.units.some(u=>!u.dead&&u.U===TEAM[S.fk]); // 強化する相手が場にいるか
function fever(){
  if(mode==='win'||mode!=='play'&&mode!=='demo'&&mode!=='sim'||S.gauge<100||S.fever>0)return;
  const out=i=>S.units.filter(u=>!u.dead&&u.U===TEAM[i]);
  if(!feverTarget()){if(mode==='play'){shout(nameOf(TEAM[S.fk])+'を出してから！','#fff',1);beep('no',150,.06,'square',.03,110,180)}return} // 空振りさせない
  S.gauge=0;S.fever=CFG.feverTime+UP.fever;
  if(S.fk<3)for(const u of out(S.fk)){u.up=CFG.feverPower;u.hp*=u.up;u.max*=u.up}
  if(mode==='play'){cut={k:S.fk,l:1.35,m:1.35};stop=1.35;buzz([30,30,60]);beep('cut',200,.3,'sawtooth',.07,1200);boom(.2);tune([392,523,659],60)} // 見せ場のあいだ、時間は止まる
  else feverGo();
}
function feverGo(){ // カットインが終わって、効果が始まる瞬間
  const d=TEAM[S.fk],c=d?TYPEC[d.k]:'#5db7ff';shout(d?nameOf(d)+' '+CFG.feverPower+'倍！':'マナ超回復！','#ffd21f',1.4);bump(11);zoom(.09);flash(c,.55);buzz([40,40,80]);
  for(const x of[30,120,280,370])burst(x,560,22,PARTY,420,7,4,330);wave(200,320,330,c,.7);wave(200,320,230,'#ffd21f',.6);tune([523,659,784,1047,1319],70);
  S.units.filter(u=>u.up).slice(0,16).forEach(u=>{wave(u.x,u.y,70,c,.5);burst(u.x,u.y,8,[c,'#ffd21f','#fff'],240,7,1,120)});
}
function feverEnd(){for(const u of S.units)if(u.up){u.hp/=u.up;u.max/=u.up;u.up=0}S.fk=feverRoll()}
function charge(v){if(S.fever<=0){const b=S.gauge;S.gauge=Math.min(100,S.gauge+v*UP.charge);if(b<100&&S.gauge>=100)tune([880,1320],90)}}
function hurtTower(t,d){
  if(t.dead)return;t.hp-=d;t.hurt=.18;say(t.x+rnd(12,-12),t.y-26,Math.round(d),18,'#ff8a1f',.6);burst(t.x,t.y-8,7,['#fff','#ffd21f'],230,3,3);
  if(t.hp<=0){t.dead=1;S.kills++;gain(300);S.mana=Math.min(manaMax(),S.mana+6+UP.scrap);charge(22);burst(t.x,t.y,24,['#c0632b','#fff','#8b8fa8'],270,8,0,120);burst(t.x,t.y,12,['#5a5266','#8b8fa8'],90,20,2);burst(t.x,t.y,16,FIRE,360,4,3);burst(t.x,t.y,10,['#ffd21f','#fff'],220,9,1,110);wave(t.x,t.y,95,'#ffd21f',.5);pop(t.x,t.y-14,'タワー破壊！',26,'#ffd21f',1);say(t.x,t.y+22,'マナ+'+(6+UP.scrap),16,'#7dffce',1);bump(10);zoom(.03);flash('#fff',.3);buzz(35);stop=.07;boom(.32)}
}
function explode(x,y,pow,rad=66){
  const R=rad+UP.bombR;rings.push({x,y,R,l:.32,m:.32,c:'#ff8a1f'},{x,y,R:R*.6,l:.2,m:.2,c:'#fff'});wave(x,y,R*1.5,'#ffd21f',.42);burst(x,y,16,FIRE,300,8);burst(x,y,12,FIRE,420,4,3);burst(x,y,7,['#4b3a5e','#6d6480'],80,20,2);pop(x,y-10,pick(['ドカーン！','ボンッ！','ドゴォ！']),pow<1?20:30,'#ff8a1f');bump(pow<1?4:7);zoom(.02);buzz(20);boom();
  for(const t of S.towers)if(!t.wait&&Math.hypot(t.x-x,t.y-y)<R)hurtTower(t,62*UP.bomb*pow);
}
const powOf=d=>d.pow*g1('pw'+d.i)*roadMul(d,'pow');
function die(u){
  if(u.dead)return;u.dead=1;charge(.5);
  burst(u.x,u.y,u.gold?20:5,[u.gold?'#ffd21f':u.k===0?CHARS[u.U.c].dust:u.k===1?'#4b3a5e':'#ff8a1f','#fff'],170,5);burst(u.x,u.y,u.k||u.gold?6:1,['#fff','#e8e2f0'],50,u.k||u.gold?15:9,2);
  if(u.k===2||u.gold){pop(u.x,u.y-20,'やられた！',20,'#fff');burst(u.x,u.y,10,['#ffd21f','#fff'],240,8,1,90);wave(u.x,u.y,60,'#fff')}
  if(u.k===1)explode(u.x,u.y,(u.U.i===3?1:.5)*powOf(u.U)*(u.up||1)*(u.n||1),u.U.rad);
  if(u.k===2)for(let i=0;i<UP.nest;i++)put(small(),u.lane,{d:u.d+rnd(14,-14)});
}
function hit(u,d){u.hp-=d;if(u.U.i===6&&!u.gold)S.mana=Math.min(manaMax(),S.mana+.25);if(parts.length<300)burst(u.x,u.y-8,u.k===2||u.gold?4:2,['#fff','#ff5a5a'],190,2.5,3);if(u.hp<=0)die(u)}
function arrive(u){
  u.dead=1;const d=u.dmg*UP.castle*(1+UP.combo*Math.floor(S.combo/10))*(manaFever()?1.5:1)*(u.up||1);S.hp-=d;S.hitT=.14;
  S.combo++;S.comboT=CFG.comboTime;S.maxCombo=Math.max(S.maxCombo,S.combo);
  // ふつうは与えたダメージがそのまま得点。やさしい難易度は城の体力にかかわらず、ステージ数に応じた得点にする
  gain(10*d*(MODE.id==='normal'?1:Math.min(1,CFG.castleHp*UP.stage/S.max))*(1+Math.floor(S.combo/10)*.5));S.mana=Math.min(manaMax(),S.mana+(CFG.manaOnHit+(u.U.k===0?UP.hitMana:0))*(u.n||1));charge(u.k||u.gold?6:2.2);
  beep('hit',note(S.combo),.1,'triangle',.13);
  const heavy=u.k||u.gold,hue=`hsl(${S.combo*9%360} 95% 62%)`;
  burst(u.x,98,u.gold?30:heavy?14:4,[hue,'#fff'],heavy?340:230,heavy?5:3.5,3);
  burst(u.x,96,u.gold?20:heavy?8:2,['#ffd21f','#fff'],210,u.gold?9:6,1,90);
  burst(rnd(250,150),90,heavy?7:1,['#8b8fa8','#d9d6e2','#6d6480'],190,6,0,110);   // 石垣のかけら
  if(heavy||S.combo%5===0)wave(u.x,96,heavy?90:46,hue,.35);
  bump(u.gold?12:heavy?6:2);if(u.gold){zoom(.05);flash('#ffd21f',.35);pop(200,130,'ズドーン！',34,'#ffd21f',1)}
  if(d>=4)say(rnd(250,150),84,Math.round(d),Math.min(38,20+d),'#fff');else if(S.combo%3===0)say(rnd(250,150),92,Math.max(1,Math.round(d)),15,hue,.5);
  if(S.combo%10===0){wave(200,398,150,hue,.5);burst(200,398,14,PARTY,300,8,1,60);beep('cb',note(S.combo)*2,.2,'triangle',.12)}
  if(S.combo%25===0){shout(S.combo+' コンボ！','#ff3d8b',.9);zoom(.05);flash('#ff3d8b',.3);buzz(40);for(const x of[60,340])burst(x,420,24,PARTY,380,7,4,250)}
  if(S.hp<=0&&(mode==='play'||mode==='demo'))win();
}
function step(dt){
  if(S.fever>0&&!(S.fever=Math.max(0,S.fever-dt)))feverEnd();
  S.hitT-=dt;S.push[0]-=dt;S.push[1]-=dt;S.shown+=(Math.max(0,S.hp/S.max)-S.shown)*Math.min(1,dt*12);
  const live=mode==='play'||mode==='demo';
  if(live){
    S.t-=dt;S.mana=Math.min(manaMax(),S.mana+CFG.manaRegen*UP.regen*(S.lane===1-S.map.short?CFG.longRegen*UP.lRegen:1)*(manaFever()?CFG.feverRegen:1)*dt);
    if((S.comboT-=dt)<0)S.combo=0;
    if((S.build-=dt)<=0){
      S.build=Math.max(CFG.buildMin,CFG.buildEvery-UP.stage*.35);
      const ok=S.map.slots.filter(s=>s.lane===S.lane&&!S.ambush.includes(s)&&!S.towers.some(t=>t.slot===s));
      if(ok.length){const s=pick(ok);addTower(s,2);pop(s.x,s.y-20,'増援！',20,'#fff',1);wave(s.x,s.y+10,50,'#5db7ff',.6)}
    }
  }
  const fast=UP.spd*(manaFever()?1.45:1),crowd=S.units.reduce((n,u)=>n+(u.U.i===0),0)>=25; // 群集心理
  for(const u of S.units){
    if(u.dead)continue;
    if(u.slow>0)u.slow-=dt;
    u.d+=u.sp*fast*(u.up?CFG.feverSpeed:1)*(crowd&&u.U.i===0?1.3:1)*(u.slow>0?.5:1)*dt;if(UP.onsen&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+u.max*UP.onsen*dt);u.ph+=dt*11;place(u);
    if(parts.length<230&&Math.random()<dt*(manaFever()||u.up?7:u.gold?9:.9))parts.push({x:u.x+rnd(7,-7),y:u.y+rnd(12,-8),vx:0,vy:rnd(0,-20),l:.45,m:.45,r:manaFever()||u.up||u.gold?5:7,c:manaFever()||u.up?pick(PARTY):u.gold?'#ffd21f':'#ffffffaa',k:manaFever()||u.up||u.gold?1:2,a:0,w:5});
    if(S.ambush.length&&u.lane!==S.map.short&&u.d>S.map.len[u.lane]*.38){
      S.ambush.forEach((s,i)=>{addTower(s,.5+i*.15);pop(s.x,s.y-24,'！！',34,'#ff3d1f',1);wave(s.x,s.y,80,'#ff3d1f',.6);burst(s.x,s.y+12,12,['#5a5266','#fff'],110,16,2)});S.ambush=[];zoom(.05);flash('#ff3d1f',.4);buzz([30,40,30]);shout('伏兵だ！','#ff8a1f',1.2);bump(6);tune([330,311,294],90);
    }
    if(u.k===1&&(u.cd=(u.cd||0)-dt)<=0)for(const t of S.towers)if(!t.dead&&!t.wait&&Math.hypot(t.x-u.x,t.y-u.y)<66){
      if(u.U.keep){u.cd=u.U.keep/g1('rt'+u.U.i)/roadMul(u.U,'rate');burst(u.x,u.y-34,12,FIRE,260,6,1,200);explode(u.x,u.y-14,powOf(u.U)*(u.up||1)*(u.n||1),u.U.rad)} // 噴火: 倒れずに何度も
      else{u.dead=1;explode((u.x+t.x)/2,(u.y+t.y)/2,powOf(u.U)*(u.up||1)*(u.n||1),u.U.rad)}
      break}
    if(u.k!==1)for(const t of S.towers)if(!t.dead&&!t.wait&&Math.hypot(t.x-u.x,t.y-u.y)<66)t.nib=(t.nib||0)+(u.gold?16:u.k?CFG.nibTank*UP.nib:CFG.nibSmall*u.U.cost)*Math.min(8,UP.castle*UP[HPKEY[u.U.k]])*(u.up||1)*(u.n||1)*dt; // 通りすがりにタワーを殴る
    if(u.U.heal&&!u.gold&&(u.cd=(u.cd??.5)-dt)<=0){u.cd=.8;wave(u.x,u.y-8,64,'#7dffce',.5);
      for(const o of S.units)if(!o.dead&&o!==u&&o.hp<o.max&&Math.hypot(o.x-u.x,o.y-u.y)<64){o.hp=Math.min(o.max,o.hp+o.max*u.U.heal*g1('hl7')*roadMul(u.U,'heal')*(u.up||1));if(parts.length<300)burst(o.x,o.y-12,2,['#7dffce','#fff'],60,5,1,60)}}
    if(!u.dead&&u.d>=S.map.len[u.lane])arrive(u);
  }
  for(const t of S.towers){
    if(t.dead)continue;
    if(t.wait>0){t.wait=Math.max(0,t.wait-dt);if(!t.wait){burst(t.x,t.y+12,8,['#fff','#e4dccb'],120,14,2,10);burst(t.x,t.y+12,8,['#fff','#c0a77f'],210,4,3);wave(t.x,t.y+14,46,'#fff',.35);bump(4);beep('bd',180,.12,'square',.05,90)}continue}
    t.cd-=dt;t.kick*=1-dt*9;t.hurt-=dt;
    if(t.nib>0&&(t.nt=(t.nt||0)+dt)>.4){const d=t.nib;t.nib=t.nt=0;hurtTower(t,d);if(t.dead)continue} // まとめて0.4秒ごとに
    if(t.cd>0||!live)continue;
    const T=TOWERS[t.k];let b=null,bs=-1;
    for(const u of S.units){if(u.dead)continue;const dx=u.x-t.x,dy=u.y-t.y;if(dx*dx+dy*dy>T.range**2)continue;const s=u.d+(u.k===2?5000:0);if(s>bs){bs=s;b=u}}
    if(b){t.cd=T.every;t.kick=1;if(parts.length<400)burst(t.x,t.y-18,t.k?7:3,t.k===2?['#c9f4ff','#fff']:t.k?FIRE:['#fff','#ffd21f'],170,t.k?4:2.5,3,10);if(t.k===1)burst(t.x,t.y-18,3,['#d9d6e2'],50,11,2);S.shots.push({x:t.x,y:t.y-16,u:b,tx:b.x,ty:b.y,k:t.k,dmg:t.dmg,splash:T.splash})}
  }
  for(const s of S.shots){
    if(!s.u.dead){s.tx=s.u.x;s.ty=s.u.y}
    const dx=s.tx-s.x,dy=s.ty-s.y,l=Math.hypot(dx,dy),v=(s.k?260:420)*dt;s.a=Math.atan2(dy,dx);
    if(l>v){s.x+=dx/l*v;s.y+=dy/l*v;continue}
    s.dead=1;
    if(!s.splash){if(!s.u.dead)hit(s.u,s.dmg);continue}
    rings.push({x:s.tx,y:s.ty,R:s.splash,l:.24,m:.24,c:s.k===2?'#c9f4ff':'#ffb45a'});wave(s.tx,s.ty,s.splash*1.4,s.k===2?'#8deaff':'#ff8a1f',.32);
    burst(s.tx,s.ty,9,s.k===2?['#c9f4ff','#8deaff','#fff']:FIRE,250,4,3);burst(s.tx,s.ty,s.k===2?6:4,s.k===2?['#fff','#8deaff']:['#6d6480','#b9b2c6'],s.k===2?170:60,s.k===2?7:13,s.k===2?1:2);if(s.k===1)bump(2.5);
    for(const u of [...S.units])if(!u.dead&&Math.hypot(u.x-s.tx,u.y-s.ty)<s.splash+u.r*.4){if(s.k===2&&!UP.noice&&u.U.i!==2)u.slow=1.5;hit(u,s.dmg)}
  }
  S.units=S.units.filter(u=>!u.dead);S.towers=S.towers.filter(t=>!t.dead);S.shots=S.shots.filter(s=>!s.dead);
  if(live&&S.t<=0&&S.hp>0&&mode===(mode==='demo'?'demo':'play'))lose();
}
function fx(dt){
  for(const p of parts){p.l-=dt;p.vy+=GRAV[p.k]*dt;if(p.k===4||p.k===2){p.vx*=1-dt*2.2;p.vy*=1-dt*1.8}p.a+=p.w*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  for(const o of pops)o.l-=dt;pops=pops.filter(o=>o.l>0);
  flashA=Math.max(0,flashA-dt*1.6);punch*=Math.max(0,1-dt*7);if(punch<.0008)punch=0;rays=Math.max(0,rays-dt);
  const f=S.hp/S.max; // 城が弱ると煙と火が出る
  if((mode==='play'||mode==='over')&&f<.6&&parts.length<320){
    if(Math.random()<dt*(1-f)*13)parts.push({x:rnd(245,155),y:rnd(90,40),vx:rnd(12,-12),vy:-34,l:1.1,m:1.1,r:rnd(15,8),c:pick(['#5a5266','#3d3550']),k:2,a:0,w:0});
    if(f<.35&&Math.random()<dt*20)parts.push({x:rnd(245,155),y:rnd(105,50),vx:rnd(14,-14),vy:-62,l:.5,m:.5,r:rnd(9,5),c:pick(FIRE),k:1,a:rnd(6),w:6});
  }
  for(const t of texts){t.l-=dt;t.y-=34*dt}for(const r of rings)r.l-=dt;
  parts=parts.filter(p=>p.l>0);texts=texts.filter(t=>t.l>0);rings=rings.filter(r=>r.l>0);
  shake=Math.max(0,shake-dt*30);if(banner&&(banner.l-=dt)<=0)banner=null;
}
