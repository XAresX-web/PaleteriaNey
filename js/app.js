"use strict";
/* Conecta los botones con el pedido y pinta los cambios */
(() => {
  const { pedido } = NEY;
  const el = (id) => document.getElementById(id);
  const todos = (sel) => document.querySelectorAll(sel);
  const resumen = el("resumen");

  el("nombre").value = pedido.datos.nombre;
  el("nota").value = pedido.datos.nota;

  /* Una imagen por pieza dentro de la barra, hasta donde quepan */
  const CABEN = 8;
  let dentro = [];
  function llenarCongelador() {
    const antes = {};
    dentro.forEach((id) => { antes[id] = (antes[id] || 0) + 1; });
    dentro = pedido.renglones().flatMap((r) => Array(r.n).fill(r.id)).slice(-CABEN);
    el("congelador").innerHTML = dentro.map((id) => {
      const nueva = !antes[id];
      if (!nueva) antes[id] -= 1;
      return `<span><img src="img/miniaturas/${id}.webp" alt=""${nueva ? ' class="nueva"' : ""}></span>`;
    }).join("");
  }

  const renglon = (r) => `
    <li data-renglon="${r.clave}">
      <img src="img/miniaturas/${r.id}.webp" alt="">
      <span class="lista-nombre">${r.titulo}<small>${[r.producto.tipo, r.detalle].filter(Boolean).join(", ")}</small><small class="importe">$${r.importe}</small></span>
      <div class="cantidad">
        <button type="button" data-menos aria-label="Quitar uno: ${NEY.nombreCompleto(r.producto)}">−</button>
        <output>${r.n}</output>
        <button type="button" data-mas aria-label="Agregar uno: ${NEY.nombreCompleto(r.producto)}"${r.n >= pedido.MAXIMO ? " disabled" : ""}>+</button>
      </div>
    </li>`;

  /* El producto vuela desde donde se tocó hasta el congelador */
  NEY.volar = function volar(boton) {
    try { navigator.vibrate?.(12); } catch { /* sin vibración */ }
    if (!boton || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origen = boton.closest(".franja, .sabor")?.querySelector("img");
    if (!origen) return;
    const a = origen.getBoundingClientRect();
    const alto = Math.min(origen.offsetHeight, 260);
    const copia = new Image();
    copia.src = origen.src;
    copia.alt = "";
    copia.className = "volando";
    copia.style.cssText = `height:${alto}px;left:${a.left + a.width / 2 - alto * 0.28}px;top:${a.top + a.height / 2 - alto / 2}px`;
    document.body.append(copia);
    const barra = el("barra");
    const x = barra.offsetLeft - barra.offsetWidth / 2 + 60 - (a.left + a.width / 2);
    const y = innerHeight - 60 - (a.top + a.height / 2);
    copia.animate([
      { transform: "none", opacity: 1 },
      { transform: `translate(${x * 0.45}px, ${Math.min(y * 0.2, 0) - 60}px) rotate(-25deg) scale(0.75)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x}px, ${y}px) rotate(8deg) scale(${(70 / alto).toFixed(2)})`, opacity: 0.2 },
    ], { duration: 520, easing: "ease-in-out" }).finished.finally(() => copia.remove());
  };

  function pintar() {
    const piezas = pedido.piezas();
    const total = `$${pedido.total()}`;

    todos("[data-cantidad]").forEach((o) => { o.textContent = pedido.cantidad(o.dataset.cantidad); });
    todos("[data-quitar]").forEach((b) => { b.disabled = !pedido.cantidad(b.dataset.quitar); });
    todos("[data-llevas]").forEach((s) => {
      const n = pedido.cantidad(s.dataset.llevas);
      s.textContent = n;
      s.hidden = !n;
    });
    todos("[data-agregar]").forEach((b) => { b.disabled = pedido.cantidad(b.dataset.agregar) >= pedido.MAXIMO; });
    todos("[data-franja]:has(.cantidad)").forEach((f) => { f.classList.toggle("vacia", !pedido.cantidad(f.dataset.franja)); });
    // Se vuelve a dibujar el resumen; el foco regresa al mismo botón
    const foco = document.activeElement?.closest("[data-renglon]") && {
      clave: document.activeElement.closest("[data-renglon]").dataset.renglon,
      boton: document.activeElement.hasAttribute("data-mas") ? "[data-mas]" : "[data-menos]",
    };
    el("resumen-lista").innerHTML = pedido.renglones().map(renglon).join("");
    if (foco) {
      const fila = [...todos("[data-renglon]")].find((f) => f.dataset.renglon === foco.clave);
      (fila?.querySelector(foco.boton) || el("titulo-resumen")).focus({ preventScroll: true });
    }

    document.body.classList.toggle("con-pedido", piezas > 0);
    llenarCongelador();
    el("barra-total").textContent = piezas ? total : "";
    el("barra-cuenta").textContent = piezas ? `${piezas} ${piezas > 1 ? "productos" : "producto"}` : "";

    el("resumen-total").textContent = total;
    el("resumen-envio").hidden = pedido.datos.entrega !== "domicilio";
    el("mensaje").value = pedido.mensaje();
    el("enviar").textContent = `Enviar por WhatsApp, ${total}`;
    el("enviar").href = NEY.enlaceWhatsApp(pedido.mensaje());
    if (!piezas && resumen.open) resumen.close();
  }

  // Un solo oyente para todos los botones de la carta, la vitrina y el resumen
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-agregar], [data-quitar], [data-elegir], [data-menos], [data-mas]");
    if (!b) return;
    const { agregar, quitar, elegir } = b.dataset;
    if (elegir) return NEY.elegir(elegir, b);
    if (agregar) {
      NEY.volar(b);
      return pedido.agregar({ id: agregar });
    }
    if (quitar) {
      const r = pedido.renglones().find((x) => x.id === quitar);
      if (r) pedido.cambiar(r.clave, -1);
      // Al llegar a cero el botón − desaparece: el foco pasa a "Agregar"
      if (!pedido.cantidad(quitar)) b.closest(".franja")?.querySelector("[data-agregar]").focus();
      return;
    }
    pedido.cambiar(b.closest("[data-renglon]").dataset.renglon, b.hasAttribute("data-mas") ? 1 : -1);
  });

  // Cerrar hojas: botón, tocar afuera o Esc (Esc lo hace el navegador)
  for (const hoja of todos("dialog")) {
    hoja.addEventListener("click", (e) => {
      if (e.target.closest("[data-cerrar]")) return hoja.close();
      if (e.target !== hoja || !e.detail) return;
      const r = hoja.getBoundingClientRect();
      const dentroHoja = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!dentroHoja) hoja.close();
    });
  }

  el("barra-boton").addEventListener("click", () => {
    el("aviso").textContent = "";
    el("mensaje").hidden = true;
    pedirConfirmacion(false);
    resumen.showModal();
    resumen.scrollTop = 0;
    el("titulo-resumen").focus({ preventScroll: true });
  });
  // Recoger o a domicilio: la dirección solo aparece si hace falta
  const verEntrega = () => { el("a-domicilio").hidden = pedido.datos.entrega !== "domicilio"; };
  for (const radio of todos('[name="entrega"]')) {
    radio.checked = radio.value === pedido.datos.entrega;
    radio.addEventListener("change", () => { pedido.escribir("entrega", radio.value); verEntrega(); });
  }
  verEntrega();
  el("direccion-envio").value = pedido.datos.direccion;
  el("direccion-envio").addEventListener("input", (e) => pedido.escribir("direccion", e.target.value));

  for (const campo of ["nombre", "nota"]) {
    el(campo).addEventListener("input", (e) => pedido.escribir(campo, e.target.value));
  }

  el("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pedido.mensaje());
      el("aviso").textContent = "Pedido copiado. Pégalo en el chat de Paletería Ney.";
    } catch {
      el("mensaje").hidden = false;
      el("mensaje").select();
      el("aviso").textContent = "Copia este mensaje y pégalo en el chat de Paletería Ney.";
    }
  });

  // Vaciar pide un segundo toque, para no borrar por accidente
  let confirmando = false;
  function pedirConfirmacion(si) {
    confirmando = si;
    el("vaciar").textContent = si ? "Sí, vaciar todo" : "Vaciar pedido";
  }
  el("vaciar").addEventListener("click", () => {
    if (!confirmando) return pedirConfirmacion(true);
    pedirConfirmacion(false);
    pedido.vaciar();
  });

  pedido.alCambiar(pintar);
  // El total da un saltito cada vez que cambia
  let totalAntes = pedido.total();
  pedido.alCambiar(() => {
    if (pedido.total() === totalAntes) return;
    totalAntes = pedido.total();
    const t = el("barra-total");
    t.classList.remove("salto");
    void t.offsetWidth;
    t.classList.add("salto");
  });
  pintar();
})();
