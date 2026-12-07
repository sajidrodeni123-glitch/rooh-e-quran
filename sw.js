
const CACHE_NAME = "rooh-e-quran-v1";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./offline.html",
    "./Quran.jpg",
    "./icon-192.png",
    "./icon-512.png"
];

// Cache essential app files during installation
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            for (const file of FILES_TO_CACHE) {
                try {
                    await cache.add(file);
                } catch (error) {
                    console.log("Cache file skipped:", file);
                }
            }
        })
    );

    self.skipWaiting();
});

// Remove old caches
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

// Handle offline page navigation
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request).catch(async () => {
                return await caches.match(event.request) ||
                    await caches.match("./offline.html") ||
                    new Response(
                        "You are offline. Please check your internet connection.",
                        {
                            headers: {
                                "Content-Type": "text/plain; charset=utf-8"
                            }
                        }
                    );
            })
        );
    }
});
