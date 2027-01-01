const num=v=>(Math.round(v*10)/10).toLocaleString();
const pct=(l,k)=>[l,u=>num((u[k]||1)*100)+'%'];
const CARDS=[
  {n:'ぶんれつ',      k:0,d:'{0}が1回で出る数 +1',rare:1,f:u=>u.multi++},
  {n:'むちむちボディ',k:0,d:'{0}の体力 +60%',f:u=>u.slimeHp*=1.6},
  {n:'ぜんりょく疾走',d:'全員の足の速さ +20%',             f:u=>u.spd*=1.2},
  {n:'マナの泉',      d:'マナ回復 +35%',                   f:u=>u.regen*=1.35},
  {n:'大火力ボム',    k:1,d:'{1}の爆発の威力 +50%、範囲 +16',   f:u=>{u.bomb*=1.5;u.bombR+=16}},
  {n:'マトリョーシカ',k:2,d:'{2}が倒れると{n}6人が出る',f:u=>u.nest+=6},
  {n:'石頭',          d:'城へのダメージ +40%',             f:u=>u.castle*=1.4},
  {n:'金ぴか体質',    d:'成金キャラの確率 +5%',            rare:1,f:u=>u.jack+=.05},
  {n:'終わらない祭り',d:'フィーバー +2.5秒、たまる速さ +30%',f:u=>{u.fever+=2.5;u.charge*=1.3}},
  {n:'火薬ぎっしり',  k:1,d:'{1}の体力 +70%',f:u=>u.bombHp*=1.7},
  {n:'鉄のヨロイ',    k:2,d:'{2}の体力 +70%',f:u=>u.tankHp*=1.7},
  // だれでも使える
  {n:'コンボ魂',      d:'10コンボごとに城へのダメージ +4%',f:u=>{u.combo+=.04},t:[['10コンボごと',u=>'+'+num(u.combo*100)+'%']]},
  {n:'へそくり',      d:'ステージ開始時のマナ +6',f:u=>{u.start+=6},t:[['開始時のマナ',u=>Math.min(CFG.manaMax+u.purse,CFG.manaStart+u.start)]]},
  {n:'大きな財布',    d:'マナの上限 +10',f:u=>{u.purse+=10},t:[['マナの上限',u=>CFG.manaMax+u.purse]]},
  {n:'解体業者',      d:'タワーを壊したときのマナ +4',f:u=>{u.scrap+=4},t:[['1つ壊すと',u=>'マナ '+(6+u.scrap)]]},
  {n:'時間どろぼう',  d:'制限時間 +4秒',rare:1,f:u=>{u.time+=4},t:[['制限時間',u=>CFG.time+u.time+'秒']]},
  {n:'近道マスター',  d:'近道を選ぶと、城へのダメージ +60%',f:mul('sDmg',1.6),t:[['近道のとき',u=>num(u.sDmg*100)+'%']]},
  {n:'遠回りマスター',d:'遠回りを選ぶと、マナ回復 +50%',f:mul('lRegen',1.5),t:[['遠回りのとき毎秒',u=>num(CFG.manaRegen*u.regen*CFG.longRegen*u.lRegen)]]},
  // 引いた3体によっては効かない
  {n:'おひねり',      k:0,d:'{0}が城に届くとマナ +0.15',f:u=>{u.hitMana+=.15},t:[['1体ごとのマナ',u=>'+'+(CFG.manaOnHit+u.hitMana).toFixed(2)]]},
  {n:'もう1発',       k:1,d:'{1}が30%の確率で1体おまけ',f:u=>{u.extra+=.3},t:[['おまけの確率',u=>num(u.extra*100)+'%']]},
  {n:'とげとげ',      k:2,d:'{2}がタワーを殴る力 2倍',f:mul('nib',2),t:[['殴る力',u=>num(u.nib*100)+'%']]},
  {n:'Yuto魂',        c:0,d:'Yuto系みんなの体力 +60%',f:mul('ch0',1.6),t:[pct('Yuto系の体力','ch0')]},
  {n:'ピヨ魂',        c:1,d:'ピヨ系みんなの足の速さ +35%',f:mul('cs1',1.35),t:[pct('ピヨ系の足','cs1')]},
  {n:'フジさん魂',    c:2,d:'フジさん系みんなの城へのダメージ +70%',f:mul('cd2',1.7),t:[pct('フジさん系のダメージ','cd2')]},
  {n:'道の達人',      d:'得意な道での効果 +60%',need:()=>TEAM.some(d=>d.road),no:'得意な道のあるキャラがいない',f:u=>{u.road+=.6},t:[['得意な道の効果',u=>num(u.road*100)+'%']]},
  {n:'きずなの証',    d:'発動中のセット1つにつき、全員の体力と城へのダメージ +40%',rare:1,need:()=>sets().length>0,no:'セット効果が発動していない',
    f:u=>{const v=1+.4*sets().length;u.hpAll*=v;u.castle*=v},t:[['全員の体力',u=>num(u.hpAll*100)+'%'],['城へのダメージ',u=>num(u.castle*100)+'%']]},
  {n:'三位一体',      d:'3つの型がそろっていると、全員の体力 +50%',need:()=>new Set(TEAM.map(d=>d.k)).size===3,no:'3つの型がそろっていない',f:u=>{u.hpAll*=1.5},t:[['全員の体力',u=>num(u.hpAll*100)+'%']]},
  {n:'かいろ',        d:'全員が氷で遅くならない',need:()=>!UP.noice,no:'もう持っている',f:u=>{u.noice=1},t:[['氷',u=>u.noice?'効かない':'遅くなる']]},
  // 専用カード。そのキャラがいれば強い
  {n:'Yuto応援団',    i:0,d:'Yuto専用。体力と城へのダメージ +80%',f:u=>{mul('hp0',1.8)(u);mul('dm0',1.8)(u)},t:[pct('体力','hp0'),pct('ダメージ','dm0')]},
  {n:'ピヨの朝練',    i:1,d:'ピヨ専用。足 +30%、城へのダメージ +80%',f:u=>{mul('sp1',1.3)(u);mul('dm1',1.8)(u)},t:[pct('足','sp1'),pct('ダメージ','dm1')]},
  {n:'初冠雪',        i:2,d:'フジさん専用。体力 +120%',f:mul('hp2',2.2),t:[pct('体力','hp2')]},
  {n:'長い導火線',    i:3,d:'爆弾Yuto専用。爆発の威力 2倍',f:mul('pw3',2),t:[pct('威力','pw3')]},
  {n:'特大の花火玉',  i:4,d:'爆弾ピヨ専用。爆発の威力 2倍',f:mul('pw4',2),t:[pct('威力','pw4')]},
  {n:'大噴火',        i:5,d:'爆弾フジさん専用。噴火の回数 +70%',f:mul('rt5',1.7),t:[pct('噴火の回数','rt5')]},
  {n:'筋トレ',        i:6,d:'重装Yuto専用。体力 +120%',f:mul('hp6',2.2),t:[pct('体力','hp6')]},
  {n:'子守歌',        i:7,d:'重装ピヨ専用。回復量 2倍、体力 +50%',f:u=>{mul('hl7',2)(u);mul('hp7',1.5)(u)},t:[pct('回復量','hl7'),pct('体力','hp7')]},
  {n:'地ならし',      i:8,d:'重装フジさん専用。城へのダメージ 2倍',f:mul('dm8',2),t:[pct('ダメージ','dm8')]},
];

