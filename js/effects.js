// ---------- 演出 ----------
// 粒の種類 kind: 0 四角 / 1 星 / 2 けむり / 3 火花の線 / 4 紙ふぶき
const GRAV=[330,180,-50,120,130];
function burst(x,y,n,cols,sp=120,r=4,kind=0,up=40){
  for(let i=0;i<n&&parts.length<620;i++){const a=rnd(TAU),v=rnd(sp,sp*.3),l=rnd(.7,.3)*(kind===4?2.6:kind===2?1.5:1);
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,l,m:l,r:rnd(r,r*.5),c:pick(cols),k:kind,a:rnd(TAU),w:rnd(9,-9)})}
}
const wave=(x,y,R,c='#fff',l=.4)=>{if(rings.length<40)rings.push({x,y,R,l,m:l,c,line:1})}; // 広がる輪
function flash(c,a=.4){const now=performance.now();if(calm||mode==='demo'||now-flashT<400)return;flashT=now;flashC=c;flashA=a} // 点滅しすぎないよう間隔をあける
const zoom=v=>{if(!calm&&mode!=='demo')punch=Math.max(punch,v)};
let popT=0;
function pop(x,y,s,size=24,c='#ffd21f',force){ // マンガの効果音
  const now=performance.now();if(mode==='demo'||!force&&now-popT<140)return;popT=now;
  if(pops.length>5)pops.shift();const hw=Math.min(195,(s.length*size*.5+12)*1.25);pops.push({x:clamp(x,hw,W-hw),y:clamp(y,60,560),s,size,c,l:.75,m:.75,a:rnd(.22,-.22)});
}
const buzz=v=>{if(sound&&!calm&&mode!=='demo'){try{navigator.vibrate?.(v)}catch{}}};
const FIRE=['#ff3d1f','#ff8a1f','#ffd21f','#fff'],PARTY=['#ffd21f','#ff3d8b','#5db7ff','#7dff8a','#fff'];
function say(x,y,s,size=14,c='#fff',l=.7){if(texts.length>36)texts.shift();texts.push({x,y,s,size,c,l,m:l})}
function shout(s,c='#ffd21f',l=1.1){banner={s,c,l,m:l}}
const bump=v=>{if(!calm)shake=Math.min(18,Math.max(shake,v*1.3))};
