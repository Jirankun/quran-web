const CACHE = "quran-pwa-v2";
const CORE = [
    "/",
    "/index.html",
    "/informasi/",
    "/informasi/index.html",
    "/surah/",
    "/surah/index.html",
    "/manifest.webmanifest",
    "/assets/global.css",
    "/assets/icon.css",
    "/assets/index.css",
    "/assets/menu.css",
    "/assets/account.css",
    "/assets/info.css",
    "/assets/surah-reader.css",
    "/assets/global.js",
    "/assets/account.js",
    "/assets/index.js",
    "/assets/menu.js",
    "/assets/surah-reader.js",
    "/assets/pwa.js",
    "/assets/logo.png",
    "/assets/brand.png",
    "/assets/fonts/ScheherazadeNew-Regular.ttf",
    "/assets/icons/app-192.png",
    "/assets/icons/app-512.png",
    "/assets/icons/maskable-512.png",
    "/assets/icons/apple-touch-icon.png",
];

const SURAH_DATA = Array.from({ length: 114 }, function (_, index) {
    return "/data/ayat/" + (index + 1) + ".json";
});

const EXTERNAL = [
    "https://cdn.zhyllanfyllah.my.id/cdn/public/css/materialZ/1.0.0.css",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/css/all-icons/1.0.0.css",
    "https://cdn.zhyllanfyllah.my.id/cdn/privite/js/banner-mini/1.0.0.js",
    "https://cdn.zhyllanfyllah.my.id/cdn/privite/js/banner-mini/data.json",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/fonts/format/woff2/Comfortaa-Regular.woff2",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/fonts/format/woff2/Comfortaa-Bold.woff2",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/search-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/settings-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/information-circle-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/chevron-back-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/chevron-forward-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/chevron-down-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/arrow-up-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/menu-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/eye-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/eye-off-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/bookmark-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/bookmark.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/bookmarks-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/checkmark-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/checkmark.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/person-circle-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/close.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/refresh-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/share-social-outline.svg",
    "https://cdn.zhyllanfyllah.my.id/cdn/public/all-icons/download-outline.svg",
];

async function createCache() {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    for (let index = 0; index < SURAH_DATA.length; index += 12) {
        await cache.addAll(SURAH_DATA.slice(index, index + 12));
    }
    await Promise.all(
        EXTERNAL.map(function (url) {
            return cache.add(url).catch(function () {
                return null;
            });
        }),
    );
}

async function cacheFirst(request) {
    const ignoreSearch = request.mode === "navigate";
    const cached = await caches.match(request, { ignoreSearch: ignoreSearch });
    if (cached) {
        return cached;
    }
    try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === "opaque")) {
            const cache = await caches.open(CACHE);
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        if (request.mode === "navigate") {
            const fallback = await caches.match("/index.html");
            if (fallback) {
                return fallback;
            }
        }
        throw error;
    }
}

self.addEventListener("install", function (event) {
    event.waitUntil(
        createCache().then(function () {
            return self.skipWaiting();
        }),
    );
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches
            .keys()
            .then(function (keys) {
                return Promise.all(
                    keys.map(function (key) {
                        if (key !== CACHE) {
                            return caches.delete(key);
                        }
                        return null;
                    }),
                );
            })
            .then(function () {
                return self.clients.claim();
            }),
    );
});

self.addEventListener("fetch", function (event) {
    if (event.request.method !== "GET") {
        return;
    }
    if (!event.request.url.startsWith("http://") && !event.request.url.startsWith("https://")) {
        return;
    }
    event.respondWith(cacheFirst(event.request));
});
