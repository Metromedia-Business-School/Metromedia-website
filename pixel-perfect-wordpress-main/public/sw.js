const CACHE_NAME = "mmbs-v1";
const STATIC_ASSETS = ["/", "/index.html"];

// Install — cache shell
self.addEventListener("install", (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
    );
    self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
            )
        )
    );
    self.clients.claim();
});

// Fetch — stale-while-revalidate for assets, network-first for HTML
self.addEventListener("fetch", (e) => {
    const { request } = e;
    const url = new URL(request.url);

    // Skip non-GET and cross-origin
    if (request.method !== "GET" || url.origin !== location.origin) return;

    // HTML pages — network first, fall back to cache
    if (request.mode === "navigate") {
        e.respondWith(
            fetch(request)
                .then((res) => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(request, clone));
                    return res;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // Static assets — stale-while-revalidate
    if (url.pathname.startsWith("/assets/")) {
        e.respondWith(
            caches.match(request).then((cached) => {
                const fetchPromise = fetch(request).then((res) => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(request, clone));
                    return res;
                });
                return cached || fetchPromise;
            })
        );
        return;
    }
});
