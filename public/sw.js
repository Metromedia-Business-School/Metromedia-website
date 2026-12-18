const CACHE_NAME = "mmbs-v3";

// Install — activate immediately without pinning stale HTML shell
self.addEventListener("install", () => {
    self.skipWaiting();
});

// Activate — delete all older caches (including stale mmbs-v1)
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

// Fetch — network-first for navigation, immutable cache for hashed assets
self.addEventListener("fetch", (e) => {
    const { request } = e;
    const url = new URL(request.url);

    if (request.method !== "GET" || url.origin !== location.origin) return;
    if (url.pathname.startsWith("/api/")) return;

    if (request.mode === "navigate") {
        e.respondWith(
            fetch(request, { cache: "no-store" })
                .then((res) => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(request, clone));
                    return res;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    if (url.pathname.startsWith("/assets/")) {
        e.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((res) => {
                        const clone = res.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(request, clone));
                        return res;
                    })
            )
        );
    }
});
