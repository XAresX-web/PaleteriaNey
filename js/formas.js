"use strict";
/* "Pide como quieras": reparto que se mueve con el dedo, apps y demostración de la app */
(() => {
  const el = (id) => document.getElementById(id);
  const n = NEY.negocio;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  /* Corre "alVer" al entrar en pantalla y "alSalir" al irse: nada se anima sin verse */
  const vigilar = (que, alVer, alSalir) =>
    new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting) alVer();
        else alSalir();
      },
      { threshold: 0.35 },
    ).observe(que);

  // ---------- 1. Reparto ----------
  const reparto = el("reparto");
  const recorrido = el("recorrido");
  const TARIFA =
    "Reparto local. La tarifa se confirma al hacer tu pedido, según tu ubicación.";
  const PASOS = [
    { desde: 0, titulo: "Preparamos tu pedido" },
    { desde: 14, titulo: "Va en camino" },
    { desde: 88, titulo: "¡Llegó bien frío!" },
  ];

  function mover(p) {
    recorrido.value = p;
    reparto.style.setProperty("--p", p / 100);
    const paso = PASOS.findLast((x) => p >= x.desde);
    if (
      reparto.dataset.modo === "domicilio" &&
      el("paso").textContent !== paso.titulo
    )
      el("paso").textContent = paso.titulo;
    reparto.classList.toggle("llego", p >= 88);
  }

  let cuadro = 0;
  let manual = false; // si el cliente mueve la moto, se queda donde la dejó
  function detener() {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
    reparto.classList.remove("rueda");
  }
  function arrancar() {
    if (
      cuadro ||
      manual ||
      quieto.matches ||
      reparto.dataset.modo !== "domicilio"
    )
      return;
    const VIAJE = 5200;
    const PAUSA = 2200;
    let inicio = 0;
    const paso = (t) => {
      inicio ||= t;
      const x = (t - inicio) % (PAUSA + VIAJE + PAUSA);
      const k = Math.min(1, Math.max(0, (x - PAUSA) / VIAJE));
      mover(100 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2)); // arranca y frena suave
      reparto.classList.toggle("rueda", k > 0 && k < 1);
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
  }
  recorrido.addEventListener("input", () => {
    manual = true;
    detener();
    mover(Number(recorrido.value));
  });

  function modo(cual) {
    reparto.dataset.modo = cual;
    for (const b of reparto.querySelectorAll("[data-modo-boton]"))
      b.setAttribute("aria-pressed", b.dataset.modoBoton === cual);
    recorrido.disabled = cual !== "domicilio";
    if (cual === "domicilio") {
      el("paso-detalle").textContent = TARIFA;
      manual = false;
      mover(0);
      arrancar();
    } else {
      detener();
      el("paso").textContent = "Te esperamos en el local";
      el("paso-detalle").textContent =
        `${n.calle}. ${NEY.estadoAhora()?.titulo || ""}.`.replace("m..", "m.");
    }
  }
  reparto.addEventListener("click", (e) => {
    const b = e.target.closest("[data-modo-boton]");
    if (b) modo(b.dataset.modoBoton);
  });
  // El pedido ya queda marcado con lo que eligió aquí
  el("armar").addEventListener("click", () => {
    const radio = document.querySelector(
      `[name="entrega"][value="${reparto.dataset.modo}"]`,
    );
    radio.checked = true;
    radio.dispatchEvent(new Event("change"));
  });
  mover(quieto.matches ? 50 : 0);
  vigilar(reparto, arrancar, detener);

  // ---------- 2. Apps ----------
  const apps = el("apps");
  apps.innerHTML = n.apps
    .map(
      (a, i) => `
    <button type="button" data-app="${i}" aria-pressed="false" style="--color: ${a.color}">
      <span><img src="img/reparto/${a.dibujo}.webp" alt="" loading="lazy"></span>${a.nombre}
    </button>`,
    )
    .join("");
  // Si ya está el icono oficial en img/apps/, toma el lugar de la ilustración
  n.apps.forEach((a, i) => {
    if (!a.logo) return;
    const logo = new Image();
    logo.onload = () => {
      logo.alt = "";
      logo.className = "oficial";
      apps.children[i].querySelector("img").replaceWith(logo);
    };
    logo.src = a.logo;
  });
  apps.addEventListener("click", (e) => {
    const b = e.target.closest("[data-app]");
    if (!b) return;
    const a = n.apps[b.dataset.app];
    if (a.enlace) return window.open(a.enlace, "_blank", "noopener"); // ya tiene tienda: la abre directo
    for (const x of apps.children) x.setAttribute("aria-pressed", x === b);
    el("app-aviso").innerHTML = a.enlace
      ? `<p>Estamos en ${a.nombre}.</p><a href="${a.enlace}" target="_blank" rel="noopener">Abrir ${a.nombre}</a>`
      : `<p>Abre ${a.nombre} y busca <b>${n.nombre}</b>.</p><button type="button" data-copiar>Copiar nombre</button>`;
  });
  el("app-aviso").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copiar]");
    if (!b) return;
    try {
      await navigator.clipboard.writeText(n.nombre);
      b.textContent = "Copiado";
    } catch {
      b.textContent = n.nombre;
    }
  });

  // ---------- 3. La app de Ney ----------
  // El logo oficial de cada tienda aparece solo cuando su archivo está en img/apps/
  for (const t of document.querySelectorAll(".tiendas [data-logo]")) {
    const logo = new Image();
    logo.alt = "";
    logo.onload = () => t.prepend(logo);
    logo.src = t.dataset.logo;
  }
  const mini = ["a-mango-chamoy", "l-oreo", "n-fresa", "s-tostilocos"]
    .map(NEY.producto)
    .filter(Boolean);
  const estrella = NEY.producto("n-chicle") || NEY.productos[0];
  const pantallas = el("pantallas");
  pantallas.innerHTML = `
    <span class="pantalla menu"><b>¿Qué se te antoja?</b><span>${mini
      .map(
        (p) => `
      <i style="background: ${p.fondo}"><img src="img/miniaturas/${p.id}.webp" alt="" loading="lazy"></i>`,
      )
      .join("")}</span></span>
    <span class="pantalla producto" style="--fondo: ${estrella.fondo}"><img src="img/productos/${estrella.id}.webp" alt="" loading="lazy"><b>${estrella.nombre}</b><em>Agregar $${NEY.desde(estrella)}</em></span>
    <span class="pantalla camino-app"><b>Va en camino</b><img src="img/reparto/moto.webp" alt="" loading="lazy"><u></u></span>`;
  let reloj = 0;
  const avanzar = () => {
    pantallas.dataset.pantalla = (Number(pantallas.dataset.pantalla) + 1) % 3;
  };
  const parar = () => {
    clearInterval(reloj);
    reloj = 0;
  };
  const pasar = () => {
    if (!reloj && !quieto.matches) reloj = setInterval(avanzar, 2600);
  };
  el("app-demo").addEventListener("click", () => {
    parar();
    avanzar();
    pasar();
  });
  vigilar(el("app-demo"), pasar, parar);
})();
