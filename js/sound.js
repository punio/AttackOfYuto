// ---------- 音(ファイルなしの合成音) ----------
let AC,noise;const last={};
function wake(){
  if(!sound)return;
  try{AC??=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});
    if(!noise){noise=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd(1,-1)*(1-i/d.length)}
  }catch{}
}
function beep(id,f,len=.08,type='square',v=.05,to=f,gap=35){
  if(!AC||!sound||mode==='demo'||AC.state!=='running')return;
  const now=performance.now();if(now-(last[id]||0)<gap)return;last[id]=now;
  const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+len);
}
function boom(v=.22){
  if(!AC||!noise||!sound||mode==='demo'||AC.state!=='running')return;
  const now=performance.now();if(now-(last.boom||0)<60)return;last.boom=now;
  const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(120,t+.35);
  g.gain.value=v;s.connect(f).connect(g).connect(AC.destination);s.start(t);
}
const tune=(a,gap=80)=>a.forEach((f,i)=>setTimeout(()=>beep('t'+i,f,.16,'triangle',.14),i*gap));
const SCALE=[0,2,4,7,9];
const note=c=>392*2**((SCALE[c%5]+12*Math.min(2,(c%15)/5|0))/12);
