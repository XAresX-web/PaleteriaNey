"use strict";
/* Menú rápido (heladosney.com/menu) y su versión de una hoja para imprimir */
{
  const n = NEY.negocio;
  const hora = (h) => `${(h.split(":")[0] % 12) || 12}${h.endsWith("00") ? "" : ":" + h.split(":")[1]} ${h >= "12" ? "p. m." : "a. m."}`;
  const horario = NEY.horario.map((h) => `${h.texto}, ${hora(h.abre)} a ${hora(h.cierra)}`);
  const tamano = (t) => `${t.nombre}${t.bolas ? ` <i>(${t.bolas} bolas)</i>` : ""}`;
  const extras = (g) => g.agregar && `${g.agregar.titulo === "Extras" ? "Extras" : "Toppings"}, $${g.agregar.precio} cada uno: ${g.agregar.lista.join(", ").toLowerCase()}.`;
  // Un grupo tiene precio parejo si todos sus productos cuestan lo mismo
  const parejo = (g) => g.precio || g.tamanos;
  const color = { "paletas-de-agua": "#f9c0df", "paletas-de-leche": "#ffc94a", nieves: "#f0627c", aguas: "#8fd6ff", snacks: "#ffb21a", minis: "#bfe3a0" };

  const precios = (x) => x.tamanos
    ? `<ul class="precios">${x.tamanos.map((t) => `<li><span>${tamano(t)}</span> <b>$${t.precio}</b></li>`).join("")}</ul>`
    : `<p class="precio">$${x.precio}</p>`;
  const foto = (p) => `<img src="img/productos/${p.id}.webp" alt="" loading="lazy">`;

  const grupo = (g, cat) => `
    <div class="grupo">
      ${g.nombre === cat.nombre && !parejo(g) ? "" : `<div class="grupo-cabeza">
        <h3${g.nombre === cat.nombre ? ' class="oculto"' : ""}>${g.nombre}</h3>${parejo(g) ? precios(g) : ""}
      </div>`}
      ${parejo(g)
        ? `<ul class="sabores">${g.productos.map((p) => `<li>${foto(p)}<span>${p.nombre}</span></li>`).join("")}</ul>`
        : `<ul class="platos">${g.productos.map((p) => `<li>${foto(p)}<div><h4>${p.nombre}</h4><p>${p.info}</p></div>${precios(p)}</li>`).join("")}</ul>`}
      ${g.nota ? `<p class="nota">${g.nota}</p>` : ""}
      ${[g, ...(parejo(g) ? [] : g.productos)].map(extras).filter(Boolean).map((t) => `<p class="nota">${t}</p>`).join("")}
    </div>`;

  document.querySelector("#menu").innerHTML = NEY.menu.map((cat) => `
    <section class="tramo" id="${cat.id}" style="--color:${color[cat.id] || "#f9c0df"}">
      <h2>${cat.nombre}</h2>
      ${cat.grupos.map((g) => grupo(g, cat)).join("")}
      <p class="firma"><b>heladosney.com</b> <span>WhatsApp ${n.telefono}</span> <small>Imágenes ilustrativas</small></p>
    </section>`).join("");
  document.querySelector("#menu").insertAdjacentHTML("beforeend", `<p class="aclaracion">Imágenes ilustrativas. Precios en pesos.</p>`);
  document.querySelector("#saltos").innerHTML = NEY.menu.map((c) => `<a href="${location.pathname}#${c.id}">${c.nombre}</a>`).join("");

  /* Hoja completa: solo texto, para imprimir o subir a Google */
  const renglon = (nombre, precio) => `<li><span>${nombre}</span><b>$${precio}</b></li>`;
  const bloque = (g) => `
    <div class="h-grupo">
      <h3>${g.nombre}${g.precio ? ` <b>$${g.precio}</b>` : ""}</h3>
      ${g.tamanos ? `<ul>${g.tamanos.map((t) => renglon(`${g.tipo} ${tamano(t).toLowerCase()}`, t.precio)).join("")}</ul>` : ""}
      ${parejo(g) ? `<p>${g.productos.map((p) => p.nombre).join(", ")}.</p>`
        : `<ul>${g.productos.map((p) => p.tamanos ? p.tamanos.map((t) => renglon(`${p.nombre} ${t.nombre.toLowerCase()}`, t.precio)).join("") : renglon(p.nombre, p.precio)).join("")}</ul>`}
      ${[g, ...(parejo(g) ? [] : g.productos)].map(extras).filter(Boolean).map((t) => `<p>${t}</p>`).join("")}
    </div>`;
  document.querySelector("#hoja").innerHTML = `
    <header><img src="img/logo/logo.svg" alt=""><div><h2>${n.nombre}</h2>
      <p>${n.calle}, ${n.localidad}<br>${horario.join("<br>")}</p></div>
      <figure><img src="menu/qr.svg" alt=""><figcaption>Menú y pedidos</figcaption></figure></header>
    <div class="h-columnas">${NEY.menu.flatMap((c) => c.grupos).map(bloque).join("")}</div>
    <footer>Pide por WhatsApp: ${n.telefono} <span>heladosney.com</span></footer>`;

  // El menú llega después que la página: vuelve a buscar la categoría del enlace
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
