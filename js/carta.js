"use strict";
/* La carta: una pestaña por categoría y una franja de color por producto */
(() => {
  const pestanas = document.getElementById("pestanas");
  const carta = document.getElementById("carta");

  /* El botón dice qué se va a elegir */
  const queElegir = (p) => {
    if (!p.tamanos) return "Personalizar";
    if (!p.agregar) return "Elegir tamaño";
    return p.agregar.servir ? "Tamaño y sabores" : "Tamaño y toppings";
  };
  /* Con dos tamaños caben los dos precios; con más, el rango */
  const precio = (p) => {
    if (!p.tamanos) return `<p class="precio">$${p.precio}</p>`;
    if (p.tamanos.length > 2) return `<p class="precio">De $${p.tamanos[0].precio} a $${p.tamanos.at(-1).precio}</p>`;
    return `<ul class="precio dos-precios">${p.tamanos.map((t) => `<li>${t.nombre} <b>$${t.precio}</b></li>`).join("")}</ul>`;
  };

  const franja = (p) => {
    const opciones = NEY.conOpciones(p);
    const boton = opciones
      ? `<button type="button" class="elegir" data-elegir="${p.id}" aria-label="Elegir ${NEY.nombreCompleto(p)}">${queElegir(p)}<span class="llevas" data-llevas="${p.id}" hidden></span></button>`
      : `<div class="cantidad">
          <button type="button" data-quitar="${p.id}" aria-label="Quitar ${NEY.nombreCompleto(p)}">−</button>
          <output data-cantidad="${p.id}">0</output>
          <button type="button" data-agregar="${p.id}" aria-label="Agregar ${NEY.nombreCompleto(p)}"><span class="palabra">Agregar</span><span class="signo">+</span></button>
        </div>`;
    return `
      <li class="franja${opciones ? "" : " vacia"}" data-franja="${p.id}" style="--fondo: ${p.fondo}; --sobre: ${NEY.textoSobre(p.fondo)}">
        <img src="img/productos/${p.id}.webp" alt="${NEY.nombreCompleto(p)}" loading="lazy" decoding="async">
        <button type="button" class="info" data-info="${p.id}" aria-expanded="false" aria-label="Información de ${NEY.nombreCompleto(p)}"><span aria-hidden="true">i</span></button>
        <h4>${p.nombre}</h4>
        ${precio(p)}
        ${boton}
      </li>`;
  };

  /* Cuántas franjas por fila en computadora, para que la pared de color no deje huecos */
  const porFila = (n) => Math.ceil(n / Math.max(Math.round(n / 6), Math.ceil(n / 7)));
  const precios = (g) => g.tamanos
    ? `<ul class="tarifas">${g.tamanos.map((t) => `<li>${t.nombre} <b>$${t.precio}</b></li>`).join("")}</ul>`
    : g.precio ? `<p class="tarifa">$${g.precio}</p>` : "";

  // Al final de cada categoría, un botón grande lleva a la que sigue
  const siguiente = (c) => c ? `
      <button type="button" class="siguiente" data-ir="${c.id}">
        <img src="img/miniaturas/${c.icono}.webp" alt="">Ver ${c.nombre.toLowerCase()}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>
      </button>` : "";

  carta.innerHTML = NEY.menu.map((c, i) => `
    <div class="panel" role="tabpanel" id="${c.id}" aria-labelledby="p-${c.id}" hidden>
      ${c.grupos.filter((g) => g.productos.length).map((g) => `
        <div class="grupo-cabeza contenedor"><h3>${g.nombre}</h3>${precios(g)}${g.nota ? `<p class="grupo-nota">${g.nota}</p>` : ""}</div>
        <ul class="franjas" style="--por-fila: ${porFila(g.productos.length)}">${g.productos.map(franja).join("")}</ul>`).join("")}
      ${siguiente(NEY.menu[i + 1])}
    </div>`).join("");

  pestanas.innerHTML = NEY.menu.map((c) => `
    <button type="button" role="tab" id="p-${c.id}" aria-controls="${c.id}">
      <img src="img/miniaturas/${c.icono}.webp" alt="">${c.nombre}
    </button>`).join("");

  const botones = [...pestanas.children];
  function abrir(id, { subir = false, enfocar = false } = {}) {
    if (!NEY.menu.some((c) => c.id === id)) return false;
    for (const b of botones) {
      const activa = b.getAttribute("aria-controls") === id;
      b.setAttribute("aria-selected", activa);
      b.tabIndex = activa ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !activa;
      if (activa) {
        // Centra la pestaña sin mover la página
        pestanas.scrollTo({ left: b.offsetLeft - (pestanas.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
        if (enfocar) b.focus({ preventScroll: true });
      }
    }
    if (subir) document.getElementById("carta-inicio").scrollIntoView({ behavior: "auto" });
    return true;
  }
  NEY.abrirCategoria = abrir;

  pestanas.addEventListener("click", (e) => {
    const b = e.target.closest("[role=tab]");
    if (b) abrir(b.getAttribute("aria-controls"), { subir: true });
  });
  /* La "i" despliega la ficha sobre la foto, sin mover nada. Solo una a la vez. */
  let abierta = null;
  function cerrarFicha() {
    if (!abierta) return;
    abierta.setAttribute("aria-expanded", "false");
    abierta.closest(".franja").querySelector(".ficha").remove();
    abierta = null;
  }
  NEY.textoFicha = (p) => `<p>${p.info}</p>${p.ficha.length ? `<ul>${p.ficha.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}`;
  function alternarFicha(b) {
    const misma = b === abierta;
    cerrarFicha();
    if (misma) return;
    const f = document.createElement("div");
    f.className = "ficha vidrio";
    f.setAttribute("role", "status");
    f.innerHTML = `${NEY.textoFicha(NEY.producto(b.dataset.info))}<small>¿Alergias? Pregúntanos.</small>`;
    b.after(f);
    b.setAttribute("aria-expanded", "true");
    abierta = b;
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarFicha(); });

  carta.addEventListener("click", (e) => {
    const i = e.target.closest("[data-info]");
    if (i) return alternarFicha(i);
    if (e.target.closest(".ficha")) return cerrarFicha();
    const b = e.target.closest("[data-ir]");
    if (b) abrir(b.dataset.ir, { subir: true });
  });
  pestanas.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const i = botones.findIndex((b) => b.getAttribute("aria-selected") === "true");
    abrir(botones[(i + paso + botones.length) % botones.length].getAttribute("aria-controls"), { enfocar: true });
  });

  // heladosney.com/#nieves abre directo esa categoría: sirve para compartirla
  const porEnlace = () => abrir(location.hash.slice(1), { subir: true });
  addEventListener("hashchange", porEnlace);
  if (!porEnlace()) abrir(NEY.menu[0].id);
})();
