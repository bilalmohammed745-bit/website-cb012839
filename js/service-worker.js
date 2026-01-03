var CACHE_NAME = 'readify-v3';

var ASSETS = [
  'index.html',
  'explorer.html',
  'tracker.html',
  'recommender.html',
  'flow.html',
  'feedback.html',
  'manifest.json',
  'favicon.svg',
  'css/styles.css',
  'js/shared.js',
  'js/books-data.js',
  'js/home.js',
  'js/explorer.js',
  'js/tracker.js',
  'js/recommender.js',
  'js/flow.js',
  'js/feedback.js',
  'assets/icon-192.svg',
  'assets/icon-512.svg'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(ASSETS);
    })
  );

  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        if(k !== CACHE_NAME){
          return caches.delete(k);
        }
      }));
    })
  );

  self.clients.claim();
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  event.respondWith(
    caches.match(req).then(function(cached){
      if(cached) return cached;
      return fetch(req).then(function(res){
        return res;
      }).catch(function(){
        return caches.match('index.html');
      });
    })
  );
});
