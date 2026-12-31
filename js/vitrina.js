"use strict";
/* Sabores destacados: crea las láminas, los puntos y las flechas */
(() => {
  const pista = document.getElementById("pista");
  const puntos = document.getElementById("puntos");
  const antes = document.getElementById("antes");
  const despues = document.getElementById("despues");
  const destacados = NEY.sabores.filter((s) => s.vitrina);

  pista.innerHTML = destacados.map((s, i) => `
    <article class="sabor" style="--fondo: ${s.vitrina.fondo}; --letras: ${s.vitrina.palabra.length}">
      <p class="sabor-gigante" aria-hidden="true">${s.vitrina.palabra}</p>
      <img src="img/paletas/${s.id}.webp" alt="Paleta: ${s.nombre}" width="440" height="780"
        ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
      <div class="sabor-info">
        <div class="contenedor">
          <div>
            <h2>${s.nombre}</h2>
            <p>${s.vitrina.frase}</p>
          </div>
          <button type="button" class="agregar" data-agregar="${s.id}" aria-label="Agregar ${s.nombre}, $${s.precio}">
            Agregar<b>$${s.precio}</b><span class="llevas" data-llevas="${s.id}" hidden></span>
          </button>
        </div>
      </div>
    </article>`).join("");

  puntos.innerHTML = destacados
    .map((s) => `<button type="button" aria-label="Ver ${s.nombre}"></button>`).join("");

  const actual = () => Math.round(pista.scrollLeft / pista.clientWidth);
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const ir = (i) => pista.scrollTo({ left: i * pista.clientWidth, behavior: suave() });

  function marcar() {
    const i = actual();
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
})();
