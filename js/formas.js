"use strict";
/* "Pide como quieras": reparto que se mueve con el dedo, apps y demostración de la app */
(() => {
  const el = (id) => document.getElementById(id);
  const n = NEY.negocio;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  /* Corre "alVer" al entrar en pantalla y "alSalir" al irse: nada se anima sin verse */
  const vigilar = (que, alVer, alSalir) => new IntersectionObserver(([x]) => {
    if (x.isIntersecting) alVer(); else alSalir();
  }, { threshold: 0.35 }).observe(que);

  // ---------- 1. Reparto ----------
  const reparto = el("reparto");
  const recorrido = el("recorrido");
  const TARIFA = "Reparto local. La tarifa se confirma al hacer tu pedido, según tu ubicación.";
  const PASOS = [
    { desde: 0, titulo: "Preparamos tu pedido" },
    { desde: 14, titulo: "Va en camino" },
    { desde: 88, titulo: "¡Llegó bien frío!" },
  ];

  function mover(p) {
    recorrido.value = p;
    reparto.style.setProperty("--p", p / 100);
    const paso = PASOS.findLast((x) => p >= x.desde);
    if (reparto.dataset.modo === "domicilio" && el("paso").textContent !== paso.titulo) el("paso").textContent = paso.titulo;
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
    if (cuadro || manual || quieto.matches || reparto.dataset.modo !== "domicilio") return;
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
    for (const b of reparto.querySelectorAll("[data-modo-boton]")) b.setAttribute("aria-pressed", b.dataset.modoBoton === cual);
    recorrido.disabled = cual !== "domicilio";
    if (cual === "domicilio") {
      el("paso-detalle").textContent = TARIFA;
      manual = false;
      mover(0);
      arrancar();
    } else {
      detener();
      el("paso").textContent = "Te esperamos en el local";
      el("paso-detalle").textContent = `${n.calle}. ${NEY.estadoAhora()?.titulo || ""}.`.replace("m..", "m.");
    }
  }
  reparto.addEventListener("click", (e) => {
    const b = e.target.closest("[data-modo-boton]");
    if (b) modo(b.dataset.modoBoton);
  });
  // El pedido ya queda marcado con lo que eligió aquí
  el("armar").addEventListener("click", () => {
    const radio = document.querySelector(`[name="entrega"][value="${reparto.dataset.modo}"]`);
    radio.checked = true;
    radio.dispatchEvent(new Event("change"));
  });
  mover(quieto.matches ? 50 : 0);
  vigilar(reparto, arrancar, detener);

  // ---------- 2. Apps ----------
  const apps = el("apps");
  apps.innerHTML = n.apps.map((a, i) => `
    <button type="button" data-app="${i}" aria-pressed="false" style="--color: ${a.color}">
      <span><img src="img/reparto/${a.dibujo}.webp" alt="" loading="lazy"></span>${a.nombre}
    </button>`).join("");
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
    } catch { b.textContent = n.nombre; }
  });

  // ---------- 3. La app de Ney ----------
  // El logo oficial de cada tienda aparece solo cuando su archivo está en img/apps/
  for (const t of document.querySelectorAll(".tiendas [data-logo]")) {
    const logo = new Image();
    logo.alt = "";
    logo.onload = () => t.prepend(logo);
    logo.src = t.dataset.logo;
  }

  /* Teléfono de prueba: se puede elegir, agregar y "enviar" como en la app.
     Todo pasa dentro del dibujo; no cambia el pedido real. Solo, se mueve hasta que alguien lo toca. */
  const DEMO = ["a-mango-chamoy", "n-fresa", "l-oreo", "s-tostilocos", "n-chicle", "w-maracuya"].map(NEY.producto).filter(Boolean);
  const demo = document.createElement("div");
  demo.className = "telefono";
  demo.id = "app-demo";
  demo.setAttribute("role", "group");
  demo.setAttribute("aria-label", "Prueba la app");
  demo.innerHTML = `
    <div class="demo-hora" aria-hidden="true"><b></b><i></i><span></span></div>
    <div class="demo-pantallas">
      <section data-demo="inicio"><small>Entregar en</small><p class="demo-local">Tu casa</p><h4>¿Qué se te antoja?</h4>
        <div class="demo-lista">${DEMO.map((p) => `<button type="button" data-demo-ver="${p.id}"><span style="background:${p.fondo}"><img src="img/miniaturas/${p.id}.webp" alt="" loading="lazy"></span>${p.nombre}<small>${NEY.textoPrecio(p)}</small></button>`).join("")}</div>
      </section>
      <section data-demo="producto"></section>
      <section data-demo="carrito"></section>
      <section data-demo="camino"></section>
    </div>
    <div class="demo-tabs">
      <button type="button" data-demo-ir="inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8.500H4z"/></svg>Inicio</button>
      <button type="button" data-demo-ir="carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.500h14l-1 11.500H6z"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/></svg>Carrito<i hidden></i></button>
      <button type="button" data-demo-ir="camino"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.500l3.500 2"/></svg>Pedidos</button>
    </div>`;
  const marco = document.createElement("div");
  marco.className = "demo-marco";
  marco.innerHTML = "<p>Toca la pantalla y pruébala. Es una demostración, no envía pedidos.</p>";
  marco.prepend(demo);
  el("app-demo").replaceWith(marco);

  const parte = (x) => demo.querySelector(`[data-demo="${x}"]`);
  let lleva = []; // { p, t, n }
  let viendo = { p: DEMO[0], t: null, n: 1 };
  let enviado = false;
  const precio = (x) => (x.t || x.p).precio * x.n;
  const suma = () => lleva.reduce((s, x) => s + precio(x), 0);

  function dibujar() {
    const { p, t } = viendo;
    parte("producto").innerHTML = `
      <div class="demo-foto" style="background:${p.fondo};color:${NEY.textoSobre(p.fondo)}"><button type="button" data-demo-ir="inicio" aria-label="Regresar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><img src="img/productos/${p.id}.webp" alt=""></div>
      <h4>${p.nombre}</h4><p>${p.info}</p>
      ${t ? `<div class="demo-tamanos">${p.tamanos.slice(0, 2).map((x) => `<button type="button" data-demo-tam="${x.id}" aria-pressed="${x === t}">${x.nombre}<b>$${x.precio}</b></button>`).join("")}</div>` : ""}
      <div class="demo-pie"><button type="button" data-demo-n="-1" aria-label="Uno menos"${viendo.n < 2 ? " disabled" : ""}>−</button><output>${viendo.n}</output><button type="button" data-demo-n="1" aria-label="Uno más">+</button>
      <button type="button" class="demo-boton" data-demo-agregar>Agregar $${precio(viendo)}</button></div>`;
    const piezas = lleva.reduce((s, x) => s + x.n, 0);
    parte("carrito").innerHTML = `<h4>Tu pedido</h4>${piezas ? `
      <ul>${lleva.slice(-3).map((x) => `<li><img src="img/miniaturas/${x.p.id}.webp" alt=""><span>${x.p.nombre}<small>${x.n} x ${x.t ? x.t.nombre.toLowerCase() : x.p.tipo.toLowerCase() || "snack"}</small></span><b>$${precio(x)}</b></li>`).join("")}</ul>
      <button type="button" class="demo-mas" data-demo-ir="inicio">Agregar más</button>
      <div class="demo-total"><p>Total<b>$${suma()}</b></p><button type="button" class="demo-boton" data-demo-enviar>Enviar por WhatsApp</button></div>`
      : '<div class="demo-vacio"><img src="img/miniaturas/a-mango-chamoy.webp" alt=""><p>Todavía no agregas nada.</p><button type="button" class="demo-boton" data-demo-ir="inicio">Ver el menú</button></div>'}`;
    parte("camino").innerHTML = enviado ? `<h4>¡Pedido enviado!</h4><p>Te confirmamos por WhatsApp y va para tu casa.</p>
      <div class="demo-via"><img class="demo-casa" src="img/reparto/casa.webp" alt=""><img class="demo-moto" src="img/reparto/moto.webp" alt=""></div>
      <ol><li>Enviado</li><li>Confirmado</li><li>Entregado</li></ol>
      <a class="demo-boton" href="/app?instalar">Instalar la app</a><button type="button" class="demo-mas" data-demo-otra>Probar otra vez</button>`
      : '<h4>Mis pedidos</h4><div class="demo-vacio"><img src="img/miniaturas/l-oreo.webp" alt=""><p>Aquí sigues tu pedido y lo repites con un toque.</p></div>';
    const i = demo.querySelector(".demo-tabs i");
    i.hidden = !piezas;
    i.textContent = piezas;
  }
  let actual = "";
  function irA(x) {
    dibujar();
    actual = x;
    demo.dataset.vista = x;
    for (const s of demo.querySelectorAll("[data-demo]")) s.inert = s.dataset.demo !== x;
    for (const b of demo.querySelectorAll(".demo-tabs button")) b.toggleAttribute("data-activa", b.dataset.demoIr === (x === "producto" ? "inicio" : x));
  }
  const ver = (p) => { viendo = { p, t: p.tamanos?.[0] || null, n: 1 }; irA("producto"); parte("producto").scrollTop = 0; };
  function agregarDemo() {
    const igual = lleva.find((x) => x.p === viendo.p && x.t === viendo.t);
    if (igual) igual.n = Math.min(99, igual.n + viendo.n); else lleva.push({ ...viendo });
    irA("carrito");
  }
  const enviarDemo = () => { enviado = true; lleva = []; irA("camino"); };
  const reiniciar = () => { enviado = false; lleva = []; irA("inicio"); };

  demo.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.demoVer) ver(NEY.producto(d.demoVer));
    else if (d.demoIr) irA(d.demoIr);
    else if (d.demoTam) { viendo.t = viendo.p.tamanos.find((x) => x.id === d.demoTam); irA("producto"); }
    else if (d.demoN) { viendo.n = Math.max(1, Math.min(9, viendo.n + Number(d.demoN))); irA("producto"); }
    else if ("demoAgregar" in d) agregarDemo();
    else if ("demoEnviar" in d) enviarDemo();
    else if ("demoOtra" in d) reiniciar();
    // La pantalla se volvió a dibujar: deja el foco en algo útil para quien usa teclado
    if (!demo.contains(document.activeElement) || document.activeElement.closest("[inert]")) parte(actual).querySelector("button, a")?.focus({ preventScroll: true });
  });

  // Se mueve sola, marcando dónde tocar, hasta que alguien la usa
  let reloj = 0;
  let tocada = false;
  let vuelta = 0;
  const GUION = [
    [() => demo.querySelectorAll("[data-demo-ver]")[vuelta % DEMO.length], () => ver(DEMO[vuelta % DEMO.length])],
    [() => demo.querySelector("[data-demo-agregar]"), agregarDemo],
    [() => demo.querySelector("[data-demo-enviar]"), enviarDemo],
    [() => demo.querySelector("[data-demo-otra]"), () => { vuelta = (vuelta + 1) % 4; reiniciar(); }],
  ];
  let escena = 0;
  const parar = () => { clearTimeout(reloj); reloj = 0; demo.querySelector(".demo-toca")?.classList.remove("demo-toca"); };
  function pasar() {
    if (reloj || tocada || quieto.matches) return;
    const [donde, hacer] = GUION[escena];
    reloj = setTimeout(() => {
      donde()?.classList.add("demo-toca");
      reloj = setTimeout(() => { parar(); hacer(); escena = (escena + 1) % GUION.length; pasar(); }, 750);
    }, escena === 3 ? 3600 : 1700);
  }
  for (const evento of ["pointerdown", "focusin"]) demo.addEventListener(evento, () => { tocada = true; parar(); });
  const ponerHora = () => { demo.querySelector(".demo-hora b").textContent = new Intl.DateTimeFormat("es-MX", { hour: "numeric", minute: "2-digit", hour12: false }).format(Date.now()); };
  ponerHora();
  irA("inicio");
  vigilar(demo, () => { ponerHora(); pasar(); }, parar);
})();
