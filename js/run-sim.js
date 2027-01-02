// 開発用: RUN.sim(回数,ミスの割合) で自動プレイのタイムと、ぶつかった回数を出す
function botPlay(miss){
  const o=G.obs.filter(o=>!o.fly&&!o.past&&o.x>G.d-10);if(G.dash>.15)return;
  const low=o.find(o=>!o.K.act),hot=o.find(o=>o.K.act);
  for(const q of[low,hot])if(q&&q.skip===undefined)q.skip=Math.random()<miss;
  if(low&&!low.skip&&!low.done&&(low.x-G.d)/G.v<.27&&G.y<=0){jump();low.done=1}
  if(hot&&!hot.skip&&hot.x-G.d-hot.K.w/2<range()*.8&&(hot.k!=='air'||G.y>10||G.y+92>hot.y))attack();
}
window.RUN={C,PERKS,get G(){return G},sim(runs=5,miss=.04){
  const keep=[G,mode,sound],out=[];simming=true;sound=false;
  for(let r=0;r<runs;r++){reset();mode='run';let i=0;while(mode!=='goal'&&i++<60000){if(mode==='pick')draw1(Math.random()*2|0);botPlay(miss);step(1/120)}out.push({t:+G.t.toFixed(1),hits:G.hits,combo:G.maxCombo,top:Math.round(G.topV/10)})}
  simming=false;[G,mode,sound]=keep;return out}};
