"use strict";
/* La app (heladosney.com/app): pestañas, inicio, menú y tienda.
   Dirección, pago, envío e historial están en app/compra.js. */
(() => {
  const { pedido, negocio: n, instalacion } = NEY;
  const el = (id) => document.getElementById(id);
  const VISTAS = ["inicio", "menu", "pedido", "historial", "tienda"];
  const nativo = window.Capacitor?.Plugins || {};
  const limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const seguro = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------- Memoria de la app. Todo se queda en el teléfono ----------
  const CLAVE = "ney-app-1";
  const guardado = { favoritos: [], pedidos: [], direcciones: [], direccion: "", hora: "", pago: "", cambio: "", folio: "", sinInvita: false };
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    const lista = (x, f) => (Array.isArray(x) ? x.filter(f) : []);
    guardado.favoritos = lista(g.favoritos, (id) => typeof id === "string");
    guardado.pedidos = lista(g.pedidos, (p) => p?.fecha && Array.isArray(p.renglones)).slice(0, 40);
    guardado.direcciones = lista(g.direcciones, (d) => d?.id && d.calle).slice(0, 8);
    for (const c of ["direccion", "pago", "cambio", "folio"]) if (typeof g[c] === "string") guardado[c] = g[c];
    guardado.sinInvita = g.sinInvita === true;
  } catch { /* sin memoria disponible: la app funciona igual */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch { /* memoria llena */ } };
  // Pide al teléfono que no borre estos datos para liberar espacio
  if (instalacion.instalada) navigator.storage?.persist?.().catch(() => {});

  let reloj = 0;
  function avisar(texto) {
    const g = el("globo");
    g.textContent = texto;
    g.classList.add("ver");
    clearTimeout(reloj);
    reloj = setTimeout(() => g.classList.remove("ver"), 2400);
  }

  // ---------- Pestañas, con el botón "atrás" del teléfono ----------
  let actual = "";
  const alturas = {};
  function mostrar(v) {
    if (v === actual) return;
    if (actual) alturas[actual] = scrollY;
    actual = v;
    document.body.dataset.vista = v;
    for (const x of VISTAS) el(`v-${x}`).hidden = x !== v;
    for (const b of el("tabs").children) {
      if (b.dataset.ir === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    }
    scrollTo({ top: v === "menu" ? alturas[v] || 0 : 0, behavior: "instant" });
  }
  function ir(v) {
    if (v === actual) return scrollTo({ top: 0, behavior: "smooth" });
    const alFondo = history.state?.v && history.state.v !== "inicio";
    history[alFondo ? "replaceState" : "pushState"]({ v }, "");
    mostrar(v);
    el(`t-${v}`).focus({ preventScroll: true });
  }
  // Cada hoja abierta cuenta como un paso: "atrás" la cierra en vez de salir
  const abierta = () => document.querySelector("dialog[open]");
  let despues = null; // qué hacer cuando la hoja termine de cerrarse
  new MutationObserver((cambios) => {
    for (const { target } of cambios) {
      if (target.nodeName !== "DIALOG") continue;
      if (target.open && !history.state?.hoja) history.pushState({ v: actual, hoja: true }, "");
      if (!target.open && !abierta() && history.state?.hoja) history.back();
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  addEventListener("popstate", (e) => {
    const h = abierta();
    if (h && !e.state?.hoja) h.close();
    mostrar(VISTAS.includes(e.state?.v) ? e.state.v : "inicio");
    const f = despues;
    despues = null;
    f?.();
  });
  function cerrarY(hoja, f) {
    if (history.state?.hoja) despues = f;
    hoja.close();
    if (!despues) f();
  }
  for (const h of document.querySelectorAll("dialog")) {
    h.addEventListener("click", (e) => { if (e.target.closest("[data-cerrar]") || NEY.tocoAfuera(h, e)) h.close(); });
  }
  nativo.App?.addListener("backButton", () => {
    if (abierta() || actual !== "inicio") history.back(); else nativo.App.exitApp();
  });

  // ---------- Inicio ----------
  el("mosaico").innerHTML = NEY.menu.map((c) => {
    const p = NEY.producto(c.icono) || c.grupos.flatMap((g) => g.productos)[0];
    return p ? `<button type="button" data-categoria="${c.id}"><span style="--fondo:${p.fondo}"><img src="img/miniaturas/${p.id}.webp" alt=""></span>${c.nombre}</button>` : "";
  }).join("");
  el("carrusel").innerHTML = NEY.vitrina.map((v) => [v, NEY.producto(v.id)]).filter(([, p]) => p).map(([v, p], i) => `
    <button type="button" class="cartel" data-ver="${p.id}" style="--fondo:${p.fondo};--letras:${v.letras};--sobre:${NEY.textoSobre(p.fondo)}">
      <b aria-hidden="true">${v.palabra}</b>
      <img src="img/productos/${p.id}.webp" alt="" style="rotate:${v.giro}deg"${i > 1 ? ' loading="lazy"' : ""}>
      <span><strong>${v.titulo || p.nombre}</strong>${NEY.textoPrecio(p)}</span>
    </button>`).join("");

  /* Tarjeta chica para las filas que se deslizan */
  const ficha = (p) => `
    <li class="ficha">
      <button type="button" data-ver="${p.id}"><span style="--fondo:${p.fondo}"><img src="img/miniaturas/${p.id}.webp" alt="" loading="lazy"></span><b>${p.nombre}</b><small>${NEY.textoPrecio(p)}</small></button>
      <button type="button" class="sumar" data-sumar="${p.id}" aria-label="Agregar ${NEY.nombreCompleto(p)}"><span data-llevas="${p.id}">+</span></button>
    </li>`;
  const fila = (titulo, ps, categoria = "") => ps.length ? `
    <section><header class="fila-titulo"><h2>${titulo}</h2>${categoria ? `<button type="button" class="enlace" data-categoria="${categoria}" aria-label="Ver todo: ${titulo}">Ver todo</button>` : ""}</header>
    <ul class="fila-productos">${ps.map(ficha).join("")}</ul></section>` : "";
  el("filas").innerHTML = NEY.menu.map((c) => fila(c.nombre, c.grupos.flatMap((g) => g.productos).slice(0, 8), c.id)).join("");

  el("sorpresa").addEventListener("click", (e) => {
    const p = NEY.productos[Math.floor(Math.random() * NEY.productos.length)];
    NEY.elegir(p.id, e.currentTarget);
  });
  el("ir-a-buscar").addEventListener("click", () => { ir("menu"); scrollTo({ top: 0, behavior: "instant" }); el("buscar").focus(); });
  const pintarInvita = () => { el("invita").hidden = instalacion.instalada || guardado.sinInvita; };
  instalacion.alCambiar(() => { pintarInvita(); avisar("App instalada. Búscala en tu pantalla de inicio."); });
  el("cerrar-invita").addEventListener("click", () => { guardado.sinInvita = true; guardar(); pintarInvita(); });

  function pintarFavoritos() {
    el("favoritos").innerHTML = fila("Tus favoritos", guardado.favoritos.map(NEY.producto).filter(Boolean));
    for (const b of document.querySelectorAll("[data-favorito]")) b.setAttribute("aria-pressed", guardado.favoritos.includes(b.dataset.favorito));
    pintarLlevas();
  }
  function favorito(id) {
    const si = guardado.favoritos.includes(id);
    guardado.favoritos = si ? guardado.favoritos.filter((x) => x !== id) : [id, ...guardado.favoritos];
    guardar();
    pintarFavoritos();
    avisar(si ? "Quitado de tus favoritos" : "Guardado en tus favoritos");
  }

  // ---------- Menú ----------
  const corazon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.300a4.200 4.200 0 0 1 8 1.900C20 15 12 20 12 20z"/></svg>';
  const renglonMenu = (p) => `
    <li class="fila" data-fila="${p.id}" data-busca="${limpio(`${NEY.nombreCompleto(p)} ${p.grupo} ${p.info}`)}">
      <button type="button" class="abrir" data-ver="${p.id}">
        <span class="foto" style="--fondo:${p.fondo}"><img src="img/miniaturas/${p.id}.webp" alt="" loading="lazy"></span>
        <span class="texto"><b>${p.nombre}</b><small>${p.info}</small><em>${NEY.textoPrecio(p)}</em></span>
      </button>
      <button type="button" class="corazon" data-favorito="${p.id}" aria-pressed="false" aria-label="Favorito: ${NEY.nombreCompleto(p)}">${corazon}</button>
      <button type="button" class="sumar" data-sumar="${p.id}" aria-label="Agregar ${NEY.nombreCompleto(p)}"><span data-llevas="${p.id}">+</span></button>
    </li>`;
  el("lista-menu").innerHTML = NEY.menu.map((c) => `
    <section class="categoria" id="c-${c.id}">${c.grupos.map((g) => g.productos.length ? `
      <div class="grupo"><h2>${g.nombre}</h2><ul>${g.productos.map(renglonMenu).join("")}</ul></div>` : "").join("")}
    </section>`).join("");
  el("chips").innerHTML = NEY.menu.map((c) => `<button type="button" data-categoria="${c.id}">${c.nombre}</button>`).join("");

  function buscar() {
    const palabras = limpio(el("buscar").value).split(/\s+/).filter(Boolean);
    let hay = 0;
    for (const f of document.querySelectorAll("[data-fila]")) {
      f.hidden = !palabras.every((w) => f.dataset.busca.includes(w));
      hay += !f.hidden;
    }
    for (const g of document.querySelectorAll(".grupo")) g.hidden = !g.querySelector("[data-fila]:not([hidden])");
    el("sin-resultados").hidden = hay > 0;
    el("chips").hidden = palabras.length > 0;
  }
  el("buscar").addEventListener("input", () => { buscar(); scrollTo({ top: 0, behavior: "instant" }); });
  function categoria(id) {
    if (el("buscar").value) { el("buscar").value = ""; buscar(); }
    if (actual !== "menu") ir("menu");
    el(`c-${id}`).scrollIntoView({ behavior: "instant" });
  }
  // La ficha de la categoría que se está viendo queda marcada
  const chips = new Map([...el("chips").children].map((b) => [`c-${b.dataset.categoria}`, b]));
  const vigia = new IntersectionObserver((xs) => {
    for (const x of xs) {
      if (!x.isIntersecting) continue;
      for (const [id, b] of chips) {
        if (id !== x.target.id) { b.removeAttribute("aria-current"); continue; }
        b.setAttribute("aria-current", "true");
        el("chips").scrollTo({ left: b.offsetLeft - 20, behavior: "smooth" });
      }
    }
  }, { rootMargin: "-32% 0px -66% 0px" });
  for (const s of document.querySelectorAll(".categoria")) vigia.observe(s);

  // ---------- Agregar, con el producto volando al pedido ----------
  NEY.volar = (boton) => {
    try { navigator.vibrate?.(12); } catch { /* sin vibración */ }
    const img = boton?.closest(".fila, .ficha, .cartel, .sorpresa")?.querySelector("img");
    const t = el("tab-pedido");
    t.classList.remove("salta");
    void t.offsetWidth;
    t.classList.add("salta");
    if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = img.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const copia = new Image();
    copia.src = img.src;
    copia.alt = "";
    copia.className = "volando";
    const alto = Math.min(a.height, 160);
    copia.style.cssText = `height:${alto}px;left:${a.left + a.width / 2 - alto * 0.25}px;top:${a.top}px`;
    document.body.append(copia);
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top - a.top - alto / 3;
    copia.animate([
      { transform: "none", opacity: 1 },
      { transform: `translate(${x * 0.4}px, ${Math.min(y * 0.2, 0) - 50}px) rotate(-20deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${x}px, ${y}px) scale(0.25)`, opacity: 0.3 },
    ], { duration: 480, easing: "ease-in-out" }).finished.finally(() => copia.remove());
  };
  function pintarLlevas() {
    for (const s of document.querySelectorAll("[data-llevas]")) {
      const c = pedido.cantidad(s.dataset.llevas);
      s.textContent = c || "+";
      s.parentElement.classList.toggle("lleva", c > 0);
    }
    const piezas = pedido.piezas();
    el("barra").hidden = !piezas;
    el("barra-n").textContent = piezas;
    el("barra-total").textContent = `$${pedido.total()}`;
    el("cuenta").hidden = !piezas;
    el("cuenta").textContent = piezas;
    document.body.classList.toggle("con-pedido", piezas > 0);
  }

  // ---------- Tienda ----------
  const direccion = `${n.calle}, ${n.cp} ${n.localidad}, ${n.estado}`;
  const mapa = n.mapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
  const fuera = 'target="_blank" rel="noopener"';
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: n.zonaHoraria }).format(Date.now());
  const especiales = (NEY.especiales || []).filter((e) => e.fecha >= hoy).slice(0, 3);
  const diaLargo = (f) => new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${f}T12:00:00Z`));
  const turno = (t) => `<dd>${t.abre && t.cierra ? `${NEY.horas.hora(t.abre)} a ${NEY.horas.hora(t.cierra)}` : "Cerrado"}</dd>`;
  el("datos-tienda").innerHTML = `
    <div class="letrero"><div><b id="tienda-estado"></b><p id="tienda-detalle"></p></div><img src="img/reparto/local.webp" alt="">
      ${nativo.LocalNotifications ? '<button type="button" class="boton" id="recordar">Avísame cuando abran</button>' : ""}</div>
    <dl class="horas">${NEY.horario.map((t) => `<dt>${t.texto}</dt>${turno(t)}`).join("")}${especiales.map((e) => `<dt class="especial">${diaLargo(e.fecha)}</dt>${turno(e)}`).join("")}</dl>
    <p class="donde">${direccion}</p>
    <div class="acciones">
      <a class="boton" href="${mapa}" ${fuera}>Cómo llegar</a>
      <a class="boton claro" href="tel:+${n.whatsapp}">Llamar</a>
      <a class="boton claro" href="${NEY.enlaceWhatsApp(`Hola, ${n.nombre}.`)}" ${fuera}>WhatsApp</a>
    </div>
    <ul class="opcionesapp">
      ${instalacion.instalada ? "" : '<li><button type="button" data-instalar>Instalar la app en este teléfono</button></li>'}
      <li><button type="button" data-entrega>Mis direcciones</button></li>
      <li><button type="button" id="compartir">Compartir la app</button></li>
      ${n.resenas ? `<li><a href="${n.resenas}" ${fuera}>Dejar una reseña en Google</a></li>` : ""}
      <li><a href="${NEY.enlaceWhatsApp(`Hola, ${n.nombre}. Quiero preguntar por paletas para un evento.`)}" ${fuera}>Paletas para eventos</a></li>
      ${n.apps.filter((a) => a.enlace).map((a) => `<li><a href="${a.enlace}" ${fuera}>Pedir en ${a.nombre}</a></li>`).join("")}
      <li><a href="/privacidad">Aviso de privacidad</a></li>
      <li><button type="button" id="borrar-datos">Borrar mis datos de este teléfono</button></li>
    </ul>
    <p class="ayuda">Imágenes ilustrativas. Precios en pesos.</p>`;
  el("compartir").addEventListener("click", async () => {
    const datos = { title: "Helados Ney", text: "Pide paletas y nieves con la app de Ney:", url: instalacion.direccion };
    try {
      if (nativo.Share) await nativo.Share.share(datos);
      else if (navigator.share) await navigator.share(datos);
      else { await navigator.clipboard.writeText(datos.url); avisar("Enlace copiado"); }
    } catch { /* la persona cerró el menú de compartir */ }
  });
  // Solo en la app de las tiendas: aviso programado a la hora de abrir
  el("recordar")?.addEventListener("click", async () => {
    const cuando = NEY.proximaApertura();
    const permiso = await nativo.LocalNotifications.requestPermissions();
    if (permiso.display !== "granted" || !cuando) return avisar("Activa las notificaciones para avisarte.");
    await nativo.LocalNotifications.schedule({ notifications: [{ id: 1, title: "Ya abrimos", body: "Tus paletas y nieves te esperan.", schedule: { at: cuando } }] });
    avisar("Listo, te avisamos al abrir.");
  });

  function pintarEstado() {
    const e = NEY.estadoAhora();
    for (const x of document.querySelectorAll("[data-estado]")) {
      x.hidden = !e;
      if (!e) continue;
      x.textContent = e.corto;
      x.classList.toggle("abierto", e.abierto);
    }
    document.querySelector("[data-estado-largo]").textContent = !e || e.abierto ? "" : `Ahora está cerrado. ${e.titulo}. Puedes enviar tu pedido y te respondemos al abrir.`.replace("m..", "m.");
    el("tienda-estado").textContent = e ? (e.abierto ? "Abierto" : "Cerrado") : "Cerrado";
    el("tienda-detalle").textContent = e?.titulo || "";
    if (el("recordar")) el("recordar").hidden = !e || e.abierto;
  }

  // ---------- Un solo oyente para los botones ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ir], [data-categoria], [data-ver], [data-sumar], [data-favorito]");
    if (!b) return;
    const d = b.dataset;
    if (d.ir) return ir(d.ir);
    if (d.categoria) return categoria(d.categoria);
    if (d.ver) return NEY.elegir(d.ver, b);
    if (d.favorito) return favorito(d.favorito);
    const p = NEY.producto(d.sumar);
    if (NEY.conOpciones(p)) return NEY.elegir(p.id, b);
    NEY.volar(b);
    pedido.agregar({ id: p.id });
  });

  pedido.alCambiar(pintarLlevas);
  pintarFavoritos();
  pintarInvita();
  pintarEstado();
  setInterval(pintarEstado, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarEstado(); });

  NEY.app = {
    el, guardado, guardar, avisar, ir, abierta, cerrarY, seguro, fila, nativo, direccionLocal: direccion, pintarFavoritos, pintarLlevas,
    /* Siempre hay un "inicio" debajo, para que "atrás" lleve ahí antes de salir */
    arrancar() {
      history.scrollRestoration = "manual";
      const pedida = new URLSearchParams(location.search).get("ir");
      history.replaceState({ v: "inicio" }, "", location.pathname + location.hash);
      mostrar("inicio");
      if (VISTAS.includes(pedida) && pedida !== "inicio") ir(pedida);
    },
  };
})();
