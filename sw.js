// recebe o aviso do servidor e mostra no celular
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){d={body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"JaCut",{body:d.body||d.message||"Você tem uma novidade na agenda.",icon:"/icon-192.png",data:d.url||"/"}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow(e.notification.data)));
});
