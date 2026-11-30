/* 宝宝汽车卡片大全 — Service Worker
 * 策略：
 *  - 导航请求：网络优先，离线时回落到已缓存的页面外壳
 *  - 车辆图片/Logo（大文件）：缓存优先 + 后台静默更新（离线可用）
 *  - 其余小资源（css/js/图标）：网络优先，缓存兜底
 * 部署新版本时如更换了 js/css 内容，记得把 SHELL_CACHE 版本号 +1。
 */
const SHELL_CACHE = 'cc100-shell-v1';
const IMG_CACHE = 'cc100-img-v1';

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/cars.js',
  './js/carSvg.js',
  './js/carAssets.js',
  './js/sound.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('cc100-shell-') && k !== SHELL_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isImageAsset(url) {
  return (
    url.pathname.startsWith('/assets/cars/') ||
    url.pathname.startsWith('/assets/logos/') ||
    /\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 不拦截跨域请求

  // 1) 页面导航：网络优先，离线兜底到缓存首页
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('./index.html'))
        )
    );
    return;
  }

  // 2) 图片资产：缓存优先 + 后台更新（离线也能看图）
  if (isImageAsset(url)) {
    event.respondWith(
      caches.open(IMG_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const network = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  // 3) 其余小资源：网络优先，缓存兜底
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
