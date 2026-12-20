// Farm Manager Pro - service worker (অফলাইন সাপোর্ট ও দ্রুত লোডিং)
// কোনো ফাইল বদলালে VERSION বাড়াবেন, তবে ai-config.js সবসময় নেট থেকে নতুন ভার্সন নেবে
const VERSION = 'farm-v34';
const SHELL = [
  './', './index.html', './broiler.html', './cow.html', './fish.html',
  './farms.js', './ads.js', './ai-config.js', './manifest.json', './icon-192.png', './icon-512.png'
];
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

  // ai-config.js: সবসময় আগে নেট থেকে নেয় (মাত্র ~১.৫ KB, তাই মডেল বদলালে সাথে সাথে কাজ করবে)
  if (sameOrigin && url.pathname.endsWith('/ai-config.js')) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => keepCopy(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // HTML পেজ: আগে ক্যাশ থেকে সাথে সাথে খুলে দেয় (দ্রুত লোডিং), ব্যাকগ্রাউন্ডে নতুন কপি আপডেট করে
  if (sameOrigin && (req.mode === 'navigate' || url.pathname.endsWith('.html'))) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const net = fetch(req)
          .then((res) => keepCopy(req, res))
          .catch(() => cached || caches.match('./index.html'));
        return cached || net;
      })
    );
    return;
  }

  // বাকি ফাইল (ছবি, CSS, JS, CDN): আগে ক্যাশ
  e.respondWith(
    caches.match(req, { ignoreSearch: true })
      .then((hit) => hit || fetch(req).then((res) => keepCopy(req, res)))
  );
});
