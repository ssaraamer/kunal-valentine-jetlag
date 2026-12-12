// Cache the public entry shell and its immutable scripts only. Never cache API traffic.
const cacheName = "jet-shell-v1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const shell = await fetch("/");
      if (!shell.ok) throw Error("Shell unavailable");
      const html = await shell.clone().text();
      const paths = Array.from(
        html.matchAll(
          /(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css)[^"]*)"/g,
        ),
        (m) => m[1],
      );
      await cache.addAll([...new Set(paths)]);
      await cache.put("/", shell);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const nav = req.mode === "navigate" && url.pathname === "/";
  if (!nav && !url.pathname.startsWith("/_next/static/")) return;
  event.respondWith(
    fetch(req).catch(async () =>
      (await caches.open(cacheName)).match(nav ? "/" : req),
    ),
  );
});
