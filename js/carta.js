"use strict";
/* La carta: una franja de color por sabor, agrupadas por categoría */
(() => {
  const franja = (s) => `
    <li class="franja vacia" data-franja="${s.id}" style="--fondo: ${s.fondo}; --sobre: ${NEY.textoSobre(s.fondo)}">
      <img src="img/paletas/${s.id}.webp" alt="" width="440" height="780" loading="lazy">
      <h4>${s.nombre}</h4>
      <p class="precio">$${s.precio}</p>
      <div class="cantidad">
        <button type="button" data-quitar="${s.id}" aria-label="Quitar ${s.nombre}">−</button>
        <output data-cantidad="${s.id}">0</output>
        <button type="button" data-agregar="${s.id}" aria-label="Agregar ${s.nombre}"><span class="palabra">Agregar</span><span class="signo">+</span></button>
      </div>
    </li>`;

  document.getElementById("num-sabores").textContent = NEY.sabores.length;
  document.getElementById("carta").innerHTML = NEY.categorias.map((c) => `
    <h3 class="contenedor">${c.nombre}</h3>
    <ul class="franjas">${NEY.sabores.filter((s) => s.categoria === c.id).map(franja).join("")}</ul>`).join("");
})();
