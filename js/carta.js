"use strict";
/* Lista completa de sabores, agrupada por categoría */
NEY.filaSabor = (s) => `
  <li data-fila="${s.id}">
    <img src="img/miniaturas/${s.id}.webp" alt="" width="44" height="78" loading="lazy">
    <span class="lista-nombre">${s.nombre}<small>$${s.precio}</small></span>
    <div class="cantidad">
      <button type="button" data-quitar="${s.id}" aria-label="Quitar ${s.nombre}">−</button>
      <output data-cantidad="${s.id}">0</output>
      <button type="button" data-agregar="${s.id}" aria-label="Agregar ${s.nombre}">+</button>
    </div>
  </li>`;

document.getElementById("num-sabores").textContent = NEY.sabores.length;
document.getElementById("carta").innerHTML = NEY.categorias.map((c) => `
  <div>
    <h3>${c.nombre}</h3>
    <ul class="lista">${NEY.sabores.filter((s) => s.categoria === c.id).map(NEY.filaSabor).join("")}</ul>
  </div>`).join("");
