// ---------- 絵 ----------
const cv=$('c'),g=cv.getContext('2d');let cw=1,ch=1,S=1,GY=1,PX=1,zoom=1,now=0;
const PIC={};for(const k in ART)if(k.startsWith('run-')){const i=new Image();i.onload=()=>PIC[k]=/fuji|swan|tree|hut/.test(k)?pale(i):i;i.src=ART[k]}
// 奥の景色は少し白くして、障害物の青とピンクを目立たせる
function pale(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#ffffff66';x.fillRect(0,0,c.width,c.height);return c}
function fit(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cw=Math.max(1,r.width);ch=Math.max(1,r.height);cv.width=cw*d;cv.height=ch*d;g.setTransform(d,0,0,d,0,0);if(paused)draw()}
new ResizeObserver(fit).observe(cv);
// 走るYutoの絵ごとの高さと、足元のずれ
const POSE={'run-yuto-a':[112,0],'run-yuto-b':[112,0],'run-yuto-c':[112,0],'run-yuto-jump':[112,0],'run-yuto-attack':[112,0],'run-yuto-hit':[96,0]};
const sx=x=>PX+(x-G.d)*S,sy=y=>GY-y*S;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
// 朝 → 昼 → 夕焼け。進むほど空の色が変わる: 空の上 / 空の下 / 湖
const SKY=[[0,'#8fd0ff','#fff0cf','#4aa9d6'],[.35,'#4db5ff','#d4f1ff','#2f98d0'],[.7,'#6f8fe8','#ffdca0','#4a86c4'],[1,'#7a4bb0','#ff9a5a','#8a63b8']];
function sky(p){let i=1;while(i<SKY.length-1&&SKY[i][0]<p)i++;const a=SKY[i-1],b=SKY[i],t=clamp((p-a[0])/(b[0]-a[0]),0,1);return[1,2,3].map(j=>mix(a[j],b[j],t))}
function text(s,x,y,size,c,w=.22){g.font=`${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*w;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function pic(k,x,y,h,flip){const i=PIC[k];if(!i)return 0;const w=h*i.width/i.height;if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(i,-w/2,y-h,w,h);g.restore()}else g.drawImage(i,x-w/2,y-h,w,h);return w}
// 奥の景色を、手前より遅く流して並べる
function row(k,gap,rate,base,h,seed){const off=G.d*rate,a=Math.floor((off-PX/S-300)/gap),b=Math.ceil((off+(cw-PX)/S+300)/gap);for(let i=a;i<=b;i++){const j=Math.abs(Math.sin(i*12.9898+seed)*43758.5)%1;if(j<.25)continue;pic(k,PX+(i*gap+j*gap*.5-off)*S,sy(base),h*(.85+j*.3)*S)}}
// 湖の向こうの山々。奥と手前の2列
function hills(hz,p){
  const k=hillAt(p),shift=p*2600,tint=clamp((p-.55)*1.6,0,.6);
  for(const[h,c,a,b]of[[150,"#8fb8a8",.0072,1.3],[96,"#74a877",.0108,4.1]]){
    g.beginPath();g.moveTo(-40,hz+4);
    for(let x=-40;x<=cw+40;x+=6){const u=x/S-shift,r=.55+.27*Math.sin(u*a+b)+.14*Math.sin(u*a*2.3+b*2)+.05*Math.sin(u*a*6.1);g.lineTo(x,hz-h*k*r*S)}
    g.lineTo(cw+40,hz+4);g.closePath();g.fillStyle=mix(c,"#7b5a92",tint);g.fill();g.strokeStyle="#2b123888";g.lineWidth=3*S;g.stroke();
  }
}
function back(){
  const p=prog(),[a,b,lake]=sky(p),hz=sy(128);
  let q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(-30,-30,cw+60,hz+32);
  const fh=Math.min(200*S,cw*.2),fw=PIC['run-fuji']?fh*PIC['run-fuji'].width/PIC['run-fuji'].height:fh*3,f=fujiAt(clamp(p,0,1));
  // 太陽は左から右へ動き、ゴールのころ富士山の頂上に沈む
  g.fillStyle=p>.7?'#ffe2a0':'#fff6d0';g.beginPath();g.arc(cw*.15+cw*.59*clamp(p,0,1),hz-fh-90*S*Math.sin(Math.PI*clamp(p,0,1)),24*S,0,TAU);g.fill();
  if(f!==null)pic("run-fuji",cw*f[0]+f[1]*fw*.52,hz+2,fh);
  hills(hz,p);
  g.fillStyle=lake;g.fillRect(-30,hz,cw+60,90*S);
  g.fillStyle='#ffffff88';for(let i=0;i<26;i++){const z=i%5,w=(26+z*16)*S,L=cw+200,x=((i*173-G.d*(.12+z*.07)*S-now*8)%L+L)%L-100;g.fillRect(x,hz+(8+z*13)*S,w,2.5*S)}
  row('run-swan',1500,.28,92,62,3);
  g.fillStyle=mix('#86c95a','#b08a52',clamp((p-.6)*1.6,0,.6));g.fillRect(-30,sy(72),cw+60,76*S);
  g.fillStyle='#ffffff30';g.fillRect(-30,sy(72),cw+60,5*S);
  row('run-tree',330,.55,52,190,1);row('run-hut',2300,.55,46,120,7);
  // 道
  g.fillStyle='#f3dca8';g.fillRect(-30,sy(20),cw+60,24*S);g.fillStyle=INK;g.fillRect(-30,sy(22),cw+60,3*S);
  g.fillStyle='#dcb877';g.fillRect(-30,GY+4*S,cw+60,ch-GY+40);
  g.fillStyle='#fff3cf';const gap=170,o=((-G.d*S)%(gap*S)+gap*S)%(gap*S);for(let x=o-gap*S;x<cw+gap*S;x+=gap*S)g.fillRect(x+PX%(gap*S)-gap*S,GY+20*S,84*S,7*S);
  g.fillStyle='#b98f52';for(let i=0;i<14;i++){const L=cw/S+200,x=((i*211-G.d)%L+L)%L;g.fillRect((x-100)*S,GY+(38+i%3*17)*S,(16+i%4*6)*S,5*S)}
}
function gate(x,label,goal){const X=sx(x);if(X<-260*S||X>cw+260*S)return;pic('run-gate',X,GY+4*S,250*S);if(label)text(label,X,sy(goal?275:268),(goal?40:24)*S,goal?'#ffd21f':'#fff')}
function badge(x,y,act,r){ // 色だけでなく形でも: ジャンプは上矢印、アタックは星
  g.fillStyle=act?PINK:BLUE;g.strokeStyle='#fff';g.lineWidth=r*.3;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();
  if(act)for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?r*.3:r*.68;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}
  else{g.moveTo(x,y-r*.62);g.lineTo(x+r*.56,y);g.lineTo(x+r*.2,y);g.lineTo(x+r*.2,y+r*.55);g.lineTo(x-r*.2,y+r*.55);g.lineTo(x-r*.2,y);g.lineTo(x-r*.56,y)}
  g.closePath();g.fill();
}
function obstacle(o){
  const X=sx(o.x);if(X<-200||X>cw+200||o.y>900)return;const h=o.K.h*S,bob=o.k==='air'?Math.sin(now*5+o.ph)*4*S:0;
  g.save();g.translate(X,sy(o.y)-h/2+bob);if(o.fly){const z=Math.max(.05,1-(o.far||0)/.62);g.scale(z,z);g.rotate(o.a)}
  if(!pic(o.pic,0,h/2,h)){g.fillStyle=o.K.act?PINK:BLUE;g.fillRect(-o.K.w*S/2,-h/2,o.K.w*S,h)}
  g.restore();
  if(!o.fly&&!o.past){const t=Math.sin(now*9)*3*S;badge(X,o.k==='low'&&G.obs.some(q=>q.k==='air'&&Math.abs(q.x-o.x)<10)?GY+24*S:sy(o.y+o.K.h+22)+t,o.K.act,14*S)}
}
function poseNow(){if(G.hurt>0)return'run-yuto-hit';if(G.atk>-.06)return'run-yuto-attack';if(G.y>4)return'run-yuto-jump';if(mode==='count')return'run-yuto-b';return['run-yuto-a','run-yuto-b','run-yuto-c','run-yuto-b'][Math.floor((G.stepN+G.foot/92)*2)%4]}
let trail=[];
function runner(){
  const k=poseNow(),[h,dy]=POSE[k],X=PX,Y=sy(G.y-dy)+4*S,hop=G.y<=0&&mode!=='count'?Math.abs(Math.sin((G.stepN+G.foot/92)*Math.PI))*6*S:0;
  g.fillStyle='#2b123833';g.beginPath();g.ellipse(X,GY+4*S,34*S*(1-Math.min(.6,G.y/300)),6*S,0,0,TAU);g.fill();
  // 残像: 速いときとダッシュ中
  trail.push({k,d:G.d,y:G.y});if(trail.length>12)trail.shift();
  const fast=G.dash>0?1:clamp((G.v-520)/400,0,.5);
  if(fast>0)for(let i=0;i<trail.length-2;i+=3){const t=trail[i],d=(trail.length-i)*(G.dash>0?11:7);g.globalAlpha=fast*.35*(i+2)/12;pic(t.k,X-d*S,sy(t.y)+4*S,POSE[t.k][0]*S)}
  g.globalAlpha=1;
  if(G.dash>0){const r=(70+Math.sin(now*30)*6)*S,q=g.createRadialGradient(X,Y-55*S,r*.2,X,Y-55*S,r);q.addColorStop(0,'#fffbd0');q.addColorStop(.6,'#ffd21faa');q.addColorStop(1,'#ffd21f00');g.fillStyle=q;g.beginPath();g.arc(X,Y-55*S,r,0,TAU);g.fill()}
  if(G.perk.shield>0){g.strokeStyle='#39d9a0';g.lineWidth=4*S;g.beginPath();g.arc(X,Y-56*S,66*S,0,TAU);g.stroke()}
  if(!(G.inv>0&&G.hurt<=0&&G.dash<=0&&Math.floor(now*16)%2)){ // 白いふちどりで背景から浮かせる
    g.save();g.translate(X,Y-hop);g.rotate(G.hurt>0?-(.55-G.hurt)*5:clamp((G.v-400)/2600,0,.14)+(G.dash>0?.1:0));pic(k,0,0,h*S);g.restore()}
  if(G.atk>0){ // ふりぬく弧
    const t=1-G.atk/C.atk,R=range()*S;g.save();g.translate(X+10*S,Y-56*S);g.globalAlpha=1-t*.6;g.lineCap='round';
    for(const[c,w]of[[PINK,22],['#fff',9]]){g.strokeStyle=c;g.lineWidth=w*S*(1-t*.5);g.beginPath();g.ellipse(0,0,R,62*S,0,-1.25+t*.5,-1.25+t*2.5+.4);g.stroke()}g.restore()}
}
function effects(){
  for(const p of parts){const a=clamp(p.l/p.m*1.6,0,1),x=sx(p.x),y=sy(p.y);g.globalAlpha=a;
    if(p.k===3){g.strokeStyle=p.c;g.lineWidth=10*S*a;g.beginPath();g.arc(x,y,p.r*S*(1-p.l/p.m*.8),0,TAU);g.stroke();continue}
    g.fillStyle=p.c;if(p.k===2){g.globalAlpha=a*.7;g.beginPath();g.arc(x,y,p.r*S*(1.6-a*.6),0,TAU);g.fill();continue}
    g.save();g.translate(x,y);g.rotate(p.a);const r=p.r*S;if(p.k===1){g.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5,R=i%2?r*.5:r*1.25;g.lineTo(Math.cos(q)*R,Math.sin(q)*R)}g.closePath();g.fill()}else g.fillRect(-r,-r,r*2,r*1.6);g.restore()}
  g.globalAlpha=1;
  const q=G.dash>0?1:clamp((pace()-480)/420,0,.8);
  if(q>0&&!calm&&mode!=='pick'){g.fillStyle=G.dash>0?'#fff7c0':'#ffffff';g.globalAlpha=.25+.45*q;for(let i=0;i<26*q;i++){const w=rnd(260,90)*S*(1+q),y=rnd(GY,ch*.12);g.fillRect(rnd(cw+w)-w,y,w,rnd(4,1.5)*S)}g.globalAlpha=1}
  for(const s of says){g.globalAlpha=clamp(s.l/s.m*2,0,1);const z=1+Math.max(0,s.l/s.m-.8)*3;text(s.s,clamp(sx(s.x),60,cw-60),Math.max(ch*.3,sy(s.y)),Math.max(15,s.size*S*1.15)*z,s.c)}g.globalAlpha=1;
}
function lakeMap(){ // コース全景。スケッチと同じ形と位置
  const room=ch*(cw>ch*1.25?.34:.36),w=Math.min(cw*.84,room/ROUTE.ratio,520),cx=cw/2,cy=14+w*ROUTE.ratio/2+6,P=p=>[cx+p[0]*w,cy+p[1]*w],u=clamp(w/300,.6,1.4);
  const path=(to=1)=>{g.beginPath();const n=ROUTE.pts.length;ROUTE.pts.forEach(p=>g.lineTo(...P(p)))};
  g.lineJoin=g.lineCap='round';path();g.closePath();g.fillStyle='#ffffffb0';g.fill();g.strokeStyle='#fff';g.lineWidth=13*u;g.stroke();g.strokeStyle='#00a2e8';g.lineWidth=6*u;g.stroke();
  const p=clamp(prog(),0,1);if(mode!=='demo'&&p>0){g.beginPath();for(let i=0;i<=90*p;i++)g.lineTo(...P(ROUTE.at(i/90)));g.lineTo(...P(ROUTE.at(p)));g.strokeStyle='#ff7f27';g.lineWidth=7*u;g.stroke()}
  for(let i=1;i<C.gates;i++){const[x,y]=P(ROUTE.at(i/C.gates));g.fillStyle=mode!=='demo'&&i<G.gate?'#ff7f27':'#ffd21f';g.strokeStyle=INK;g.lineWidth=1.5*u;g.beginPath();g.arc(x,y,4.5*u,0,TAU);g.fill();g.stroke()}
  const s=P(ROUTE.at(0));g.fillStyle=INK;g.fillRect(s[0]-1.2*u,s[1]-20*u,2.4*u,20*u);g.fillStyle=PINK;g.beginPath();g.moveTo(s[0],s[1]-20*u);g.lineTo(s[0]+14*u,s[1]-15*u);g.lineTo(s[0],s[1]-10*u);g.fill();
  if(rec&&mode!=='demo'){let i=rec.s.findIndex(t=>t>G.t);const q=i<0?1:i<1?0:(i-1+(G.t-rec.s[i-1])/Math.max(.001,rec.s[i]-rec.s[i-1]))/100,[x,y]=P(ROUTE.at(q));g.fillStyle='#8d8399';g.strokeStyle='#fff';g.lineWidth=2*u;g.beginPath();g.arc(x,y,6*u,0,TAU);g.fill();g.stroke()}
  const[x,y]=P(ROUTE.at(p));g.fillStyle='#ff7f2755';g.beginPath();g.arc(x,y,(13+Math.sin(now*6)*3)*u,0,TAU);g.fill();g.fillStyle='#ff7f27';g.strokeStyle='#fff';g.lineWidth=2.5*u;g.beginPath();g.arc(x,y,8*u,0,TAU);g.fill();g.stroke();
  if(mode!=='demo')text(Math.floor(p*100)+'%',cx-w*.08,cy+w*.03,22*u,'#fff');
}
function draw(){
  // 速いほどカメラを引いて、先を見やすくする
  const want=Math.min(ch*.56/290,cw/(510+Math.min(1200,pace())*.28));zoom+=(want-zoom)*(Math.abs(want-zoom)>.3?1:.06);S=zoom;GY=ch*.84;PX=Math.max(56*S,cw*(cw<520?.14:.2));
  g.save();if(shake>0)g.translate(rnd(shake,-shake)*.6,rnd(shake,-shake)*.6);
  back();
  if(mode!=='demo'){gate(0,'スタート');for(let i=1;i<C.gates;i++)gate(C.len*i/C.gates,'くじ '+i);gate(C.len,'ゴール',1)}
  G.obs.forEach(obstacle);runner();effects();g.restore();
  lakeMap();
  if(flashA>0){g.globalAlpha=flashA;g.fillStyle=flashC;g.fillRect(0,0,cw,ch);g.globalAlpha=1}
  if(big){const t=big.m-big.l,z=calm?1:t<.14?2.4-t*10:1,y=ch*.5,size=Math.min(64,cw*.15)*z;g.globalAlpha=clamp(big.l*4,0,1);if(big.sub){g.fillStyle='#2b1238d9';g.fillRect(0,y-46,cw,110)}text(big.s,cw/2,y,size,big.c);if(big.sub)text(big.sub,cw/2,y+44,Math.min(24,cw*.055),'#fff');g.globalAlpha=1}
}
