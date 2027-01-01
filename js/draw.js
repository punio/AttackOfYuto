function img(g,s,x,y,kx=1,ky=kx){if(!s.c)return;const w=s.w*kx,h=s.h*ky;g.drawImage(s.c,x-w/2,y-h/2,w,h)}
function label(g,s,x,y,size,c){g.font=`${size}px ${FONT}`;g.lineWidth=size*.28;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function draw(){
  const g=cx;g.setTransform(1,0,0,1,0,0);if(!bg)return;if(painted!==world().name+S.map.short)paint();const wd=world(),CASTLE=toned(wd.castle,wd.tone),TS=wd.towers.map(s=>toned(s,wd.tone));const z=1+punch,sx=rnd(shake,-shake)*dpr*sc*.6,sy=rnd(shake,-shake)*dpr*sc*.6,cw=cv.width,ch=cv.height;
  g.drawImage(bg,0,0);if(punch||shake>1)g.drawImage(bg,-cw*punch/2+sx,-ch*punch/2+sy,cw*z,ch*z);
  const k=dpr*sc;g.setTransform(k*z,0,0,k*z,ox*dpr*z-cw*punch/2+sx,oy*dpr*z-ch*punch/2+sy);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const now=performance.now()/1000;
  g.lineCap='round';
  if(mode==='route')for(const l of[0,1]){g.lineWidth=30;g.strokeStyle=l===S.map.short?'#ff3d8b':'#38b6ff';g.globalAlpha=.5+(calm?0:Math.sin(now*5+l*3)*.2);g.stroke(S.map.shape[l]);g.globalAlpha=1}
  if(mode==='play'){g.lineWidth=50;g.strokeStyle='#2b123866';g.stroke(S.map.shape[1-S.lane]);
    if(S.push[S.lane]>0){g.lineWidth=34;g.strokeStyle='#ff3d8b55';g.stroke(S.map.shape[S.lane])}}
  if(manaFever()&&S.lane!==null){g.lineWidth=36;g.globalAlpha=.4;g.strokeStyle=`hsl(${now*200%360} 95% 60%)`;g.stroke(S.map.shape[S.lane]);g.globalAlpha=1}
  if(S.fever>0||rays>0){ // 城から広がる光の筋
    g.fillStyle=S.fever>0?`hsl(${now*90%360} 95% 65%)`:raysC;g.globalAlpha=S.fever>0?.22:Math.min(.38,rays*.4);const a0=calm?0:now*.5;g.beginPath();
    for(let i=0;i<12;i++){const a=a0+i*TAU/12;g.moveTo(200,70);g.lineTo(200+Math.cos(a)*900,70+Math.sin(a)*900);g.lineTo(200+Math.cos(a+.24)*900,70+Math.sin(a+.24)*900)}g.fill();g.globalAlpha=1}
  // 城
  const f=Math.max(0,S.hp/S.max),hx=S.hitT>0&&!calm?rnd(3,-3):0;
  if(mode==='win'){g.save();g.globalAlpha=clamp(winT/1.4,0,1);g.translate(200+(calm?0:rnd(4,-4)),64+(WIN-winT)*36);g.rotate((WIN-winT)*.12);img(g,CASTLE,0,0);g.restore()}
  else{
    const cs=1+Math.max(0,S.hitT)*.5;img(g,CASTLE,200+hx,64,cs);if(S.hitT>0){g.globalCompositeOperation="lighter";g.globalAlpha=Math.min(.55,S.hitT*4);img(g,CASTLE,200+hx,64,cs);g.globalAlpha=1;g.globalCompositeOperation="source-over"}
    const cr=[[-30,60,8,14,-6,12],[34,66,-7,12,8,14],[-58,72,8,14,-6,14],[58,60,-6,16,7,12],[-8,52,6,9,-7,8]];
    cr.slice(0,Math.floor((1-f)*5.9)).forEach(c=>{g.beginPath();const x=200+hx+c[0]*wd.crack;g.moveTo(x,c[1]);g.lineTo(x+c[2],c[1]+c[3]);g.lineTo(x+c[2]+c[4],c[1]+c[3]+c[5]);g.lineWidth=6;g.strokeStyle='#fff';g.stroke();g.lineWidth=3;g.strokeStyle='#e0202b';g.stroke()});
  }
  const all=[...S.towers,...S.units].sort((a,b)=>a.y-b.y);
  for(const o of all){
    if(o.slot){
      if(o.wait>0){g.globalAlpha=.45;img(g,TS[o.k],o.x,o.y-10+11*o.wait/2,1,1-o.wait*.35);g.globalAlpha=1;label(g,Math.ceil(o.wait),o.x,o.y,18,'#fff');continue}
      img(g,TS[o.k],o.x+(o.hurt>0?rnd(3,-3):0),o.y-10,1+o.kick*.18,1-o.kick*.15);if(o.hurt>0){g.globalCompositeOperation="lighter";g.globalAlpha=.7;img(g,TS[o.k],o.x,o.y-10);g.globalAlpha=1;g.globalCompositeOperation="source-over"}
      if(o.hp<o.max){g.fillStyle=INK;g.fillRect(o.x-17,o.y+24,34,7);g.fillStyle='#5db7ff';g.fillRect(o.x-15,o.y+26,30*o.hp/o.max,3)}
    }else{
      const q=Math.sin(o.ph),s=CHARS[o.U.c].sp[o.gold?3:o.k],big=o.k===2||o.gold;
      g.fillStyle='#2b123833';g.beginPath();g.ellipse(o.x,o.y+11,o.r*1.1,o.r*.35,0,0,TAU);g.fill();
      const m=(o.up?1.35:1)*(1+Math.min(.5,((o.n||1)-1)*.06));if(o.up){g.globalAlpha=.5;g.fillStyle=`hsl(${(now*240+o.d)%360} 95% 65%)`;g.beginPath();g.arc(o.x,o.y+12-s.h*m/2,s.h*m*.56,0,TAU);g.fill();g.globalAlpha=1} // 強化中は大きく光る
      if(s.f)g.drawImage(s.f[Math.round(q*3)+3],o.x-s.fw*m/2,o.y+12-Math.abs(q)*(big?2:5)-(s.fh-s.w*(big?.042:.102))*m,s.fw*m,s.fh*m);
      if(o.slow>0){g.fillStyle='#8deaffaa';g.beginPath();g.arc(o.x,o.y+12-s.h/2,s.h*.4,0,TAU);g.fill()}
      if((o.k===2||o.gold||o.U.keep)&&o.hp<o.max){const y=o.y+13-s.h;g.fillStyle=INK;g.fillRect(o.x-16,y,32,6);g.fillStyle='#ffd21f';g.fillRect(o.x-14,y+2,28*o.hp/o.max,2.5)}
    }
  }
  for(const s of S.shots){g.save();g.translate(s.x,s.y);g.rotate(s.a||0);g.lineCap="round";for(let i=3;i;i--){g.globalAlpha=.5/i;g.lineWidth=(s.k?13:6)-i*(s.k?2.5:1);g.strokeStyle=["#fff","#ff8a1f","#8deaff"][s.k];g.beginPath();g.moveTo(0,0);g.lineTo(-13*i,0);g.stroke()}g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=2;if(s.k===0){g.lineWidth=5;g.beginPath();g.moveTo(-9,0);g.lineTo(6,0);g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}else{g.fillStyle=s.k===1?'#4a5168':'#8deaff';g.beginPath();g.arc(0,0,7.5,0,TAU);g.fill();g.stroke()}g.restore()}
  for(const r of rings){const p=1-r.l/r.m;if(r.line){g.globalAlpha=1-p;g.strokeStyle=r.c;g.lineWidth=11*(1-p)+1;g.beginPath();g.arc(r.x,r.y,r.R*(1-(1-p)**3),0,TAU);g.stroke();continue}g.globalAlpha=(1-p)*.8;g.fillStyle=r.c;g.beginPath();g.arc(r.x,r.y,r.R*(.4+.6*p),0,TAU);g.fill()}
  g.globalAlpha=1;
  for(const p of parts){g.fillStyle=p.c;const q=p.l/p.m,r=p.r*Math.min(1,p.l*3);
    if(p.k===2){g.globalAlpha=q*.6;g.beginPath();g.arc(p.x,p.y,p.r*(1.5-q*.7),0,TAU);g.fill();g.globalAlpha=1}
    else if(p.k===3){g.strokeStyle=p.c;g.lineWidth=r;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.06,p.y-p.vy*.06);g.stroke()}
    else if(p.k===1){g.beginPath();for(let i=0;i<10;i++){const a=p.a+i*TAU/10,R=i%2?r*.45:r;g.lineTo(p.x+Math.cos(a)*R,p.y+Math.sin(a)*R)}g.fill()}
    else if(p.k===4){const w=r*Math.abs(Math.cos(p.a))+1;g.fillRect(p.x-w,p.y-r*.7,w*2,r*1.4)}
    else g.fillRect(p.x-r,p.y-r,r*2,r*2)}
  for(const o of pops){const a=1-o.l/o.m,e=a<.16?a/.16*1.25:a<.26?1.25-(a-.16)*2.5:1,w=o.s.length*o.size*.5+12,h=o.size*.85+6;
    g.save();g.globalAlpha=Math.min(1,o.l*5);g.translate(o.x,o.y);g.rotate(o.a);g.scale(e,e);g.beginPath();
    for(let i=0;i<28;i++){const t=i*TAU/28,R=i%2?1:1.25;g.lineTo(Math.cos(t)*w*R,Math.sin(t)*h*R)}g.closePath();g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fillStyle=o.c==='#fff'?'#5db7ff':'#fff';g.fill();label(g,o.s,0,0,o.size,o.c);g.restore()}
  for(const t of texts){const a=1-t.l/t.m;{const hw=Math.min(190,String(t.s).length*t.size*.5);label(g,t.s,clamp(t.x,hw,W-hw),t.y,t.size*Math.min(1,.4+a*6),t.c)}}
  if(S.fever>0){g.lineWidth=9;g.strokeStyle=`hsl(${now*140%360} 95% 58%)`;g.setTransform(dpr,0,0,dpr,0,0);g.strokeRect(4,4,vw-8,vh-8);g.setTransform(k,0,0,k,ox*dpr,oy*dpr)}
  if(mode==='play'&&S.t<10){g.setTransform(dpr,0,0,dpr,0,0);g.lineWidth=16;g.globalAlpha=.35+(calm?0:Math.sin(now*7)*.2);g.strokeStyle='#ff1f3d';g.strokeRect(6,6,vw-12,vh-12);g.globalAlpha=1;g.setTransform(k,0,0,k,ox*dpr,oy*dpr)}
  if(flashA>0){g.setTransform(1,0,0,1,0,0);g.globalAlpha=flashA;g.fillStyle=flashC;g.fillRect(0,0,cw,ch);g.globalAlpha=1;g.setTransform(k,0,0,k,ox*dpr,oy*dpr)}
  if(S.combo>=3&&mode!=='pick'&&mode!=='route'&&mode!=='demo'){const p=1+Math.max(0,S.comboT-CFG.comboTime+.12)*2.5;label(g,S.combo,200,398,Math.min(58,26+S.combo*.5)*p,S.combo>=50?`hsl(${now*240%360} 95% 65%)`:S.combo>=20?'#ffd21f':'#fff');label(g,'コンボ',200,436,15,'#fff')}
  if(mode==='play'&&UP.stage===1&&!S.sent)label(g,'キャラのボタンで出撃！',200,440+(calm?0:Math.sin(now*6)*6),24,'#ffd21f'); // 最初の出撃まで
  if(banner&&mode!=='demo'){const a=1-banner.l/banner.m;label(g,banner.s,200,235,Math.min(34,360/banner.s.length)*(a<.12?.5+a*5:1),banner.c)}
}
function cutIn(g,now){ // フィーバー発動の見せ場。帯が開き、対象のキャラ(かマナのしずく)が走り抜ける
  const a=1-cut.l/cut.m,ease=t=>1-(1-clamp(t,0,1))**3,open=ease(a/.13)*(1-ease((a-.88)/.12)),d=TEAM[cut.k],c=d?TYPEC[d.k]:'#1f7fe0',x0=-ox/sc-20,x1=W-x0;
  const slide=calm?0:-420*(1-ease(a/.2))+(a-.2)*26+(a>.86?ease((a-.86)/.14)*520:0);
  g.save();g.globalAlpha=.6*open;g.fillStyle=INK;g.fillRect(x0,-oy/sc-20,x1-x0,H+oy/sc+40);g.globalAlpha=1;
  g.translate(200,300);if(!calm)g.rotate(-.07);g.scale(1,Math.max(.001,open));g.translate(-200,0);
  g.fillStyle=INK;g.fillRect(x0-40,-118,x1-x0+80,236);g.fillStyle=c;g.fillRect(x0-40,-108,x1-x0+80,216);
  g.beginPath();g.rect(x0-40,-108,x1-x0+80,216);g.clip();
  for(let i=0;i<26;i++){const w=90+i*37%130,sp=900+i*131%900,len=x1-x0+300,x=x0-200+((i*173+(calm?0:now*sp))%len);g.globalAlpha=.16+i%3*.12;g.fillStyle=i%4?'#fff':'#ffd21f';g.fillRect(x,-104+i*8.1,w,3+i%3*2)} // 流れる線
  g.globalAlpha=1;g.translate(slide,0);
  g.fillStyle='#ffd21f';g.beginPath();for(let i=0;i<28;i++){const t=i*TAU/28+(calm?0:now*.6),R=i%2?78:104;g.lineTo(98+Math.cos(t)*R,Math.sin(t)*R)}g.fill();
  if(d){const s=CHARS[d.c].sp[d.k],h=Math.min(186,176*s.h/s.w);if(s.i)g.drawImage(s.i,98-h*s.w/s.h/2,-h/2,h*s.w/s.h,h)}
  else{g.lineWidth=7;g.strokeStyle=INK;g.fillStyle='#38b6ff';g.beginPath();g.moveTo(98,-84);g.bezierCurveTo(118,-44,158,-8,158,24);g.arc(98,24,60,0,Math.PI);g.bezierCurveTo(38,-8,78,-44,98,-84);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffffffcc';g.beginPath();g.ellipse(72,22,11,24,.35,0,TAU);g.fill()}
  const n=d?nameOf(d):'マナ超回復';
  label(g,'フィーバー！',285,-62,25,'#ffd21f');label(g,n,285,-10,Math.min(44,205/n.length),'#fff');label(g,d?`能力 ${CFG.feverPower}倍！`:`回復 ${CFG.feverRegen}倍！`,285,50,36,'#ffd21f');
  g.restore();
}
