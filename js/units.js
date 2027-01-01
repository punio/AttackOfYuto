// キャラ9種。c: 0 Yuto / 1 ピヨ / 2 フジさん、k(型): 0 大軍 / 1 爆弾 / 2 重装。ゲーム開始時のガチャで3体を引く
// road: 得意な道(s 近道 / l 遠回り)、rk と rv: その道で何が何倍になるか
const TYPES=['大軍型','爆弾型','重装型'];
const ROSTER=[
  {c:0,k:0,cost:1, hp:10, spd:78, dmg:1,  r:11,gap:6, tag:'安さ一番',  desc:'とにかく数で押す',    tag2:'群集心理',desc2:'25体以上で足が速くなる'},
  {c:1,k:0,cost:1, hp:7,  spd:125,dmg:1,  r:11,gap:7, tag:'俊足',      desc:'もろいが足が速い',    desc2:'城へのダメージ2倍',road:'s',rk:'dmg',rv:2},
  {c:2,k:0,cost:2, hp:27, spd:64, dmg:2.4,r:13,gap:12,tag:'寒さに強い',desc:'氷が効かない',  desc2:'体力が2倍',road:'l',rk:'hp',rv:2},
  {c:0,k:1,cost:5, hp:42, spd:88, dmg:5,  r:13,gap:20,tag:'大爆発',    desc:'体当たりで大ダメージ',tag2:'道づれ',desc2:'やられても全力で爆発',pow:1,rad:66},
  {c:1,k:1,cost:5, hp:36, spd:100,dmg:5,  r:13,gap:20,tag:'広がる花火',desc:'広い範囲を攻撃',      desc2:'爆発の威力 +60%',road:'l',rk:'pow',rv:1.6,pow:.65,rad:115},
  {c:2,k:1,cost:7, hp:95, spd:50, dmg:7,  r:16,gap:28,tag:'何度も噴火',desc:'噴火しつつ進む',  desc2:'噴火の回数 +60%',road:'s',rk:'rate',rv:1.6,pow:.5,rad:74,keep:1.1},
  {c:0,k:2,cost:8, hp:190,spd:50, dmg:8,  r:20,gap:34,tag:'がんじょう',desc:'攻撃を受ける盾',  tag2:'根性',desc2:'被弾でマナ回復'},
  {c:1,k:2,cost:8, hp:135,spd:58, dmg:7,  r:20,gap:34,tag:'みんなを回復',desc:'まわりの体力を回復',desc2:'回復量が2倍',road:'l',rk:'heal',rv:2,heal:.08},
  {c:2,k:2,cost:12,hp:330,spd:42, dmg:26, r:22,gap:42,tag:'城こわし',  desc:'城に大ダメージ',desc2:'足の速さ1.5倍',road:'s',rk:'spd',rv:1.5},
];
ROSTER.forEach((d,i)=>{d.i=i;if(d.road)d.tag2=d.road==='s'?'近道が得意':'遠回りが得意'});
let TEAM=[];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const drawTeam=()=>shuffle(ROSTER).slice(0,3).sort((a,b)=>a.k-b.k||a.c-b.c);
const nameOf=d=>['','爆弾','重装'][d.k]+CHARS[d.c].name;
const members=k=>TEAM.filter(d=>d.k===k),small=()=>members(0)[0]||ROSTER[0]; // small: マトリョーシカで出てくるキャラ
const has=i=>TEAM.some(d=>d.i===i),allSame=f=>TEAM.length>0&&TEAM.every(d=>d[f]===TEAM[0][f]);
const mul=(k,v)=>u=>{u[k]=(u[k]||1)*v},g1=k=>UP[k]||1; // 強化の倍率。まだ無い項目は1倍
// 特定のキャラがそろうと発動するセット効果。t は ROSTER の番号
const SETS=[
  {n:'富士登山',    t:[0,2],d:'マナ回復 +30%',            f:mul('regen',1.3)},
  {n:'保育園',      t:[0,7],d:'Yutoの体力 +80%',          f:mul('hp0',1.8)},
  {n:'かけっこ',    t:[1,3],d:'ピヨと爆弾Yutoの足 +30%',  f:u=>{mul('sp1',1.3)(u);mul('sp3',1.3)(u)}},
  {n:'初日の出',    t:[1,8],d:'城へのダメージ +40%',      f:mul('castle',1.4)},
  {n:'火山活動',    t:[2,5],d:'爆発の威力 +50%',          f:mul('bomb',1.5)},
  {n:'花火大会',    t:[4,6],d:'フィーバーが2倍たまる',    f:mul('charge',2)},
  {n:'Yuto兄弟',    t:[3,6],d:'2体の体力 +60%',           f:u=>{mul('hp3',1.6)(u);mul('hp6',1.6)(u)}},
  {n:'温泉旅行',    t:[5,7],d:'全員の体力が少しずつ回復', f:u=>{u.onsen+=.05}},
  {n:'頂上決戦',    t:[4,8],d:'重装フジさんの体力 +60%',  f:mul('hp8',1.6)},
  {n:'そろい踏み',  on:()=>allSame('c'),d:'全員の体力と攻撃 +50%',f:u=>{u.hpAll*=1.5;u.castle*=1.5}},
  {n:'型だらけ',    on:()=>allSame('k'),d:'全員の足 +25%',f:mul('spd',1.25)},
];
const sets=()=>SETS.filter(s=>s.t?s.t.every(has):s.on());
const onRoad=(d,l)=>!!d.road&&(l===S.map.short)===(d.road==='s'); // l の道が得意か
const roadMul=(d,k)=>d.rk===k&&onRoad(d,S.lane)?1+(d.rv-1)*UP.road:1;
const hpMul=d=>UP[HPKEY[d.k]]*UP.hpAll*g1('hp'+d.i)*g1('ch'+d.c)*roadMul(d,'hp');
const dmgMul=d=>g1('dm'+d.i)*g1('cd'+d.c)*roadMul(d,'dmg')*(S.lane===S.map.short?UP.sDmg:1);
const spdMul=d=>g1('sp'+d.i)*g1('cs'+d.c)*roadMul(d,'spd');
const manaMax=()=>CFG.manaMax+UP.purse;
// 今の3体に効くカードか。効かないカードも「はずれ」として出る
const usable=c=>c.k!==undefined?members(c.k).length>0:c.c!==undefined?TEAM.some(d=>d.c===c.c):c.i!==undefined?has(c.i):c.need?c.need():true;
const whyNot=c=>c.k!==undefined?TYPES[c.k]+'がいない':c.c!==undefined?CHARS[c.c].name+'系がいない':c.i!==undefined?nameOf(ROSTER[c.i])+'がいない':c.no;
const cardText=c=>c.d.replace(/\{(\d)\}/g,(_,k)=>members(+k).map(nameOf).join('・')||TYPES[k]).replace('{n}',()=>nameOf(small()));
const TOWERS=[
  {name:'弓',  hp:60,range:86,dmg:10,every:.45,splash:0},
  {name:'大砲',hp:80,range:92,dmg:15,every:1.4,splash:36},
  {name:'氷',  hp:60,range:82,dmg:3, every:1.2,splash:42},
];
