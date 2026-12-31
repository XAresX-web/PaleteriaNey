"use strict";
/* Sabores destacados: crea las láminas, los puntos y las flechas */
(() => {
  const pista = document.getElementById("pista");
  const puntos = document.getElementById("puntos");
  const antes = document.getElementById("antes");
  const despues = document.getElementById("despues");
  const destacados = NEY.vitrina.map((v) => ({ ...v, p: NEY.producto(v.id) })).filter((v) => v.p);

  pista.innerHTML = destacados.map(({ p, ...v }, i) => `
    <article class="sabor${v.giro < 9 ? " en-vaso" : ""}" style="--fondo: ${p.fondo}; --letras: ${v.letras}; --letras-n: ${v.palabra.length}; --giro: ${v.giro}deg">
      <p class="sabor-gigante" aria-hidden="true">${v.palabra}</p>
      <img src="img/vitrina/${p.id}.webp" alt="${NEY.nombreCompleto(p)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
      <div class="sabor-ficha vidrio">
        <div>
          <h2>${v.titulo || p.nombre}</h2>
          <p>${v.frase}</p>
        </div>
        <button type="button" class="agregar" data-${NEY.conOpciones(p) ? "elegir" : "agregar"}="${p.id}" aria-label="${NEY.conOpciones(p) ? "Elegir" : "Agregar"} ${NEY.nombreCompleto(p)}, ${NEY.textoPrecio(p)}">
          ${NEY.conOpciones(p) ? "Elegir" : "Agregar"}<b>$${NEY.desde(p)}</b>
        </button>
      </div>
    </article>`).join("");

  puntos.innerHTML = destacados
    .map((s) => `<button type="button" aria-label="Ver ${s.p.nombre}"></button>`).join("");

  const actual = () => Math.round(pista.scrollLeft / pista.clientWidth);
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const ir = (i) => pista.scrollTo({ left: i * pista.clientWidth, behavior: suave() });

  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const colorNavegador = document.querySelector('meta[name="theme-color"]');
  let ultimo = -1;

  function marcar() {
    // La paleta gira y la palabra se retrasa según cuánto se ha deslizado
    if (!quieto.matches) {
      const avance = pista.scrollLeft / pista.clientWidth;
      [...pista.children].forEach((l, j) =>
        l.style.setProperty("--d", Math.max(-1, Math.min(1, j - avance)).toFixed(3)));
    }
    const i = Math.max(0, Math.min(destacados.length - 1, actual()));
    if (i === ultimo) return;
    ultimo = i;
    const sobre = NEY.textoSobre(destacados[i].p.fondo);
    const encabezado = document.getElementById("encabezado");
    encabezado.style.setProperty("--sobre", sobre);
    encabezado.classList.toggle("claro", sobre === "#ffffff");
    // Solo flota la paleta que se ve: ahorra batería en el celular
    [...pista.children].forEach((l, j) => l.classList.toggle("activa", i === j));
    puntos.style.setProperty("--sobre", sobre);
    colorNavegador.content = destacados[i].p.fondo;
    [...puntos.children].forEach((p, j) => p.setAttribute("aria-current", i === j));
    antes.disabled = i <= 0;
    despues.disabled = i >= destacados.length - 1;
  }

  pista.addEventListener("scroll", marcar, { passive: true });
  addEventListener("resize", marcar);
  antes.addEventListener("click", () => ir(actual() - 1));
  despues.addEventListener("click", () => ir(actual() + 1));
  puntos.addEventListener("click", (e) => {
    const i = [...puntos.children].indexOf(e.target);
    if (i >= 0) ir(i);
  });
  pista.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    ir(actual() + paso);
  });
  marcar();

  // Un empujoncito al entrar enseña que se desliza. No aparece si ya tocaste algo.
  let tocado = false;
  for (const tipo of ["pointerdown", "touchstart", "keydown", "wheel"]) {
    addEventListener(tipo, () => { tocado = true; }, { once: true, passive: true });
  }
  setTimeout(() => {
    if (tocado || quieto.matches || scrollY > 40 || pista.scrollLeft > 4) return;
    for (const l of [...pista.children].slice(0, 2)) {
      l.animate([{ transform: "none" }, { transform: "translateX(-64px)", offset: 0.4 }, { transform: "none" }],
        { duration: 1100, easing: "cubic-bezier(.4, 0, .2, 1)" });
    }
  }, 1600);
})();
