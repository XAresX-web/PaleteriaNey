"use strict";
/* La app (heladosney.com/app): cinco pestañas sobre el mismo menú y el mismo pedido de la página */
(() => {
  const { pedido, negocio: n, instalacion } = NEY;
  const el = (id) => document.getElementById(id);
  const VISTAS = ["inicio", "menu", "pedido", "historial", "tienda"];
  const nativo = window.Capacitor?.Plugins || {};
  const limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const seguro = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------- Memoria de la app: favoritos e historial ----------
  const CLAVE = "ney-app-1";
  const TOPE = 40; // pedidos guardados
  const guardado = { favoritos: [], pedidos: [], sinInvita: false };
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    if (Array.isArray(g.favoritos)) guardado.favoritos = g.favoritos.filter((id) => typeof id === "string");
    if (Array.isArray(g.pedidos)) guardado.pedidos = g.pedidos.filter((p) => p?.fecha && Array.isArray(p.renglones)).slice(0, TOPE);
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
  // Las hojas que se crean al momento (instalar) ya nacen dentro de body, así que también cuentan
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
  function saludar() {
    const nombre = pedido.datos.nombre.trim().split(/\s+/)[0];
    el("t-inicio").textContent = nombre ? `Hola, ${nombre}` : "¿Qué se te antoja?";
  }
  el("carrusel").innerHTML = NEY.vitrina.map((v) => [v, NEY.producto(v.id)]).filter(([, p]) => p).map(([v, p], i) => `
    <button type="button" class="cartel" data-ver="${p.id}" style="--fondo:${p.fondo};--letras:${v.letras};--sobre:${NEY.textoSobre(p.fondo)}">
      <b aria-hidden="true">${v.palabra}</b>
      <img src="img/productos/${p.id}.webp" alt="" style="rotate:${v.giro}deg"${i > 1 ? ' loading="lazy"' : ""}>
      <span><strong>${v.titulo || p.nombre}</strong>${NEY.textoPrecio(p)}</span>
    </button>`).join("");
  el("mosaico").innerHTML = NEY.menu.map((c) => {
    const p = NEY.producto(c.icono) || c.grupos.flatMap((g) => g.productos)[0];
    return p ? `<button type="button" data-categoria="${c.id}" style="--fondo:${p.fondo};--sobre:${NEY.textoSobre(p.fondo)}"><b>${c.nombre}</b><img src="img/productos/${p.id}.webp" alt=""></button>` : "";
  }).join("");
  el("sorpresa").addEventListener("click", (e) => {
    const p = NEY.productos[Math.floor(Math.random() * NEY.productos.length)];
    NEY.elegir(p.id, e.currentTarget);
  });
  const pintarInvita = () => { el("invita").hidden = instalacion.instalada || guardado.sinInvita; };
  instalacion.alCambiar(() => { pintarInvita(); avisar("App instalada. Búscala en tu pantalla de inicio."); });
  el("cerrar-invita").addEventListener("click", () => { guardado.sinInvita = true; guardar(); pintarInvita(); });

  function pintarFavoritos() {
    const favs = guardado.favoritos.map(NEY.producto).filter(Boolean);
    el("favoritos").innerHTML = favs.length ? `<h2>Tus favoritos</h2><div class="tira">${favs.map((p) => `
      <button type="button" data-ver="${p.id}" style="--fondo:${p.fondo}"><span><img src="img/miniaturas/${p.id}.webp" alt=""></span>${p.nombre}</button>`).join("")}</div>` : "";
    for (const b of document.querySelectorAll("[data-favorito]")) {
      const si = guardado.favoritos.includes(b.dataset.favorito);
      b.setAttribute("aria-pressed", si);
    }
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
  const fila = (p) => `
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
      <div class="grupo"><h2>${g.nombre}</h2><ul>${g.productos.map(fila).join("")}</ul></div>` : "").join("")}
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

  // ---------- Agregar, con el producto volando a la pestaña ----------
  NEY.volar = (boton) => {
    try { navigator.vibrate?.(12); } catch { /* sin vibración */ }
    const img = boton?.closest(".fila, .cartel, .tira button, .sorpresa")?.querySelector("img");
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

  // ---------- Pedido ----------
  const renglon = (r) => `
    <li data-renglon="${r.clave}">
      <img src="img/miniaturas/${r.id}.webp" alt="">
      <span class="lista-nombre">${r.titulo}<small>${[r.producto.tipo, r.detalle].filter(Boolean).join(", ")}</small><small class="importe">$${r.importe}</small></span>
      <div class="cantidad">
        <button type="button" data-paso="-1" aria-label="Quitar uno: ${NEY.nombreCompleto(r.producto)}">−</button>
        <output>${r.n}</output>
        <button type="button" data-paso="1" aria-label="Agregar uno: ${NEY.nombreCompleto(r.producto)}"${r.n >= pedido.MAXIMO ? " disabled" : ""}>+</button>
      </div>
    </li>`;
  function pintarPedido() {
    const piezas = pedido.piezas();
    const domicilio = pedido.datos.entrega === "domicilio";
    const foco = document.activeElement?.closest?.("[data-paso]");
    const donde = foco && { clave: foco.closest("[data-renglon]").dataset.renglon, paso: foco.dataset.paso };
    el("renglones").innerHTML = pedido.renglones().map(renglon).join("");
    if (donde) {
      const f = [...el("renglones").children].find((x) => x.dataset.renglon === donde.clave);
      (f?.querySelector(`[data-paso="${donde.paso}"]`) || el("t-pedido")).focus({ preventScroll: true });
    }
    el("pedido-vacio").hidden = piezas > 0;
    el("pedido-lleno").hidden = !piezas;
    el("vaciar").hidden = !piezas;
    el("cuenta").hidden = !piezas;
    el("cuenta").textContent = piezas;
    el("a-domicilio").hidden = !domicilio;
    el("mas-envio").hidden = !domicilio;
    el("total").textContent = `$${pedido.total()}`;
    el("enviar").href = NEY.enlaceWhatsApp(pedido.mensaje());
    for (const s of document.querySelectorAll("[data-llevas]")) {
      const c = pedido.cantidad(s.dataset.llevas);
      s.textContent = c || "+";
      s.parentElement.classList.toggle("lleva", c > 0);
    }
    saludar();
  }
  for (const campo of ["nombre", "nota", "direccion"]) {
    el(campo).value = pedido.datos[campo];
    el(campo).addEventListener("input", (e) => pedido.escribir(campo, e.target.value));
  }
  for (const r of document.querySelectorAll('[name="entrega"]')) {
    r.checked = r.value === pedido.datos.entrega;
    r.addEventListener("change", () => pedido.escribir("entrega", r.value));
  }
  el("ubicarme").addEventListener("click", (e) => {
    const b = e.currentTarget;
    const decir = (t) => { b.disabled = false; el("ubicacion-aviso").textContent = t; };
    if (!nativo.Geolocation && !navigator.geolocation) return decir("Tu teléfono no comparte la ubicación aquí. Mándala por WhatsApp.");
    b.disabled = true;
    el("ubicacion-aviso").textContent = "Buscando tu ubicación...";
    const listo = ({ coords }) => {
      const enlace = `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
      const texto = pedido.datos.direccion.replace(/\s*https:\/\/maps\.google\.com\/\S+/g, "").trim();
      el("direccion").value = `${texto}${texto ? "\n" : ""}${enlace}`;
      pedido.escribir("direccion", el("direccion").value);
      decir("Ubicación agregada. Escribe también calle y número. La tarifa de envío te la confirmamos por WhatsApp.");
    };
    const fallo = (error) => decir(error?.code === 1 || /0003$/.test(error?.code)
      ? "No diste permiso de ubicación. Escribe tu dirección o mándala por WhatsApp."
      : "No pudimos ubicarte. Escribe tu dirección o mándala por WhatsApp.");
    const como = { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 };
    if (nativo.Geolocation) nativo.Geolocation.getCurrentPosition(como).then(listo, fallo);
    else navigator.geolocation.getCurrentPosition(listo, fallo, como);
  });
  let seguroVaciar = 0;
  el("vaciar").addEventListener("click", (e) => {
    const b = e.currentTarget;
    clearTimeout(seguroVaciar);
    if (b.dataset.seguro) { delete b.dataset.seguro; b.textContent = "Vaciar"; return pedido.vaciar(); }
    b.dataset.seguro = "1";
    b.textContent = "¿Vaciar todo?";
    seguroVaciar = setTimeout(() => { delete b.dataset.seguro; b.textContent = "Vaciar"; }, 3500);
  });
  el("copiar").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(pedido.mensaje()); avisar("Pedido copiado"); } catch { avisar("No se pudo copiar. Usa Enviar por WhatsApp."); }
  });

  // Al tocar enviar se abre WhatsApp; al regresar se pregunta si salió
  let porConfirmar = false;
  el("enviar").addEventListener("click", () => { porConfirmar = true; setTimeout(preguntar, 1800); });
  function preguntar() {
    if (!porConfirmar || document.hidden || abierta() || !pedido.piezas()) return;
    porConfirmar = false;
    el("confirmar").showModal();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(preguntar, 300); });
  el("si-enviado").addEventListener("click", () => {
    guardado.pedidos = [{
      fecha: Date.now(),
      total: pedido.total(),
      entrega: pedido.datos.entrega,
      renglones: pedido.renglones().map(({ id, tam, bolas, mas, sin, n: cuantos, titulo, detalle }) => ({ id, tam, bolas, mas, sin, n: cuantos, titulo, detalle })),
    }, ...guardado.pedidos].slice(0, TOPE);
    guardar();
    cerrarY(el("confirmar"), () => {
      pedido.escribir("nota", "");
      el("nota").value = "";
      pedido.vaciar();
      pintarHistorial();
      ir("historial");
      avisar("Guardado en tu historial");
    });
  });

  // ---------- Historial ----------
  const fechaDe = (f) => new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(f);
  const resumenDe = (p) => p.renglones.map((r) => `${Number(r.n)} x ${r.titulo}`).join(", ");
  function pintarHistorial() {
    const ps = guardado.pedidos;
    el("lista-historial").innerHTML = ps.length ? ps.map((p, i) => `
      <article class="pasado">
        <header><b>${fechaDe(p.fecha)}</b><strong>$${Number(p.total)}</strong></header>
        <p>${p.entrega === "domicilio" ? "A domicilio" : "Paso a recoger"}</p>
        <ul>${p.renglones.map((r) => `<li><img src="img/miniaturas/${seguro(String(r.id))}.webp" alt=""><span>${Number(r.n)} x ${seguro(String(r.titulo))}${r.detalle ? `<small>${seguro(String(r.detalle))}</small>` : ""}</span></li>`).join("")}</ul>
        <div><button type="button" class="boton" data-otra="${i}">Pedir otra vez</button><button type="button" class="enlace" data-borrar="${i}">Borrar</button></div>
      </article>`).join("") : `<div class="vacio"><img src="img/miniaturas/l-oreo.webp" alt=""><p>Aquí se guardan los pedidos que envíes, para repetirlos con un toque.</p><button type="button" class="boton" data-ir="menu">Ver el menú</button></div>`;
    const u = ps[0];
    el("repetir").innerHTML = u ? `<button type="button" class="repetir" data-otra="0"><span class="pila">${u.renglones.slice(0, 3).map((r) => `<img src="img/miniaturas/${seguro(String(r.id))}.webp" alt="">`).join("")}</span><span><b>Pide lo de la última vez</b><small>${seguro(resumenDe(u))}</small></span></button>` : "";
  }
  function otraVez(i) {
    const p = guardado.pedidos[i];
    if (!p) return;
    const antes = pedido.piezas();
    const esperadas = p.renglones.reduce((s, r) => s + Number(r.n), 0);
    p.renglones.forEach((r) => pedido.agregar(r));
    const faltan = pedido.piezas() - antes < esperadas;
    ir("pedido");
    avisar(faltan ? "Algo de ese pedido ya no está en el menú. Revisa tu pedido." : "Listo. Los precios son los de hoy.");
  }

  // ---------- Tienda ----------
  const direccion = `${n.calle}, ${n.cp} ${n.localidad}, ${n.estado}`;
  const mapa = n.mapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
  const fuera = 'target="_blank" rel="noopener"';
  el("datos-tienda").innerHTML = `
    <div class="letrero"><b id="tienda-estado"></b><p id="tienda-detalle"></p>
      ${nativo.LocalNotifications ? '<button type="button" class="boton claro" id="recordar">Avísame cuando abran</button>' : ""}</div>
    <dl class="horas">${NEY.horario.map((t) => `<dt>${t.texto}</dt><dd>${NEY.horas.hora(t.abre)} a ${NEY.horas.hora(t.cierra)}</dd>`).join("")}</dl>
    <p class="donde">${direccion}</p>
    <div class="acciones">
      <a class="boton" href="${mapa}" ${fuera}>Cómo llegar</a>
      <a class="boton claro" href="tel:+${n.whatsapp}">Llamar</a>
      <a class="boton claro" href="${NEY.enlaceWhatsApp(`Hola, ${n.nombre}.`)}" ${fuera}>WhatsApp</a>
    </div>
    <ul class="opcionesapp">
      ${instalacion.instalada ? "" : '<li><button type="button" data-instalar>Instalar la app en este teléfono</button></li>'}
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
  let seguroBorrar = false;
  el("borrar-datos").addEventListener("click", (e) => {
    if (!seguroBorrar) { seguroBorrar = true; e.currentTarget.textContent = "Toca otra vez para borrar todo"; return; }
    for (const c of ["nombre", "nota", "direccion"]) { pedido.datos[c] = ""; el(c).value = ""; }
    pedido.vaciar();
    Object.assign(guardado, { favoritos: [], pedidos: [] });
    guardar();
    pintarFavoritos();
    pintarHistorial();
    seguroBorrar = false;
    e.currentTarget.textContent = "Borrar mis datos de este teléfono";
    avisar("Datos borrados");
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
    el("tienda-estado").textContent = e ? (e.abierto ? "Abierto" : "Cerrado") : "Horario";
    el("tienda-detalle").textContent = e?.titulo || "";
    if (el("recordar")) el("recordar").hidden = !e || e.abierto;
  }

  // ---------- Un solo oyente para los botones ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ir], [data-categoria], [data-ver], [data-sumar], [data-favorito], [data-paso], [data-otra], [data-borrar]");
    if (!b) return;
    const d = b.dataset;
    if (d.ir) return ir(d.ir);
    if (d.categoria) return categoria(d.categoria);
    if (d.ver) return NEY.elegir(d.ver, b);
    if (d.favorito) return favorito(d.favorito);
    if (d.otra) return otraVez(Number(d.otra));
    if (d.paso) return pedido.cambiar(b.closest("[data-renglon]").dataset.renglon, Number(d.paso));
    if (d.borrar) { guardado.pedidos.splice(Number(d.borrar), 1); guardar(); return pintarHistorial(); }
    const p = NEY.producto(d.sumar);
    if (NEY.conOpciones(p)) return NEY.elegir(p.id, b);
    NEY.volar(b);
    pedido.agregar({ id: p.id });
  });

  pedido.alCambiar(pintarPedido);
  pintarPedido();
  pintarFavoritos();
  pintarHistorial();
  pintarInvita();
  pintarEstado();
  setInterval(pintarEstado, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarEstado(); });

  // Arranque: siempre hay un "inicio" debajo, para que "atrás" lleve ahí antes de salir
  history.scrollRestoration = "manual";
  const pedida = new URLSearchParams(location.search).get("ir");
  history.replaceState({ v: "inicio" }, "", location.pathname + location.hash);
  mostrar("inicio");
  if (VISTAS.includes(pedida) && pedida !== "inicio") ir(pedida);
})();
