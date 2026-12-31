"use strict";
/* El pedido: renglones, total, mensaje y memoria.
   No toca la pantalla; avisa con NEY.pedido.alCambiar().

   Un renglón = producto + tamaño + sabor de cada bola + lo que se agrega + lo que se quita.
   Dos nieves de fresa con distinto topping son dos renglones. */
NEY.pedido = (() => {
  const CLAVE = "ney-pedido-2";
  const MAXIMO = 99; // por renglón
  let renglones = []; // { id, tam, bolas: [], mas: [], sin: [], n }
  const datos = { nombre: "", nota: "", entrega: "recoger", direccion: "" };
  const oyentes = [];

  const claveDe = (r) => [r.id, r.tam || "", r.bolas.join("+"), r.mas.join("+"), r.sin.join("+")].join("|");

  /* Deja solo opciones que existen hoy en el menú; si el producto ya no está, null */
  function limpiar(r) {
    const p = NEY.producto(r?.id);
    const n = Math.trunc(Number(r?.n));
    if (!p || !(n > 0)) return null;
    if (p.tamanos && !p.tamanos.some((t) => t.id === r.tam)) return null;
    const validos = (lista, elegidos) => (lista || []).filter((x) => Array.isArray(elegidos) && elegidos.includes(x));
    // Una bola por espacio; las que falten son del sabor principal.
    // En orden de menú, para que "fresa y oreo" sea igual que "oreo y fresa".
    const caben = p.tamanos?.find((t) => t.id === r.tam)?.bolas || 0;
    const sabores = NEY.saboresDe(p).map((x) => x.id);
    const bolas = Array.from({ length: caben }, (_, i) => sabores.includes(r.bolas?.[i]) ? r.bolas[i] : p.id)
      .sort((a, b) => sabores.indexOf(a) - sabores.indexOf(b));
    return {
      id: bolas.length && !bolas.includes(p.id) ? bolas[0] : p.id,
      bolas,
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
    datos.direccion = String(g.direccion || "");
    if (g.entrega === "domicilio") datos.entrega = "domicilio";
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
  /* "Fresa", o "2 de fresa y 1 de oreo" si se combinaron sabores */
  function titulo({ id, bolas }) {
    const distintas = [...new Set(bolas)];
    if (distintas.length < 2) return NEY.producto(id).nombre;
    const partes = distintas.map((x) => {
      const n = bolas.filter((b) => b === x).length;
      return bolas.length === distintas.length ? NEY.producto(x).nombre : `${n} de ${NEY.producto(x).nombre}`;
    });
    return `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;
  }
  function detalle({ id, tam, bolas, mas, sin }) {
    const p = NEY.producto(id);
    const aparte = bolas.length ? p.agregar.servir.filter((x) => mas.includes(x)) : [];
    const extras = mas.filter((x) => !aparte.includes(x));
    return [
      p.tamanos && p.tamanos.find((t) => t.id === tam).nombre.toLowerCase(),
      bolas.length && `${bolas.length} bolas`,
      bolas.length && `en ${aparte[0]?.toLowerCase() || "vaso"}`,
      extras.length && `con ${extras.join(", ").toLowerCase()}`,
      sin.length && `sin ${sin.join(", ").toLowerCase()}`,
    ].filter(Boolean).join(", ");
  }

  return {
    MAXIMO,
    datos,
    precioUnitario,
    renglones: () => renglones.map((r) => ({
      ...r, clave: claveDe(r), producto: NEY.producto(r.id), titulo: titulo(r), detalle: detalle(r), importe: precioUnitario(r) * r.n,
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
        partes.push(`${r.n} x ${r.producto.tipo ? `${r.producto.tipo}: ` : ""}${r.titulo}${r.detalle ? ` (${r.detalle})` : ""} - $${r.importe}`);
      }
      const domicilio = datos.entrega === "domicilio";
      partes.push(`Total: $${this.total()}${domicilio ? " + envío" : ""}`);
      partes.push(domicilio
        ? `Entrega: a domicilio. ${datos.direccion.trim() ? `Dirección: ${datos.direccion.trim()}` : "Te mando mi ubicación por aquí"}. ¿Cuánto sale el envío?`
        : "Entrega: paso a recoger");
      if (datos.nombre.trim()) partes.push(`A nombre de: ${datos.nombre.trim()}`);
      if (datos.nota.trim()) partes.push(`Nota: ${datos.nota.trim()}`);
      return partes.join("\n");
    },
    alCambiar: (f) => oyentes.push(f),
  };
})();

NEY.enlaceWhatsApp = (texto) =>
  `https://wa.me/${NEY.negocio.whatsapp}?text=${encodeURIComponent(texto)}`;
