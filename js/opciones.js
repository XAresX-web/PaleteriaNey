"use strict";
/* Hoja para elegir tamaño, toppings o qué quitar */
(() => {
  const el = (id) => document.getElementById(id);
  const hoja = el("opciones");
  const forma = el("opciones-forma");
  let producto = null;
  let origen = null;
  let n = 1;

  const marcados = (nombre) => [...forma.querySelectorAll(`[name="${nombre}"]:checked`)].map((x) => x.value);
  const eleccion = () => ({ id: producto.id, tam: marcados("tam")[0] || "", mas: marcados("mas"), sin: marcados("sin"), n });

  function pintar() {
    el("opciones-n").textContent = n;
    el("opciones-menos").disabled = n <= 1;
    el("opciones-mas").disabled = n >= NEY.pedido.MAXIMO;
    el("opciones-agregar").textContent = `Agregar $${NEY.pedido.precioUnitario(eleccion()) * n}`;
  }

  const fichas = (nombre, o) => `
    <fieldset>
      <legend>${o.titulo}${o.precio ? ` <small>$${o.precio} cada uno</small>` : ""}</legend>
      <div class="fichas fichas-${nombre}">${o.lista.map((x) => `
        <label><input type="checkbox" name="${nombre}" value="${x}"><span>${x}</span></label>`).join("")}
      </div>
    </fieldset>`;

  NEY.elegir = (id, desde) => {
    producto = NEY.producto(id);
    origen = desde;
    n = 1;
    const p = producto;
    const cabeza = el("opciones-cabeza");
    cabeza.style.setProperty("--fondo", p.fondo);
    cabeza.style.setProperty("--sobre", NEY.textoSobre(p.fondo));
    el("opciones-img").src = `img/productos/${p.id}.webp`;
    el("opciones-nombre").textContent = p.nombre;
    el("opciones-tipo").textContent = p.tipo || "Snack";
    forma.innerHTML = [
      p.tamanos && `
        <fieldset>
          <legend>Tamaño</legend>
          <div class="tamanos">${p.tamanos.map((t, i) => `
            <label><input type="radio" name="tam" value="${t.id}"${i ? "" : " checked"}><span>${t.nombre}<b>$${t.precio}</b></span></label>`).join("")}
          </div>
        </fieldset>`,
      p.agregar && fichas("mas", p.agregar),
      p.quitar && fichas("sin", p.quitar),
    ].filter(Boolean).join("");
    pintar();
    hoja.showModal();
    el("opciones-cuerpo").scrollTop = 0;
    el("opciones-nombre").focus({ preventScroll: true });
  };

  forma.addEventListener("change", pintar);
  forma.addEventListener("submit", (e) => e.preventDefault());
  el("opciones-menos").addEventListener("click", () => { n -= 1; pintar(); });
  el("opciones-mas").addEventListener("click", () => { n += 1; pintar(); });
  el("opciones-agregar").addEventListener("click", () => {
    const e = eleccion();
    hoja.close();
    NEY.volar(origen);
    NEY.pedido.agregar(e);
  });
})();
