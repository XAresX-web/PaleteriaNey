"use strict";
/* El pedido: renglones, total, mensaje y memoria.
   No toca la pantalla; avisa con NEY.pedido.alCambiar().

   Un renglón = producto + tamaño + lo que se agrega + lo que se quita.
   Dos nieves de fresa con distinto topping son dos renglones. */
NEY.pedido = (() => {
  const CLAVE = "ney-pedido-2";
  const MAXIMO = 99; // por renglón
  let renglones = []; // { id, tam, mas: [], sin: [], n }
  const datos = { nombre: "", nota: "" };
  const oyentes = [];

  const claveDe = (r) => [r.id, r.tam || "", r.mas.join("+"), r.sin.join("+")].join("|");

  /* Deja solo opciones que existen hoy en el menú; si el producto ya no está, null */
  function limpiar(r) {
    const p = NEY.producto(r?.id);
    const n = Math.trunc(Number(r?.n));
    if (!p || !(n > 0)) return null;
    if (p.tamanos && !p.tamanos.some((t) => t.id === r.tam)) return null;
    const validos = (lista, elegidos) => (lista || []).filter((x) => Array.isArray(elegidos) && elegidos.includes(x));
    return {
      id: p.id,
      tam: p.tamanos ? r.tam : "",
      mas: validos(p.agregar?.lista, r.mas),
      sin: validos(p.quitar?.lista, r.sin),
      n: Math.min(n, MAXIMO),
    };
  }

  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    renglones = (Array.isArray(g.renglones) ? g.renglones : []).map(limpiar).filter(Boolean);
    datos.nombre = String(g.nombre || "");
    datos.nota = String(g.nota || "");
  } catch { /* sin memoria disponible: el pedido funciona igual */ }

  function avisar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ renglones, ...datos }));
    } catch { /* modo privado o memoria llena */ }
    oyentes.forEach((f) => f());
  }

  function precioUnitario({ id, tam, mas }) {
    const p = NEY.producto(id);
    const base = p.tamanos ? p.tamanos.find((t) => t.id === tam).precio : p.precio;
    return base + mas.length * (p.agregar?.precio || 0);
  }
  function detalle({ id, tam, mas, sin }) {
    const p = NEY.producto(id);
    return [
      p.tamanos && p.tamanos.find((t) => t.id === tam).nombre.toLowerCase(),
      mas.length && `con ${mas.join(", ").toLowerCase()}`,
      sin.length && `sin ${sin.join(", ").toLowerCase()}`,
    ].filter(Boolean).join(", ");
  }

  return {
    MAXIMO,
    datos,
    precioUnitario,
    renglones: () => renglones.map((r) => ({
      ...r, clave: claveDe(r), producto: NEY.producto(r.id), detalle: detalle(r), importe: precioUnitario(r) * r.n,
    })),
    cantidad: (id) => renglones.filter((r) => r.id === id).reduce((n, r) => n + r.n, 0),
    piezas: () => renglones.reduce((n, r) => n + r.n, 0),
    total: () => renglones.reduce((t, r) => t + precioUnitario(r) * r.n, 0),
    agregar(eleccion) {
      const r = limpiar({ mas: [], sin: [], n: 1, ...eleccion });
      if (!r) return;
      const igual = renglones.find((x) => claveDe(x) === claveDe(r));
      if (igual) igual.n = Math.min(MAXIMO, igual.n + r.n);
      else renglones.push(r);
      avisar();
    },
    cambiar(clave, cuanto) {
      const r = renglones.find((x) => claveDe(x) === clave);
      if (!r) return;
      r.n = Math.min(MAXIMO, r.n + cuanto);
      if (r.n <= 0) renglones = renglones.filter((x) => x !== r);
      avisar();
    },
    escribir(campo, valor) {
      datos[campo] = valor;
      avisar();
    },
    vaciar() {
      renglones = [];
      avisar();
    },
    mensaje() {
      const partes = [`Hola, ${NEY.negocio.nombre}. Quiero pedir:`];
      for (const r of this.renglones()) {
        partes.push(`${r.n} x ${NEY.nombreCompleto(r.producto)}${r.detalle ? ` (${r.detalle})` : ""} - $${r.importe}`);
      }
      partes.push(`Total: $${this.total()}`);
      if (datos.nombre.trim()) partes.push(`A nombre de: ${datos.nombre.trim()}`);
      if (datos.nota.trim()) partes.push(`Nota: ${datos.nota.trim()}`);
      return partes.join("\n");
    },
    alCambiar: (f) => oyentes.push(f),
  };
})();

NEY.enlaceWhatsApp = (texto) =>
  `https://wa.me/${NEY.negocio.whatsapp}?text=${encodeURIComponent(texto)}`;
