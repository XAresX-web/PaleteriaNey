"use strict";
/* La app: a dónde va, cuándo, cómo se paga, envío por WhatsApp y mis pedidos */
(() => {
  const { pedido, negocio: n, ajustes } = NEY;
  const { el, guardado, guardar, avisar, ir, abierta, cerrarY, seguro, fila, nativo, direccionLocal } = NEY.app;
  const radios = (nombre) => [...document.querySelectorAll(`[name="${nombre}"]`)];
  const domicilio = () => pedido.datos.entrega === "domicilio";
  const dir = () => guardado.direcciones.find((d) => d.id === guardado.direccion);
  const textoDir = (d) => [`${d.calle}, ${d.colonia}`, d.referencias && `Referencias: ${d.referencias}`, d.mapa].filter(Boolean).join(". ");
  const zona = () => ajustes.zonas.find((z) => z.nombre === dir()?.zona);
  const envio = () => (domicilio() ? zona()?.precio : 0); // undefined: por confirmar
  const total = () => pedido.total() + (envio() || 0);

  // La dirección que alguien ya había escrito en la versión anterior no se pierde
  if (!guardado.direcciones.length && pedido.datos.direccion.trim()) {
    guardado.direcciones = [{ id: "d1", tipo: "Casa", calle: pedido.datos.direccion.trim().slice(0, 90), colonia: "Santa Anita", referencias: "", mapa: "", zona: "" }];
    guardado.direccion = "d1";
    guardar();
  }

  // ---------- Entrega ----------
  function pintarEntrega() {
    const d = dir();
    const casa = domicilio();
    const corto = casa ? (d ? `${d.tipo}: ${d.calle}` : "Agrega tu dirección") : n.nombre;
    for (const x of document.querySelectorAll("[data-destino-modo]")) x.textContent = casa ? "Entregar en" : "Recoger en";
    for (const x of document.querySelectorAll("[data-destino]")) x.textContent = corto;
    for (const x of document.querySelectorAll("[data-destino-largo]")) x.textContent = casa ? (d ? `${d.tipo}: ${d.calle}, ${d.colonia}` : "Agrega tu dirección") : direccionLocal;
    for (const r of radios("entrega")) r.checked = r.value === pedido.datos.entrega;
    el("en-local").hidden = casa;
    el("en-casa").hidden = !casa;
    el("direcciones").innerHTML = guardado.direcciones.map((x) => `
      <li><label><input type="radio" name="destino" value="${seguro(x.id)}"${x.id === guardado.direccion ? " checked" : ""}><span><b>${seguro(x.tipo)}</b><small>${seguro(x.calle)}, ${seguro(x.colonia)}${x.mapa ? ". Con ubicación" : ""}</small></span></label>
      <button type="button" class="enlace" data-quitar-direccion="${seguro(x.id)}" aria-label="Borrar dirección: ${seguro(x.calle)}">Borrar</button></li>`).join("");
  }
  function verForma(si) {
    el("forma-direccion").hidden = !si;
    el("nueva-direccion").hidden = si;
    el("entrega-lista").hidden = si && domicilio();
  }
  function abrirEntrega() {
    pintarEntrega();
    verForma(domicilio() && !guardado.direcciones.length);
    el("entrega").showModal();
    el("entrega-titulo").focus({ preventScroll: true });
  }
  for (const r of radios("entrega")) r.addEventListener("change", () => {
    pedido.escribir("entrega", r.value);
    verForma(domicilio() && !guardado.direcciones.length);
  });
  el("local-direccion").textContent = direccionLocal;
  el("direcciones").addEventListener("change", (e) => { guardado.direccion = e.target.value; guardar(); pintar(); });
  el("nueva-direccion").addEventListener("click", () => { verForma(true); el("d-calle").focus(); });
  el("d-zonas").hidden = !ajustes.zonas.length;
  el("d-zona").innerHTML = ajustes.zonas.map((z) => `<option value="${z.nombre}">${z.nombre}, $${z.precio}</option>`).join("") + '<option value="">Otra zona, por confirmar</option>';

  let punto = ""; // enlace al mapa de la dirección que se está escribiendo
  el("ubicarme").addEventListener("click", (e) => {
    const b = e.currentTarget;
    const decir = (t) => { b.disabled = false; el("ubicacion-aviso").textContent = t; };
    if (!nativo.Geolocation && !navigator.geolocation) return decir("Tu teléfono no comparte la ubicación aquí. Mándala por WhatsApp.");
    b.disabled = true;
    el("ubicacion-aviso").textContent = "Buscando tu ubicación...";
    const listo = ({ coords }) => {
      punto = `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
      decir("Ubicación agregada. Revisa que estés en el lugar de la entrega.");
    };
    const fallo = (error) => decir(error?.code === 1 || /0003$/.test(error?.code)
      ? "No diste permiso de ubicación. Con la dirección escrita basta."
      : "No pudimos ubicarte. Con la dirección escrita basta.");
    const como = { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 };
    if (nativo.Geolocation) nativo.Geolocation.getCurrentPosition(como).then(listo, fallo);
    else navigator.geolocation.getCurrentPosition(listo, fallo, como);
  });
  el("forma-direccion").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => el(id).value.trim();
    if (!v("d-calle") || !v("d-colonia")) return avisar("Escribe la calle y la colonia");
    const nueva = { id: `d${Date.now()}`, tipo: radios("tipo").find((r) => r.checked).value, calle: v("d-calle"), colonia: v("d-colonia"), referencias: v("d-referencias"), mapa: punto, zona: ajustes.zonas.length ? el("d-zona").value : "" };
    guardado.direcciones = [nueva, ...guardado.direcciones].slice(0, 8);
    guardado.direccion = nueva.id;
    guardar();
    e.target.reset();
    punto = "";
    el("ubicacion-aviso").textContent = "";
    pintar();
    el("entrega").close();
    avisar("Dirección guardada");
  });

  // ---------- Cuándo y pago ----------
  let elegida = "";
  function pintarHoras() {
    const { cuando, horas } = NEY.horasPedido();
    const abierto = NEY.estadoAhora()?.abierto;
    const valores = horas.map((h) => `${cuando}, ${h}`);
    if (!valores.includes(elegida)) elegida = "";
    const s = el("hora");
    if (s === document.activeElement) return; // no mover la lista mientras se usa
    s.innerHTML = `<option value="">${abierto ? "Lo antes posible" : "En cuanto abran"}</option>${valores.map((v) => `<option value="${v}">${v[0].toUpperCase()}${v.slice(1)}</option>`).join("")}`;
    s.value = elegida;
  }
  el("hora").addEventListener("change", (e) => { elegida = e.target.value; pintar(); });

  const pagos = ajustes.pagos.length ? ajustes.pagos : ["Efectivo"];
  const pago = () => (pagos.includes(guardado.pago) ? guardado.pago : pagos[0]);
  el("pagos").classList.toggle("tres", pagos.length > 2);
  el("pagos").hidden = pagos.length < 2;
  if (pagos.length < 2) el("t-pago").textContent = `Pago: ${pagos[0].toLowerCase()}`;
  el("pagos").insertAdjacentHTML("beforeend", pagos.map((p) => `<label><input type="radio" name="pago" value="${p}"${p === pago() ? " checked" : ""}><span>${p}</span></label>`).join(""));
  el("pagos").addEventListener("change", (e) => { guardado.pago = e.target.value; guardar(); pintar(); });
  el("cambio").value = guardado.cambio;
  el("cambio").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "");
    guardado.cambio = e.target.value;
    guardar();
    pintar();
  });
  for (const campo of ["nombre", "nota"]) {
    el(campo).value = pedido.datos[campo];
    el(campo).addEventListener("input", (e) => pedido.escribir(campo, e.target.value));
  }

  // ---------- Pantalla del pedido ----------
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
  /* Algo de las categorías que todavía no lleva */
  let grupoSugerido = "";
  function pintarSugeridos() {
    const lleva = new Set(pedido.renglones().map((r) => r.producto.categoria));
    const ps = NEY.menu.filter((c) => !lleva.has(c.id)).flatMap((c) => c.grupos.flatMap((g) => g.productos).slice(0, 2)).slice(0, 8);
    const clave = ps.map((p) => p.id).join();
    if (clave === grupoSugerido) return;
    grupoSugerido = clave;
    el("sugeridos").innerHTML = fila("¿Algo más?", ps);
    NEY.app.pintarLlevas();
  }
  function folio() {
    if (!guardado.folio) { guardado.folio = `NEY-${1000 + Math.floor(Math.random() * 9000)}`; guardar(); }
    return guardado.folio;
  }
  function mensaje() {
    const d = dir();
    const { nombre, nota } = pedido.datos;
    const e = envio();
    const conCuanto = pago() === "Efectivo" && Number(guardado.cambio) >= total() ? `, pago con $${guardado.cambio}` : "";
    return [
      `Hola, ${n.nombre}. Pedido ${folio()}:`,
      ...pedido.renglones().map((r) => `${r.n} x ${r.producto.tipo ? `${r.producto.tipo}: ` : ""}${r.titulo}${r.detalle ? ` (${r.detalle})` : ""} - $${r.importe}`),
      domicilio() && (e === undefined ? "Envío: por confirmar" : `Envío (${zona().nombre}): $${e}`),
      `Total: $${total()}${e === undefined ? " + envío" : ""}`,
      `${domicilio() ? "A domicilio" : "Paso a recoger"}: ${elegida || (NEY.estadoAhora()?.abierto ? "lo antes posible" : "en cuanto abran")}`,
      domicilio() && d && `Dirección (${d.tipo.toLowerCase()}): ${textoDir(d)}`,
      `Pago: ${pago().toLowerCase()}${conCuanto}`,
      nombre.trim() && `A nombre de: ${nombre.trim()}`,
      nota.trim() && `Nota: ${nota.trim()}`,
    ].filter(Boolean).join("\n");
  }

  function pintar() {
    const piezas = pedido.piezas();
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
    pintarEntrega();
    pintarHoras();
    if (!piezas) return;
    pintarSugeridos();
    const e = envio();
    const falta = domicilio() ? ajustes.minimoDomicilio - pedido.total() : 0;
    el("con-cambio").hidden = pago() !== "Efectivo";
    el("cuentas").innerHTML = `<dt>Productos</dt><dd>$${pedido.total()}</dd>
      ${domicilio() ? `<dt>Envío</dt><dd>${e === undefined ? "Por confirmar" : `$${e}`}</dd>` : ""}
      <dt class="grande">Total</dt><dd class="grande">$${total()}</dd>${domicilio() && e === undefined ? "<dd class=\"explica\">El envío te lo confirmamos por WhatsApp, según tu ubicación.</dd>" : ""}`;
    el("enviar").innerHTML = falta > 0 ? `Te faltan $${falta} para el mínimo` : `Enviar por WhatsApp <b>$${total()}</b>`;
    el("enviar").classList.toggle("falta", falta > 0);
    el("enviar").href = NEY.enlaceWhatsApp(mensaje());
  }

  let relojVaciar = 0;
  el("vaciar").addEventListener("click", (e) => {
    const b = e.currentTarget;
    clearTimeout(relojVaciar);
    if (b.dataset.seguro) { delete b.dataset.seguro; b.textContent = "Vaciar"; return pedido.vaciar(); }
    b.dataset.seguro = "1";
    b.textContent = "¿Vaciar todo?";
    relojVaciar = setTimeout(() => { delete b.dataset.seguro; b.textContent = "Vaciar"; }, 3500);
  });
  el("copiar").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(mensaje()); avisar("Pedido copiado"); } catch { avisar("No se pudo copiar. Usa Enviar por WhatsApp."); }
  });

  // ---------- Enviar. Al regresar de WhatsApp se pregunta si salió ----------
  let porConfirmar = false;
  el("enviar").addEventListener("click", (e) => {
    const para = (texto, hacer) => { e.preventDefault(); avisar(texto); hacer?.(); };
    if (e.currentTarget.classList.contains("falta")) return para("Agrega algo más para llegar al mínimo", () => ir("menu"));
    if (domicilio() && !dir()) return para("Falta tu dirección", abrirEntrega);
    if (!pedido.datos.nombre.trim()) return para("Escribe tu nombre para el pedido", () => el("nombre").focus());
    e.currentTarget.href = NEY.enlaceWhatsApp(mensaje());
    porConfirmar = true;
    setTimeout(preguntar, 1800);
  });
  function preguntar() {
    if (!porConfirmar || document.hidden || abierta() || !pedido.piezas()) return;
    porConfirmar = false;
    el("confirmar").showModal();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { pintarHoras(); setTimeout(preguntar, 300); } });
  el("si-enviado").addEventListener("click", () => {
    guardado.pedidos = [{
      fecha: Date.now(),
      folio: folio(),
      paso: 1,
      total: total(),
      porConfirmar: envio() === undefined,
      entrega: pedido.datos.entrega,
      renglones: pedido.renglones().map(({ id, tam, bolas, mas, sin, n: cuantos, titulo, detalle }) => ({ id, tam, bolas, mas, sin, n: cuantos, titulo, detalle })),
    }, ...guardado.pedidos].slice(0, 40);
    guardado.folio = "";
    guardado.cambio = "";
    guardar();
    cerrarY(el("confirmar"), () => {
      elegida = "";
      for (const c of ["nota", "cambio"]) el(c).value = "";
      pedido.datos.nota = "";
      pedido.vaciar();
      pintarPedidos();
      ir("historial");
    });
  });

  // ---------- Mis pedidos ----------
  const fechaDe = (f) => new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(f);
  const mini = (r) => `<img src="img/miniaturas/${seguro(r.id)}.webp" alt="">`;
  const enCurso = (p) => p.paso < 3 && Date.now() - p.fecha < 12 * 36e5;
  /* El avance lo marca el cliente: la app no recibe avisos del local */
  function avance(p, i) {
    const casa = p.entrega === "domicilio";
    const pasos = ["Enviado", "Confirmado", casa ? "Entregado" : "Recogido"];
    return `
      <div class="avance" data-avance="${Number(p.paso)}">
        <p class="avance-titulo"><b>${p.paso === 1 ? "Espera la confirmación" : casa ? "Tu pedido está en preparación" : "Lo estamos preparando"}</b><small>${seguro(p.folio || "")}</small></p>
        <p>${p.paso === 1 ? "Te respondemos por WhatsApp con el tiempo y el total." : casa ? "Te avisamos por WhatsApp cuando salga." : "Te esperamos en el local."}</p>
        <div class="via" aria-hidden="true"><img src="img/reparto/${casa ? "moto" : "bolsa"}.webp" alt=""></div>
        <ol>${pasos.map((t, k) => `<li${k < p.paso ? ' class="hecho"' : ""}>${t}</li>`).join("")}</ol>
        <div class="avance-botones"><button type="button" class="boton" data-avanzar="${i}">${p.paso === 1 ? "Ya me confirmaron" : "Ya lo tengo"}</button>
        <a class="boton claro" href="${NEY.enlaceWhatsApp(`Hola, pregunto por mi pedido ${p.folio || ""}.`)}" target="_blank" rel="noopener">Preguntar</a></div>
      </div>`;
  }
  function pintarPedidos() {
    const ps = guardado.pedidos;
    const activo = ps.findIndex(enCurso);
    el("activo").innerHTML = activo >= 0 ? avance(ps[activo], activo) : "";
    el("lista-historial").innerHTML = ps.length ? ps.map((p, i) => `
      ${enCurso(p) ? avance(p, i) : ""}
      <article class="pasado">
        <header><b>${fechaDe(p.fecha)}</b><strong>$${Number(p.total)}${p.porConfirmar ? "<small> + envío</small>" : ""}</strong></header>
        <p>${p.folio ? `${seguro(p.folio)}, ` : ""}${p.entrega === "domicilio" ? "a domicilio" : "para recoger"}</p>
        <ul>${p.renglones.map((r) => `<li>${mini(r)}<span>${Number(r.n)} x ${seguro(r.titulo)}${r.detalle ? `<small>${seguro(r.detalle)}</small>` : ""}</span></li>`).join("")}</ul>
        <div><button type="button" class="boton" data-otra="${i}">Pedir otra vez</button><button type="button" class="enlace" data-borrar="${i}">Borrar</button></div>
      </article>`).join("") : `<div class="vacio"><img src="img/miniaturas/l-oreo.webp" alt=""><p>Aquí verás los pedidos que envíes, para seguirlos y repetirlos con un toque.</p><button type="button" class="boton" data-ir="menu">Ver el menú</button></div>`;
    const u = activo < 0 && ps[0];
    el("repetir").innerHTML = u ? `<button type="button" class="repetir" data-otra="0"><span class="pila">${u.renglones.slice(0, 3).map(mini).join("")}</span><span><b>Pide lo de la última vez</b><small>${seguro(u.renglones.map((r) => `${Number(r.n)} x ${r.titulo}`).join(", "))}</small></span></button>` : "";
  }
  function otraVez(i) {
    const p = guardado.pedidos[i];
    if (!p) return;
    const antes = pedido.piezas();
    const esperadas = p.renglones.reduce((s, r) => s + Number(r.n), 0);
    p.renglones.forEach((r) => pedido.agregar(r));
    ir("pedido");
    avisar(pedido.piezas() - antes < esperadas ? "Algo de ese pedido ya no está en el menú. Revisa tu pedido." : "Listo. Los precios son los de hoy.");
  }

  let seguroBorrar = false;
  el("borrar-datos").addEventListener("click", (e) => {
    if (!seguroBorrar) { seguroBorrar = true; e.currentTarget.textContent = "Toca otra vez para borrar todo"; return; }
    Object.assign(pedido.datos, { nombre: "", nota: "", direccion: "", entrega: "recoger" });
    for (const c of ["nombre", "nota", "cambio"]) el(c).value = "";
    Object.assign(guardado, { favoritos: [], pedidos: [], direcciones: [], direccion: "", pago: "", cambio: "", folio: "" });
    guardar();
    pedido.vaciar();
    NEY.app.pintarFavoritos();
    pintarPedidos();
    seguroBorrar = false;
    e.currentTarget.textContent = "Borrar mis datos de este teléfono";
    avisar("Datos borrados");
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-entrega], [data-paso], [data-otra], [data-borrar], [data-avanzar], [data-quitar-direccion]");
    if (!b) return;
    const d = b.dataset;
    if ("entrega" in d) return abrirEntrega();
    if (d.otra) return otraVez(Number(d.otra));
    if (d.paso) return pedido.cambiar(b.closest("[data-renglon]").dataset.renglon, Number(d.paso));
    if (d.avanzar) { guardado.pedidos[d.avanzar].paso += 1; guardar(); pintarPedidos(); return avisar(guardado.pedidos[d.avanzar].paso > 2 ? "¡Buen provecho!" : "Anotado"); }
    if (d.borrar) { guardado.pedidos.splice(Number(d.borrar), 1); guardar(); return pintarPedidos(); }
    guardado.direcciones = guardado.direcciones.filter((x) => x.id !== d.quitarDireccion);
    if (!dir()) guardado.direccion = guardado.direcciones[0]?.id || "";
    guardar();
    pintar();
    verForma(!guardado.direcciones.length);
  });

  pedido.alCambiar(pintar);
  pintar();
  pintarPedidos();
  NEY.app.pintarLlevas();
  NEY.app.arrancar();
})();
