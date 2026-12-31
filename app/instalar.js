"use strict";
/* Instalar la app desde el navegador. Lo usa la app.
   Android y computadora: abre el aviso del propio navegador.
   iPhone: Apple no permite ese aviso, así que explica los pasos. */
(() => {
  const ua = navigator.userAgent;
  const enTienda = Boolean(window.Capacitor?.isNativePlatform?.()); // bajada de App Store o Play Store
  const instalada = enTienda || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const iphone = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const dentroDeOtra = /FBAN|FBAV|Instagram|musical_ly|TikTok|BytedanceWebview|Line\//.test(ua);
  const chromeIphone = /CriOS|FxiOS|EdgiOS/.test(ua);
  const safari = Number(ua.match(/Version\/(\d+)/)?.[1] || 0);
  const direccion = `${NEY.negocio.sitio}app`;
  let aviso = null;

  const compartir = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-3.700L16 7M7.500 10.500H5.500v10h13v-10h-2"/></svg>';
  const mas = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg>';
  const puntos = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>';
  const puntosV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>';

  function pasos() {
    if (dentroDeOtra) return [
      [puntos, `Abre el menú de esta ventana y elige <b>Abrir en ${iphone ? "Safari" : "Chrome"}</b>.`],
      [mas, "Ahí toca <b>Instalar</b> otra vez."],
    ];
    if (iphone) return [
      ...(!chromeIphone && safari >= 26 ? [[puntos, "Toca los <b>tres puntos</b> junto a la dirección."]] : []),
      [compartir, `Toca <b>Compartir</b>${chromeIphone ? ", arriba junto a la dirección" : ""}.`],
      [mas, "Baja y elige <b>Agregar a inicio</b>. Si no la ves, toca <b>Ver más</b>."],
      ['<img src="img/logo/icono-192.png" alt="">', "Toca <b>Agregar</b>. Listo, ya está entre tus apps."],
    ];
    if (android) return [
      [puntosV, "Toca los <b>tres puntos</b> del navegador."],
      [mas, "Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>."],
      ['<img src="img/logo/icono-192.png" alt="">', "Confirma. Listo, ya está entre tus apps."],
    ];
    return null;
  }

  function explicar(conBoton = false) {
    let hoja = document.getElementById("instalar");
    if (!hoja) {
      const p = conBoton ? [] : pasos();
      hoja = document.createElement("dialog");
      hoja.id = "instalar";
      hoja.className = "hojita";
      hoja.setAttribute("aria-labelledby", "instalar-titulo");
      hoja.innerHTML = `
        <h2 id="instalar-titulo" tabindex="-1">Instala la app de Ney</h2>
        ${conBoton ? "<p>Queda entre tus apps, gratis y sin registro.</p>" : p ? `<ol class="pasos">${p.map(([dibujo, texto]) => `<li>${dibujo}<p>${texto}</p></li>`).join("")}</ol>`
          : `<p>Apunta la cámara de tu celular a este código y sigue los pasos.</p><img class="qr" src="app/qr.svg" alt="Código QR de heladosney.com/app">`}
        ${dentroDeOtra ? '<button type="button" class="boton claro" data-copiar-enlace>Copiar enlace</button>' : ""}
        ${conBoton ? '<button type="button" class="boton" data-cerrar data-instalar>Instalar</button><button type="button" class="boton claro" data-cerrar>Ahora no</button>' : '<button type="button" class="boton" data-cerrar>Entendido</button>'}`;
      if (conBoton) hoja.addEventListener("close", () => hoja.remove());
      document.body.append(hoja);
      hoja.addEventListener("click", async (e) => {
        if (e.target.closest("[data-cerrar]") || NEY.tocoAfuera(hoja, e)) return hoja.close();
        const b = e.target.closest("[data-copiar-enlace]");
        if (!b) return;
        try { await navigator.clipboard.writeText(direccion); b.textContent = "Enlace copiado"; } catch { b.textContent = direccion; }
      });
    }
    hoja.showModal();
    hoja.querySelector("h2").focus({ preventScroll: true });
  }

  NEY.tocoAfuera = (hoja, e) => {
    const r = hoja.getBoundingClientRect();
    return e.target === hoja && e.detail > 0 && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right);
  };

  const alCambiar = [];
  NEY.instalacion = {
    instalada, enTienda, direccion,
    alCambiar: (f) => alCambiar.push(f),
    async pedir() {
      if (!aviso) return explicar();
      const este = aviso;
      aviso = null; // el navegador solo deja usarlo una vez
      await este.prompt();
      await este.userChoice;
    },
  };

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); aviso = e; });
  addEventListener("appinstalled", () => { NEY.instalacion.instalada = true; alCambiar.forEach((f) => f()); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-instalar]")) NEY.instalacion.pedir(); });

  // Desde el botón de la página (/app?instalar) la hoja se abre sola
  if (new URLSearchParams(location.search).has("instalar") && !instalada) {
    addEventListener("load", () => setTimeout(() => { if (!document.querySelector("dialog[open]")) explicar(Boolean(aviso)); }, 1200));
  }

  // Guarda la app en el teléfono para que abra sin internet
  if ("serviceWorker" in navigator && !enTienda && (location.protocol === "https:" || location.hostname === "localhost")) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw-app.js", { scope: "/app" }).catch(() => {}));
  }
})();
