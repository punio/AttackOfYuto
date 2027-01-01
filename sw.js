// 番号(?v=...)付きの部品だけをブラウザに保存する。番号は中身から作るので、同じ番号なら中身も同じ。
// index.html には手を出さないので、公開し直せば新しい番号が読まれる。
const BOX='parts';
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
const isPart=u=>u.origin===location.origin&&u.searchParams.has('v')&&/\.(js|css|png)$/.test(u.pathname);
async function save(url,res){
  const u=new URL(url),sum=await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer());
  const hex=[...new Uint8Array(sum)].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(!hex.startsWith(u.searchParams.get('v')))return; // 公開の途中で古い中身が来たら、保存しない
  const box=await caches.open(BOX);
  for(const k of await box.keys())if(new URL(k.url).pathname===u.pathname&&k.url!==url)await box.delete(k); // 前の版を捨てる
  await box.put(url,res);
}
addEventListener('fetch',e=>{
  const url=e.request.url;
  if(e.request.method!=='GET'||!isPart(new URL(url)))return;
  e.respondWith((async()=>{
    try{const hit=await(await caches.open(BOX)).match(url);if(hit)return hit}catch{}
    const res=await fetch(e.request);
    if(res.ok){const copy=res.clone();e.waitUntil(save(url,copy).catch(()=>{}))}
    return res;
  })());
});
// 初めて開いたときは sw.js より先に部品が読まれるので、ページから一覧をもらって保存する
addEventListener('message',e=>e.waitUntil(Promise.all(e.data.filter(n=>isPart(new URL(n))).map(async n=>{
  if(await(await caches.open(BOX)).match(n))return;
  const res=await fetch(n);if(res.ok)await save(n,res);
})).catch(()=>{})));
