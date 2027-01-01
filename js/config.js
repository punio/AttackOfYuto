// ============================================================
//  調整用の数字。ここを変えて保存→再読み込みで手触りが変わります
// ============================================================
const CFG={
  time:45,            // 1ステージの秒数
  manaMax:30, manaStart:15, manaRegen:5,   // マナ上限 / 開始時 / 毎秒回復
  manaOnHit:.35,      // 城に1体届くごとのマナ回復
  castleHp:60, castleGrow:1.5,             // 城HP / ステージごとの倍率
  shortTowers:3, longTowers:1, longAmbush:1, // 最初のタワー数: 近道 / 遠回り / 遠回りの伏兵
  longRegen:1.5,        // 遠回りを選んだときのマナ回復の倍率
  towerHpGrow:1.17, towerDmgGrow:1.17,
  buildEvery:7.5,       // 殿さまが増援タワーを建てる間隔(秒)
  jackpot:.03,        // 成金Yutoが出る確率
  nibTank:9, nibSmall:.25, // 重装型 / 大軍型(マナ1あたり)がタワーに与える毎秒のダメージ
  feverTime:6,        // フィーバーの秒数
  feverRegen:3,       // マナのフィーバー中の、マナ回復の倍率
  feverPower:5,       // キャラのフィーバー中の、体力・攻撃・爆発・回復の倍率
  feverSpeed:1.5,     // 同じく、足の速さの倍率
  unitMax:250,        // 場に出せる数。超えた分は、場にいる同じキャラに合体して強くなる
  comboTime:1.6,      // コンボが切れるまでの秒数
};
// 難易度。選ぶと cfg の数字が上の CFG に入る。score はスコアの倍率
const MODES=[
  {id:'normal',name:'ふつう',note:'得点が一番のびる',cfg:{castleGrow:1.5,towerHpGrow:1.17,towerDmgGrow:1.17,shortTowers:3,towerCap:7,buildMin:5,manaRegen:5,score:1,reroll:5}},
  {id:'easy',name:'かんたん',note:'得点は少なめ',cfg:{castleGrow:1.32,towerHpGrow:1.12,towerDmgGrow:1.11,shortTowers:3,towerCap:6,buildMin:6.5,manaRegen:5.5,score:.08,reroll:10}},
  {id:'super',name:'すげーかんたん',note:'得点はわずか',cfg:{castleGrow:1.22,towerHpGrow:1.08,towerDmgGrow:1.07,shortTowers:2,towerCap:5,buildMin:9,manaRegen:6,score:.003,reroll:15}},
];
