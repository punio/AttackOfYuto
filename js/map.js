// ---------- 道とタワー置き場 ----------
// 近道(短い)と遠回り(くねくね)。どちらが左かはステージごとに変わる
const SHORT=[[95,650],[95,520],[80,420],[105,310],[90,210],[120,150],[200,112]];
const LONG=[[330,650],[330,585],[360,540],[200,488],[360,410],[200,334],[360,255],[270,178],[200,112]];
const STEP=3;
function makePath(p){
  const raw=[],q=[p[0],...p,p[p.length-1]];
  for(let i=1;i<q.length-2;i++)for(let k=0;k<40;k++){
    const t=k/40,[a,b,c,d]=[q[i-1],q[i],q[i+1],q[i+2]];
    raw.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));
  }
  raw.push(p[p.length-1]);
  const out=[];let need=0;
  for(let i=1;i<raw.length;i++){
    const [x,y]=raw[i-1],dx=raw[i][0]-x,dy=raw[i][1]-y,l=Math.hypot(dx,dy);
    while(need<=l&&l){out.push({x:x+dx*need/l,y:y+dy*need/l,nx:-dy/l,ny:dx/l});need+=STEP}
    need-=l;
  }
  return out;
}
const SHORT_SLOTS=[[150,430],[38,500],[150,265],[36,390],[38,285],[36,200],[150,545],[155,190]];
const LONG_SLOTS=[[215,412],[345,478],[345,332],[222,262],[345,185],[300,332],[255,412],[308,478],[245,560]];
const MAPS=[0,1].map(short=>{ // short = 近道がある側 (0:左 1:右)
  const fit=(a,left)=>a.map(([x,y])=>[left?x:W-x,y]),L=short===0;
  const s=makePath(fit(SHORT,L)),l=makePath(fit(LONG,L)),path=L?[s,l]:[l,s];
  return{short,path,len:path.map(p=>(p.length-1)*STEP),
    shape:path.map(p=>{const q=new Path2D();p.forEach((c,i)=>i?q.lineTo(c.x,c.y):q.moveTo(c.x,c.y));return q}),
    slots:[...fit(SHORT_SLOTS,L).map(([x,y])=>({x,y,lane:short})),...fit(LONG_SLOTS,L).map(([x,y])=>({x,y,lane:1-short}))]};
});
