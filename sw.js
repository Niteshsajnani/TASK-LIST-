const V='nitesh-task-v3';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net')return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put('./index.html',cp)});return res}).catch(function(){return caches.match('./index.html')}));
    return;
  }
  e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res})}));
});

self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus()}
    return self.clients.openWindow('./');
  }));
});
function idbOpen(){return new Promise(function(ok,no){var q=indexedDB.open('nt',1);q.onupgradeneeded=function(){q.result.createObjectStore('k')};q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)}})}
function idbGet(k){return idbOpen().then(function(db){return new Promise(function(ok){var r=db.transaction('k').objectStore('k').get(k);r.onsuccess=function(){ok(r.result)};r.onerror=function(){ok(null)}})})}
function idbSet(k,v){return idbOpen().then(function(db){return new Promise(function(ok){var t=db.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=ok})})}
function pad(n){return String(n).padStart(2,'0')}
function briefNow(){
  return idbGet('plan').then(function(p){
    if(!p||!p.on)return;
    var d=new Date(),T=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),hm=pad(d.getHours())+':'+pad(d.getMinutes());
    if(p.last===T||hm<p.time)return;
    var day=p.days&&p.days[T];if(!day)return;
    p.last=T;
    var o=function(b,tag){return self.registration.showNotification(b.t,{body:b.b,icon:'icon-192.png',badge:'icon-192.png',tag:tag,renotify:true,vibrate:p.vib||[],data:{url:'./'}})};
    var L=[];if(day.m)L.push(o(day.m,'brief'));if(day.s)L.push(o(day.s,'special'));
    return idbSet('plan',p).then(function(){return Promise.all(L)});
  });
}
self.addEventListener('periodicsync',function(e){if(e.tag==='brief')e.waitUntil(briefNow())});