// カードに出す合計値。[見出し, 強化の状態から値を出す式]。選ぶ前と後の両方をこの式で計算する
const hpRows=k=>()=>members(k).map((d,_,a)=>[a.length>1?nameOf(d):'体力',u=>num(Math.round(d.hp*u[HPKEY[k]]))]),HPKEY=['slimeHp','bombHp','tankHp'];
const TOTALS={
  '火薬ぎっしり':hpRows(1),
  'ぶんれつ':[['1体ぶんで出る数',u=>u.multi+'人']],
  'むちむちボディ':hpRows(0),
  'ぜんりょく疾走':[['足の速さ',u=>num(u.spd*100)+'%']],
  'マナの泉':[['毎秒の回復',u=>num(CFG.manaRegen*u.regen)]],
  '大火力ボム':[['威力',u=>num(u.bomb*100)+'%'],['範囲',u=>'+'+u.bombR]],
  'マトリョーシカ':[['出る人数',u=>u.nest+'人']],
  '石頭':[['城へのダメージ',u=>num(u.castle*100)+'%']],
  '金ぴか体質':[['出る確率',u=>num((CFG.jackpot+u.jack)*100)+'%']],
  '終わらない祭り':[['長さ',u=>num(CFG.feverTime+u.fever)+'秒'],['たまる速さ',u=>num(u.charge*100)+'%']],
  '鉄のヨロイ':hpRows(2),
};
function totals(card){const after={...UP};card.f(after);
  if(!usable(card))return`<span class="tot no">いまは効果なし：${whyNot(card)}</span>`;const T=card.t||TOTALS[card.n];return(typeof T==="function"?T():T).map(([l,f])=>`<span class="tot"><span>${l}</span> ${f(UP)} <i>→</i> <b>${f(after)}</b></span>`).join('')}
