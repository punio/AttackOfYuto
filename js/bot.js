// ---------- お手本プレイ(タイトル裏と、バランス確認用) ----------
const bot={wait:0,next:1}; // next 1: 盾か爆弾を先に出す、0: 続けて群れ
function runBot(dt,smart=true){
  if(S.lane===null)S.lane=Math.random()*2|0;
  if(S.gauge>=100&&S.fever<=0){if(feverTarget())fever();else if(S.mana>=TEAM[S.fk].cost)send(S.fk,S.lane)}
  if((bot.wait-=dt)>0)return;bot.wait=.15;
  if(!smart){send(0,S.lane);return} // 何も考えず、たまったそばから出す
  const slots=k=>[0,1,2].filter(i=>TEAM[i].k===k),b=slots(1),h=slots(2),m=slots(0);
  const front=S.towers.filter(t=>t.lane===S.lane).length>2&&b.length?b:h.length?h:b;
  const use=bot.next&&front.length||!m.length?front:m,i=pick(use);
  if(S.mana<Math.max(use===m?20:16,TEAM[i].cost))return;
  send(i,S.lane);bot.next=bot.next?0:1;
}
