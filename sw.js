const CACHE = 'poultry-app-v2';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './fish.html', './broiler.html', './cow.html', './farms.js', './pdf-engine.js'];

self.addEventListener('install', (e) => {
  // একটি ফাইল না পেলেও বাকিগুলো ক্যাশ হবে, যাতে অফলাইন পেজ খালি না থাকে
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // ডেটা ও লগইনের সার্ভার কল ক্যাশ করা হবে না, Firestore নিজে অফলাইন ক্যাশ রাখে
  if (url.hostname.endsWith('googleapis.com') && !url.hostname.startsWith('fonts.')) return;
  if (url.hostname.includes('firestore') || url.hostname.includes('identitytoolkit') || url.hostname.includes('securetoken')) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((r) => {
          if (r) return r;
          if (req.mode === 'navigate') {
            // অফলাইনে অ্যাপ খুললে সবসময় মূল পাতা দেখাবে
            return caches.match('./index.html').then((h) => h || caches.match('./'))
              .then((p) => p || new Response('<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:30px">ইন্টারনেট নেই। অ্যাপটি একবার অনলাইনে খুলে আবার চেষ্টা করুন।</body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
          }
          return Response.error();
        })
      )
  );
});
