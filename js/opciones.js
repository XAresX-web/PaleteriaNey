"use strict";
/* Hoja para elegir tamaño, sabor de cada bola, toppings o qué quitar */
(() => {
  const el = (id) => document.getElementById(id);
  const hoja = el("opciones");
  const forma = el("opciones-forma");
  const cabeza = el("opciones-cabeza");
  let producto = null;
  let origen = null;
  let n = 1;
  let bolas = []; // sabor de cada bola
  let turno = 0; // la bola que se está eligiendo

  const marcados = (nombre) => [...forma.querySelectorAll(`[name="${nombre}"]:checked`)].map((x) => x.value).filter(Boolean);
  const tamano = () => producto.tamanos?.find((t) => t.id === marcados("tam")[0]);
  const eleccion = () => ({
    id: producto.id,
    tam: tamano()?.id || "",
    bolas: bolas.slice(0, tamano()?.bolas || 0),
    mas: [...marcados("servir"), ...marcados("mas")],
    sin: marcados("sin"),
    n,
  });

  function pintar() {
    el("opciones-n").textContent = n;
    el("opciones-menos").disabled = n <= 1;
    el("opciones-mas").disabled = n >= NEY.pedido.MAXIMO;
    el("opciones-agregar").textContent = `Agregar $${NEY.pedido.precioUnitario(eleccion()) * n}`;
  }

  const fichas = (nombre, o, lista = o.lista, puestos = []) => `
    <fieldset>
      <legend>${o.titulo}${o.precio ? ` <small>+$${o.precio} cada uno</small>` : ""}</legend>
      <div class="fichas fichas-${nombre}">${lista.map((x) => `
        <label><input type="checkbox" name="${nombre}" value="${x}"${puestos.includes(x) ? " checked" : ""}><span>${x}</span></label>`).join("")}
      </div>
    </fieldset>`;

  const eligeBolas = (cuantas) => `
    <fieldset>
      <legend>Tus ${cuantas} bolas <small>pueden ser de distinto sabor</small></legend>
      <div class="bolas">${bolas.slice(0, cuantas).map((id, i) => `
        <button type="button" data-bola="${i}" aria-pressed="${i === turno}" aria-label="Bola ${i + 1}: ${NEY.producto(id).nombre}">
          <img src="img/miniaturas/${id}.webp" alt=""><small>Bola ${i + 1}</small><b>${NEY.producto(id).nombre}</b>
        </button>`).join("")}
      </div>
      <div class="fichas sabores" aria-label="Sabor de la bola ${turno + 1}">${NEY.saboresDe(producto).map((p) => `
        <button type="button" data-sabor="${p.id}" aria-pressed="${p.id === bolas[turno]}">${p.nombre}</button>`).join("")}
      </div>
    </fieldset>`;

  const eligeServir = (o, puesto) => `
    <fieldset>
      <legend>¿En qué la quieres?</legend>
      <div class="tamanos tres">${["", ...o.servir].map((x) => `
        <label><input type="radio" name="servir" value="${x}"${x === puesto ? " checked" : ""}><span>${x || "Vaso"}<small>${x ? `+$${o.precio}` : "Incluido"}</small></span></label>`).join("")}
      </div>
    </fieldset>`;

  /* La parte que cambia con el tamaño. Conserva lo que ya estaba marcado. */
  function dibujarResto() {
    const { agregar, quitar } = producto;
    const puestos = [...marcados("servir"), ...marcados("mas")];
    const quitados = marcados("sin");
    const cuantas = tamano()?.bolas || 0;
    turno = Math.min(turno, Math.max(0, cuantas - 1));
    const aparte = cuantas ? agregar.servir : [];
    el("opciones-resto").innerHTML = [
      cuantas && eligeBolas(cuantas),
      cuantas && eligeServir(agregar, aparte.find((x) => puestos.includes(x)) || ""),
      agregar && fichas("mas", agregar, agregar.lista.filter((x) => !aparte.includes(x)), puestos),
      quitar && fichas("sin", quitar, quitar.lista, quitados),
    ].filter(Boolean).join("");
    pintar();
  }

  NEY.elegir = (id, desde) => {
    producto = NEY.producto(id);
    origen = desde;
    n = 1;
    turno = 0;
    const p = producto;
    bolas = Array(Math.max(0, ...(p.tamanos || []).map((t) => t.bolas || 0))).fill(p.id);
    cabeza.style.setProperty("--fondo", p.fondo);
    cabeza.style.setProperty("--sobre", NEY.textoSobre(p.fondo));
    el("opciones-img").src = `img/productos/${p.id}.webp`;
    el("opciones-nombre").textContent = p.nombre;
    el("opciones-tipo").textContent = p.tipo || "Snack";
    forma.innerHTML = `
      <p class="opciones-info">${p.info}</p>
      ${p.tamanos ? `
        <fieldset>
          <legend>Tamaño</legend>
          <div class="tamanos">${p.tamanos.map((t, i) => `
            <label><input type="radio" name="tam" value="${t.id}"${i ? "" : " checked"}><span><i>${t.nombre}${t.bolas ? `<small>${t.bolas} bolas</small>` : ""}</i><b>$${t.precio}</b></span></label>`).join("")}
          </div>
        </fieldset>` : ""}
      <div id="opciones-resto"></div>`;
    dibujarResto();
    hoja.showModal();
    el("opciones-cuerpo").scrollTop = 0;
    el("opciones-nombre").focus({ preventScroll: true });
  };

  forma.addEventListener("click", (e) => {
    const bola = e.target.closest("[data-bola]");
    const sabor = e.target.closest("[data-sabor]");
    if (!bola && !sabor) return;
    if (bola) turno = Number(bola.dataset.bola);
    if (sabor) {
      bolas[turno] = sabor.dataset.sabor;
      turno = Math.min(turno + 1, tamano().bolas - 1); // pasa sola a la que sigue
    }
    dibujarResto();
    // El dibujo es nuevo: devuelve el foco al mismo botón
    forma.querySelector(bola ? `[data-bola="${turno}"]` : `[data-sabor="${sabor.dataset.sabor}"]`)?.focus({ preventScroll: true });
  });

  /* Arrastrar la cabeza hacia abajo cierra la hoja, como en las apps */
  let inicio = null;
  cabeza.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    inicio = e.clientY;
    cabeza.setPointerCapture(e.pointerId);
  });
  cabeza.addEventListener("pointermove", (e) => {
    if (inicio !== null) hoja.style.transform = `translateY(${Math.max(0, e.clientY - inicio)}px)`;
  });
  for (const fin of ["pointerup", "pointercancel"]) {
    cabeza.addEventListener(fin, (e) => {
      if (inicio === null) return;
      const bajo = e.clientY - inicio;
      inicio = null;
      hoja.style.transform = "";
      if (fin === "pointerup" && bajo > 90) hoja.close();
    });
  }

  forma.addEventListener("change", (e) => (e.target.name === "tam" ? dibujarResto() : pintar()));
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
