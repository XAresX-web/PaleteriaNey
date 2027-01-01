"use strict";
/* Guarda la app en el teléfono para que abra rápido y sin internet.
   Solo actúa en heladosney.com/app; no toca la página principal ni el menú.
   Páginas, precios y estilos: siempre busca lo más nuevo y, si no hay señal, usa lo guardado.
   Imágenes y fuentes: usa lo guardado y las renueva por detrás. */
const CAJA = "ney-app-2";
const BASE = [
  "/app", "/app/manifest.json", "/app/app.css", "/app/instalar.css", "/app/estado.js", "/app/instalar.js", "/app/app.js", "/app/compra.js", "/app/ajustes.js",
  "/css/base.css", "/css/pedido.css", "/css/opciones.css", "/js/datos.js", "/js/pedido.js", "/js/opciones.js",
  "/fonts/anton.woff2", "/fonts/manrope.woff2", "/img/logo/emblema.svg", "/img/logo/icono-192.png",
  "/img/reparto/local.webp", "/img/reparto/moto.webp", "/img/reparto/bolsa.webp",
];

/* El navegador no acepta guardar una respuesta redirigida tal cual */
const limpiar = async (r) => r.redirected
  ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
/* La misma llave para /app, /app/ y /app?ir=menu */
const llave = (url) => {
  const u = new URL(url, self.registration.scope);
  return u.origin + (u.pathname.replace(/\/(index\.html)?$/, "") || "/");
};
async function traer(caja, pedido) {
  const r = await fetch(pedido);
  if (r.ok && r.type === "basic") await caja.put(llave(pedido.url || pedido), await limpiar(r.clone()));
  return r;
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const caja = await caches.open(CAJA);
    await Promise.all(BASE.map((x) => traer(caja, new Request(new URL(x, self.registration.scope), { cache: "reload" }))));
    await self.skipWaiting();
    // Las imágenes salen de la lista de productos: si agregas uno, también se guarda
    const datos = await (await caja.match(llave("/js/datos.js"))).text();
    const ids = [...datos.matchAll(/\{ id: "([\w-]+)", nombre: "[^"]+",\s*info:/g)].map((m) => m[1]);
    await Promise.allSettled(ids.flatMap((id) => [`/img/miniaturas/${id}.webp`, `/img/productos/${id}.webp`])
      .map((x) => traer(caja, new Request(new URL(x, self.registration.scope)))));
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("ney-") && k !== CAJA) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    const guardada = await caja.match(llave(request.url));
    if (/\/(img|fonts)\//.test(url.pathname) && guardada) {
      e.waitUntil(traer(caja, request).catch(() => {}));
      return guardada;
    }
    const nueva = traer(caja, request);
    if (!guardada) {
      try { return await nueva; } catch (error) {
        if (request.mode === "navigate") return (await caja.match(llave("/app"))) || Promise.reject(error);
        throw error;
      }
    }
    nueva.catch(() => {});
    e.waitUntil(nueva.catch(() => {}));
    const lenta = new Promise((ok) => setTimeout(() => ok(guardada), 3500)); // señal mala: no esperar de más
    try { return await Promise.race([nueva, lenta]); } catch { return guardada; }
  })());
});
