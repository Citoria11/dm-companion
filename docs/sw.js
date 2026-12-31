"use strict";
/* DM Companion worker. Shell cache only; the version probe is never intercepted.
   Data (the pack) lives in localStorage on the device, never in this worker. */
const CACHE = "dmc-shell-v1";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon.svg"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const url of CORE) {
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) throw new Error("core " + url);
      if (url.endsWith("index.html") || url === "./") {
        const txt = await r.clone().text();
        if (!/SHELL_VERSION/.test(txt)) throw new Error("bad shell");
      }
      await c.put(url, r);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("dmc-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function fetchWithTimeout(req, ms) {
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), ms);
  return fetch(req, { signal: ctl.signal }).finally(() => clearTimeout(to));
}

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.pathname.endsWith("version.json")) return; /* probe: never intercept */
  if (url.origin !== self.location.origin) return;  /* voice clips etc. pass through */
  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const fresh = await fetchWithTimeout(e.request, 5000);
        const c = await caches.open(CACHE);
        c.put("index.html", fresh.clone());
        return fresh;
      } catch (err) {
        const hit = await caches.match("index.html");
        return hit || Response.error();
      }
    })());
    return;
  }
  /* stale-while-revalidate for the rest of the shell */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request);
    const net = fetchWithTimeout(e.request, 6000).then(r => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }).catch(() => null);
    return hit || (await net) || Response.error();
  })());
});
