// Farm Manager Pro - service worker (অফলাইন সাপোর্ট)
// কোনো ফাইল বদলালে VERSION বাড়াবেন, তাহলে ফোনে নতুন ফাইল নেবে
const VERSION = 'farm-v11';
const SHELL = [
  './', './index.html', './layer.html', './broiler.html', './cow.html', './fish.html',
  './farms.js', './ads.js', './manifest.json', './icon-192.png', './icon-512.png'
];
// এই CDN গুলো ক্যাশ হবে; Firestore/Auth-এর অনুরোধে হাত দেওয়া হবে না
const CDN_HOSTS = [
  'cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'www.gstatic.com',
  'fonts.googleapis.com', 'fonts.gstatic.com'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function keepCopy(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copy));
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !CDN_HOSTS.includes(url.hostname)) return;

  // HTML পেজ: আগে নেট, নেট না থাকলে ক্যাশ থেকে
  if (sameOrigin && (req.mode === 'navigate' || url.pathname.endsWith('.html'))) {
    e.respondWith(
      fetch(req)
        .then((res) => keepCopy(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // বাকি ফাইল (ছবি, CSS, JS, CDN): আগে ক্যাশ
  e.respondWith(
    caches.match(req, { ignoreSearch: true })
      .then((hit) => hit || fetch(req).then((res) => keepCopy(req, res)))
  );
});
