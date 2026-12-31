"use strict";
/* El pedido: cantidades, total, mensaje y memoria.
   No toca la pantalla; avisa con NEY.pedido.alCambiar(). */
NEY.pedido = (() => {
  const CLAVE = "ney-pedido";
  const MAXIMO = 99; // por sabor
  const cantidades = {};
  const datos = { nombre: "", nota: "" };
  const oyentes = [];

  // Recupera lo guardado. Ignora sabores que ya no existen.
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE)) || {};
    for (const { id } of NEY.sabores) {
      const n = Math.trunc(Number(guardado.cantidades?.[id]));
      if (n > 0) cantidades[id] = Math.min(n, MAXIMO);
    }
    datos.nombre = String(guardado.nombre || "");
    datos.nota = String(guardado.nota || "");
  } catch { /* sin memoria disponible: el pedido funciona igual */ }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ cantidades, ...datos }));
    } catch { /* modo privado o memoria llena */ }
  }
  function avisar() {
    guardar();
    oyentes.forEach((f) => f());
  }

  const cantidad = (id) => cantidades[id] || 0;
  const lineas = () => NEY.sabores.filter((s) => cantidad(s.id));

  return {
    MAXIMO,
    datos,
    cantidad,
    piezas: () => lineas().reduce((n, s) => n + cantidad(s.id), 0),
    total: () => lineas().reduce((t, s) => t + cantidad(s.id) * s.precio, 0),
    sumar(id, cambio) {
      cantidades[id] = Math.min(MAXIMO, Math.max(0, cantidad(id) + cambio));
      avisar();
    },
    escribir(campo, valor) {
      datos[campo] = valor;
      avisar();
    },
    vaciar() {
      for (const id in cantidades) delete cantidades[id];
      avisar();
    },
    mensaje() {
      const partes = [
        `Hola, ${NEY.negocio.nombre}. Quiero pedir:`,
        ...lineas().map((s) => `${cantidad(s.id)} x ${s.nombre}`),
        `Total: $${this.total()}`,
      ];
      if (datos.nombre.trim()) partes.push(`A nombre de: ${datos.nombre.trim()}`);
      if (datos.nota.trim()) partes.push(`Nota: ${datos.nota.trim()}`);
      return partes.join("\n");
    },
    alCambiar: (f) => oyentes.push(f),
  };
})();

NEY.enlaceWhatsApp = (texto) =>
  `https://wa.me/${NEY.negocio.whatsapp}?text=${encodeURIComponent(texto)}`;
