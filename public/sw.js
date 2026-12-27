/* Copia local de la app para poder abrirla sin conexión.
   Primero se busca en la red (así siempre se ve la última versión publicada) y, si no hay, se usa la copia. */
const CACHE='cepillado-1';
const APP=['./','postales.js','fuentes/fuentes.css','fuentes/fredoka.woff2','fuentes/josefin-sans.woff2','fuentes/nunito.woff2','fuentes/nunito-sans.woff2','manifest.webmanifest','icon-32.png','icon-180.png','icon-192.png','icon-512.png'];

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(APP)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cepillado-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request,o=new URL(r.url).origin;
 if(r.method!=='GET'||o!==self.location.origin)return; // el widget no pasa por aquí
 e.respondWith(responder(r));
});
async function responder(r){
 const c=await caches.open(CACHE);
 const inicio=r.mode==='navigate'&&new URL(r.url).pathname===new URL('./',self.location).pathname;
 const clave=inicio?'./':r;
 const copia=await c.match(clave);
 const red=fetch(r).then(async res=>{
  if(res.ok||res.type==='opaque')await c.put(clave,res.clone()).catch(()=>{});
  return res;
 });
 if(!copia)return red;
 // con una red muy lenta no se espera más de 3 s, porque ya hay copia
 return Promise.race([red.catch(()=>copia),new Promise(ok=>setTimeout(()=>ok(copia),3000))]);
}
