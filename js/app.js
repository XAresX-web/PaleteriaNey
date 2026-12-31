"use strict";
/* Conecta los botones con el pedido y pinta los cambios */
(() => {
  const { pedido } = NEY;
  const el = (id) => document.getElementById(id);
  const todos = (sel) => document.querySelectorAll(sel);
  const resumen = el("resumen");

  el("resumen-lista").innerHTML = NEY.sabores.map(NEY.filaSabor).join("");
  el("nombre").value = pedido.datos.nombre;
  el("nota").value = pedido.datos.nota;

  function pintar() {
    const piezas = pedido.piezas();
    const total = `$${pedido.total()}`;

    todos("[data-cantidad]").forEach((o) => { o.textContent = pedido.cantidad(o.dataset.cantidad); });
    todos("[data-quitar]").forEach((b) => { b.disabled = !pedido.cantidad(b.dataset.quitar); });
    todos("[data-agregar]").forEach((b) => { b.disabled = pedido.cantidad(b.dataset.agregar) >= pedido.MAXIMO; });
    todos("[data-llevas]").forEach((s) => {
      s.textContent = pedido.cantidad(s.dataset.llevas);
      s.hidden = !pedido.cantidad(s.dataset.llevas);
    });
    todos("#resumen-lista [data-fila]").forEach((f) => { f.hidden = !pedido.cantidad(f.dataset.fila); });

    el("barra-total").textContent = piezas ? total : "Tu pedido";
    el("barra-cuenta").textContent = piezas ? `${piezas} ${piezas > 1 ? "paletas" : "paleta"}` : "Aún sin paletas";
    el("barra-boton").textContent = piezas ? "Ver pedido" : "Elegir sabores";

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
    pedido.sumar(id, b.dataset.agregar ? 1 : -1);
    // Si la fila desapareció del resumen, el foco no se pierde
    if (resumen.open && !pedido.cantidad(id)) el("titulo-resumen").focus();
  });

  el("barra-boton").addEventListener("click", () => {
    if (!pedido.piezas()) return el("sabores").scrollIntoView();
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
      el("aviso").textContent = "Pedido copiado. Pégalo en el chat de la paletería.";
    } catch {
      el("mensaje").hidden = false;
      el("mensaje").select();
      el("aviso").textContent = "Copia este mensaje y pégalo en el chat de la paletería.";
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
  pintar();
})();
