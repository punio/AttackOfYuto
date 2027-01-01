// ---------- 状態 ----------
let cut=null; // フィーバーのカットイン
let S,UP,mode='demo',best=0,sound=true,shake=0,stop=0;
let parts=[],texts=[],rings=[],pops=[],banner=null,flashC="#fff",flashA=0,flashT=0,punch=0,rays=0,raysC="#ffd21f";
try{sound=localStorage.getItem('slime-mute')!=='1'}catch{}
let MODE=MODES[0];
const bestKey=()=>'slime-best'+(MODE.id==='normal'?'':'-'+MODE.id); // 自己ベストは難易度ごと
function setMode(m){MODE=m;Object.assign(CFG,m.cfg);best=0;try{best=+localStorage.getItem(bestKey())||0}catch{}}
{let id;try{id=localStorage.getItem('slime-mode')}catch{}setMode(MODES.find(m=>m.id===id)||MODES[0])}
const gain=v=>{UP.score+=v*CFG.score};
const newUp=()=>({hpAll:1,sDmg:1,lRegen:1,road:1,nib:1,combo:0,purse:0,start:0,scrap:0,time:0,noice:0,extra:0,hitMana:0,onsen:0,rr:CFG.reroll,multi:1,slimeHp:1,bombHp:1,tankHp:1,spd:1,regen:1,bomb:1,bombR:0,nest:0,castle:1,jack:0,fever:0,charge:1,score:0,stage:1});
function newStage(){
  const n=UP.stage;
  S={hp:0,max:Math.round(CFG.castleHp*CFG.castleGrow**(n-1)),t:CFG.time+UP.time,mana:Math.min(manaMax(),CFG.manaStart+UP.start),units:[],towers:[],shots:[],combo:0,comboT:0,maxCombo:0,gauge:0,fever:0,fk:feverRoll(),push:[0,0],lane:null,map:MAPS[Math.random()*2|0],ambush:[],build:CFG.buildEvery,hitT:0,shown:1,kills:0};
  S.hp=S.max;cut=null;parts=[];texts=[];rings=[];pops=[];rays=0;
  // 近道は最初から守りが固い。遠回りは手薄に見えて、奥に伏兵が隠れている
  const mix=l=>S.map.slots.filter(s=>s.lane===l).sort(()=>Math.random()-.5),near=mix(S.map.short),far=mix(1-S.map.short);
  near.slice(0,Math.min(CFG.towerCap,CFG.shortTowers+(n*.6|0))).forEach(s=>addTower(s,0));
  const seen=Math.min(3,CFG.longTowers+(n/4|0));
  far.slice(0,seen).forEach(s=>addTower(s,0));S.ambush=far.slice(seen,seen+Math.min(5,CFG.longAmbush+(n*.4|0)));
}
function addTower(slot,wait){
  const n=UP.stage,k=n<2?(Math.random()<.7?0:1):(Math.random()*3|0),T=TOWERS[k],hp=T.hp*CFG.towerHpGrow**(n-1);
  S.towers.push({slot,x:slot.x,y:slot.y,lane:slot.lane,k,hp,max:hp,dmg:T.dmg*CFG.towerDmgGrow**(n-1),cd:rnd(.6),wait,kick:0,hurt:0});
}
