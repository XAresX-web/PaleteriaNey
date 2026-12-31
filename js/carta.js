"use strict";
/* La carta: una pestaña por categoría y una franja de color por producto */
(() => {
  const pestanas = document.getElementById("pestanas");
  const carta = document.getElementById("carta");

  const franja = (p) => {
    const opciones = NEY.conOpciones(p);
    const boton = opciones
      ? `<button type="button" class="elegir" data-elegir="${p.id}" aria-label="Elegir ${NEY.nombreCompleto(p)}">Elegir<span class="llevas" data-llevas="${p.id}" hidden></span></button>`
      : `<div class="cantidad">
          <button type="button" data-quitar="${p.id}" aria-label="Quitar ${NEY.nombreCompleto(p)}">−</button>
          <output data-cantidad="${p.id}">0</output>
          <button type="button" data-agregar="${p.id}" aria-label="Agregar ${NEY.nombreCompleto(p)}"><span class="palabra">Agregar</span><span class="signo">+</span></button>
        </div>`;
    return `
      <li class="franja${opciones ? "" : " vacia"}" data-franja="${p.id}" style="--fondo: ${p.fondo}; --sobre: ${NEY.textoSobre(p.fondo)}">
        <img src="img/productos/${p.id}.webp" alt="${NEY.nombreCompleto(p)}" loading="lazy" decoding="async">
        <h4>${p.nombre}</h4>
        <p class="precio">${NEY.textoPrecio(p)}</p>
        ${boton}
      </li>`;
  };

  /* Cuántas franjas por fila en computadora, para que la pared de color no deje huecos */
  const porFila = (n) => Math.ceil(n / Math.max(Math.round(n / 6), Math.ceil(n / 7)));
  const precios = (g) => g.tamanos
    ? `<ul class="tarifas">${g.tamanos.map((t) => `<li>${t.nombre} <b>$${t.precio}</b></li>`).join("")}</ul>`
    : g.precio ? `<p class="tarifa">$${g.precio}</p>` : "";

  carta.innerHTML = NEY.menu.map((c) => `
    <div class="panel" role="tabpanel" id="${c.id}" aria-labelledby="p-${c.id}" hidden>
      ${c.grupos.filter((g) => g.productos.length).map((g) => `
        <div class="grupo-cabeza contenedor"><h3>${g.nombre}</h3>${precios(g)}</div>
        <ul class="franjas" style="--por-fila: ${porFila(g.productos.length)}">${g.productos.map(franja).join("")}</ul>`).join("")}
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
