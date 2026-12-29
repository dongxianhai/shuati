
var CACHE = "shuati-v1798528705";
var PRECACHE = ["./", "./index.html", "./manifest.json", "./favicon.ico", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./quiz/yunnan2026.html", "./data/yunnan2026.json", "./quiz/xingzheng2027.html", "./data/xingzheng2027.json", "./quiz/gongji1226.html", "./data/gongji1226.json", "./quiz/jiaoyu1227.html", "./data/jiaoyu1227.json", "./img/yunnan2026/mat2.png", "./img/yunnan2026/mat3.png", "./img/yunnan2026/q109.png", "./img/yunnan2026/q57.png", "./img/yunnan2026/q61.png", "./img/yunnan2026/q62.png", "./img/yunnan2026/q63.png", "./img/yunnan2026/q64.png", "./img/yunnan2026/q65.png", "./img/yunnan2026/q66.png", "./img/yunnan2026/q67.png", "./vendor/supabase.js"];

self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(cache){
    return Promise.all(PRECACHE.map(function(u){
      return cache.add(new Request(u, {cache:"reload"})).catch(function(){});
    }));
  }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){
      if(k.indexOf("shuati-") === 0 && k !== CACHE) return caches.delete(k);
    }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url;
  try{ url = new URL(req.url); }catch(err){ return; }
  // 不缓存 Supabase 接口，保证登录和云同步实时请求
  if(url.hostname === "fqjzngbmryfpnacpznnx.supabase.co") return;
  var same = (url.origin === self.location.origin);
  if(!same && url.hostname !== "cdn.jsdelivr.net") return;

  // 页面导航：网络优先，断网回退缓存
  if(req.mode === "navigate"){
    e.respondWith(fetch(req).then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(cache){ cache.put(req, copy); });
      }
      return res;
    }).catch(function(){
      return caches.match(req, {ignoreSearch:true}).then(function(hit){
        return hit || caches.match("./index.html");
      });
    }));
    return;
  }

  // 静态资源与 SDK：缓存优先，同时首次从网络获取后写入缓存
  e.respondWith(caches.match(req).then(function(hit){
    if(hit) return hit;
    return fetch(req).then(function(res){
      if(res && (res.ok || res.type === "opaque")){
        var copy = res.clone();
        caches.open(CACHE).then(function(cache){ cache.put(req, copy); });
      }
      return res;
    });
  }));
});
