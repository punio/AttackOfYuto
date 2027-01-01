const W=400,H=610,TAU=Math.PI*2,INK='#2b1238',$=i=>document.getElementById(i);
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT='"Dela Gothic One","Hiragino Maru Gothic ProN","Yu Gothic UI",sans-serif';
