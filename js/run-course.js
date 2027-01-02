// ---------- コース(山中湖) ----------
// 手描きのスケッチの湖をそのままなぞった点。村の人のイメージに合わせた向きで、北が上ではない
const LAKE=[[825,240],[862,250],[900,262],[932,275],[955,258],[966,225],[984,207],[1010,203],[1040,216],[1066,240],[1076,272],[1068,302],[1043,333],[1005,356],[960,376],[912,394],[860,403],[795,408],[725,412],[690,407],[660,399],[632,374],[612,342],[597,318],[592,290],[601,260],[622,227],[650,211],[690,207],[730,212],[778,229]];
// 湖を左手に見て走るので反時計回り。スタートの点はそのままで、残りを逆順にする
LAKE.push(...LAKE.splice(1).reverse());
const ROUTE=(()=>{ // なめらかにつなぎ、進んだ割合 0〜1 から位置を出す
  const n=LAKE.length,pts=[];
  for(let i=0;i<n;i++)for(let k=0;k<12;k++){const t=k/12,[a,b,c,d]=[-1,0,1,2].map(j=>LAKE[(i+j+n)%n]);
    pts.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}
  pts.push(pts[0]);const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const all=len[len.length-1],x0=592,y0=203,w=484,h=209;
  const norm=p=>[(p[0]-x0-w/2)/w,(p[1]-y0-h/2)/w]; // 中心が 0、横幅が 1
  return{pts:pts.map(norm),ratio:h/w,at(p){const L=clamp(p,0,1)*all;let i=1;while(i<len.length-1&&len[i]<L)i++;const f=(L-len[i-1])/(len[i]-len[i-1]);return norm([0,1].map(j=>pts[i-1][j]+(pts[i][j]-pts[i-1][j])*f))}};
})();
// 富士山が見えるのは、スタート〜FUJI[0] と FUJI[1]〜ゴールだけ(進んだ割合)。ほかは周りの山々
const FUJI=[.14,.59];
// 富士山の山頂の横位置(0 左端、1 右端)と、端からさらに隠れた度合い(1 で完全に隠れる)。走るほど体が左へ回るので、景色は右へ流れる
const fujiAt=p=>p<FUJI[0]+.04?[Math.min(1,.74+.26*p/FUJI[0]),Math.max(0,(p-FUJI[0])/.04)]:p>FUJI[1]-.04?[Math.max(0,.74*(p-FUJI[1])/(1-FUJI[1])),Math.min(0,(p-FUJI[1])/.04)]:null;
// 山の高さの倍率。富士山が見えるところでは、すそに低く続くだけ
const hillAt=p=>.35+.65*clamp(Math.min((p-FUJI[0]+.06)/.08,(FUJI[1]+.06-p)/.08),0,1);
