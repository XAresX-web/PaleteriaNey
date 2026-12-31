"use strict";
/* Conecta los botones con el pedido y pinta los cambios */
(() => {
  const { pedido } = NEY;
  const el = (id) => document.getElementById(id);
  const todos = (sel) => document.querySelectorAll(sel);
  const resumen = el("resumen");

  el("resumen-lista").innerHTML = NEY.sabores.map((s) => `
    <li data-fila="${s.id}">
      <img src="img/miniaturas/${s.id}.webp" alt="" width="44" height="78" loading="lazy">
      <span class="lista-nombre">${s.nombre}<small>$${s.precio}</small></span>
      <div class="cantidad">
        <button type="button" data-quitar="${s.id}" aria-label="Quitar ${s.nombre}">−</button>
        <output data-cantidad="${s.id}">0</output>
        <button type="button" data-agregar="${s.id}" aria-label="Agregar ${s.nombre}">+</button>
      </div>
    </li>`).join("");
  el("nombre").value = pedido.datos.nombre;
  el("nota").value = pedido.datos.nota;

  /* Una paleta por pieza dentro de la barra, hasta donde quepan */
  const CABEN = 8;
  let dentro = [];
  function llenarCongelador() {
    const antes = {};
    dentro.forEach((id) => { antes[id] = (antes[id] || 0) + 1; });
    dentro = NEY.sabores.flatMap((s) => Array(pedido.cantidad(s.id)).fill(s.id)).slice(0, CABEN);
    el("congelador").innerHTML = dentro.map((id) => {
      const nueva = !antes[id];
      if (!nueva) antes[id] -= 1;
      return `<span><img src="img/miniaturas/${id}.webp" alt="" width="44" height="78"${nueva ? ' class="nueva"' : ""}></span>`;
    }).join("");
  }

  /* La paleta vuela desde donde se tocó hasta el congelador */
  function volar(boton) {
    if (resumen.open || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origen = boton.closest(".franja, .sabor")?.querySelector("img");
    if (!origen) return;
    const a = origen.getBoundingClientRect();
    const alto = Math.min(origen.offsetHeight, 300);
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
  }

  function pintar() {
    const piezas = pedido.piezas();
    const total = `$${pedido.total()}`;

    todos("[data-cantidad]").forEach((o) => { o.textContent = pedido.cantidad(o.dataset.cantidad); });
    todos("[data-quitar]").forEach((b) => { b.disabled = !pedido.cantidad(b.dataset.quitar); });
    todos("[data-agregar]").forEach((b) => { b.disabled = pedido.cantidad(b.dataset.agregar) >= pedido.MAXIMO; });
    todos("[data-franja]").forEach((f) => { f.classList.toggle("vacia", !pedido.cantidad(f.dataset.franja)); });
    todos("#resumen-lista [data-fila]").forEach((f) => { f.hidden = !pedido.cantidad(f.dataset.fila); });

    document.body.classList.toggle("con-pedido", piezas > 0);
    llenarCongelador();
    el("barra-total").textContent = piezas ? total : "";
    el("barra-cuenta").textContent = piezas ? `${piezas} ${piezas > 1 ? "paletas" : "paleta"}` : "";

    el("resumen-total").textContent = total;
    el("mensaje").value = pedido.mensaje();
    el("enviar").href = NEY.enlaceWhatsApp(pedido.mensaje());
    if (!piezas && resumen.open) resumen.close();
  }

  // Un solo oyente para todos los botones + y −
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-agregar], [data-quitar]");
    if (!b) return;
    const id = b.dataset.agregar || b.dataset.quitar;
    if (b.dataset.agregar) {
      volar(b);
      try { navigator.vibrate?.(12); } catch { /* sin vibración */ }
    }
    pedido.sumar(id, b.dataset.agregar ? 1 : -1);
    // Al llegar a cero el botón − desaparece: el foco pasa a algo visible
    if (pedido.cantidad(id)) return;
    if (resumen.open) el("titulo-resumen").focus();
    else b.closest(".franja")?.querySelector("[data-agregar]").focus();
  });

  el("barra-boton").addEventListener("click", () => {
    el("aviso").textContent = "";
    el("mensaje").hidden = true;
    pedirConfirmacion(false);
    resumen.showModal();
    resumen.scrollTop = 0;
    el("titulo-resumen").focus({ preventScroll: true });
  });
  el("cerrar").addEventListener("click", () => resumen.close());
  resumen.addEventListener("click", (e) => { // tocar fuera de la hoja
    if (e.target !== resumen) return;
    const r = resumen.getBoundingClientRect();
    const dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!dentro) resumen.close();
  });

  for (const campo of ["nombre", "nota"]) {
    el(campo).addEventListener("input", (e) => pedido.escribir(campo, e.target.value));
  }

  el("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pedido.mensaje());
      el("aviso").textContent = "Pedido copiado. Pégalo en el chat de Helados Ney.";
    } catch {
      el("mensaje").hidden = false;
      el("mensaje").select();
      el("aviso").textContent = "Copia este mensaje y pégalo en el chat de Helados Ney.";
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
