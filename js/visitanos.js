"use strict";
/* Datos del negocio y ficha para buscadores */
(() => {
  const n = NEY.negocio;
  const poner = (id) => document.getElementById(id);
  const direccion = `${n.calle}, ${n.cp} ${n.localidad}, ${n.estado}`;

  // "16:00" -> "4:00 p. m."
  const hora = (h24) => {
    const [h, m] = h24.split(":");
    return `${h % 12 || 12}:${m}\u00a0${h < 12 ? "a.\u00a0m." : "p.\u00a0m."}`; // \u00a0: espacio que no se parte
  };
  const minutos = (h24) => {
    const [h, m] = h24.split(":").map(Number);
    return h * 60 + m;
  };

  poner("direccion").textContent = direccion;
  poner("mapa").href = n.mapa || "https://www.google.com/maps/search/?api=1&query="
    + encodeURIComponent(direccion);
  poner("horario").innerHTML = NEY.horario
    .map((t) => `<span>${t.texto}</span><span>${hora(t.abre)} a ${hora(t.cierra)}</span>`).join("");
  // Días especiales de las próximas dos semanas (NEY.especiales, en js/datos.js)
  const enZona = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: n.zonaHoraria }).format(ms);
  const especiales = (NEY.especiales || []).filter((e) => e.fecha >= enZona(Date.now()) && e.fecha <= enZona(Date.now() + 14 * 864e5));
  for (const e of especiales) {
    const dia = new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${e.fecha}T12:00:00Z`));
    poner("horario").insertAdjacentHTML("beforeend", `<span><b>${dia[0].toUpperCase()}${dia.slice(1)}</b></span><span><b>${e.abre && e.cierra ? `${hora(e.abre)} a ${hora(e.cierra)}` : "Cerrado"}</b></span>`);
  }
  poner("telefono").textContent = n.telefono;
  poner("llamar").href = `tel:+${n.whatsapp}`;
  poner("whatsapp").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}.`);
  poner("eventos").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}. Quiero preguntar por paletas para un evento.`);

  NEY.horas = { hora, minutos };

  if (n.resenas) {
    const a = document.createElement("a");
    a.href = n.resenas;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Déjanos una reseña";
    poner("mapa").after(a);
  }

  const precios = NEY.productos.flatMap((p) => p.tamanos ? p.tamanos.map((t) => t.precio) : p.precio);
  const rango = `$${Math.min(...precios)} a $${Math.max(...precios)}`;

  // Pone al día la ficha de index.html con los datos, el menú y los precios
  const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ficha = JSON.parse(poner("ficha").textContent);
  const negocio = ficha["@graph"].find((x) => x["@type"] === "IceCreamShop");
  Object.assign(negocio, {
    name: n.nombre,
    alternateName: n.otrosNombres,
    telephone: `+${n.whatsapp}`,
    priceRange: `${rango} MXN`,
    openingHoursSpecification: NEY.horario.map((t) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: t.dias.map((d) => DIAS[d]),
      opens: t.abre,
      closes: t.cierra,
    })),
    ...(especiales.length && {
      specialOpeningHoursSpecification: especiales.map((e) => ({
        "@type": "OpeningHoursSpecification",
        validFrom: e.fecha,
        validThrough: e.fecha,
        opens: e.abre || "00:00",
        closes: e.cierra || "00:00",
      })),
    }),
    hasMenu: {
      "@type": "Menu",
      name: "Menú",
      url: `${n.sitio}#sabores`,
      hasMenuSection: NEY.menu.flatMap((c) => c.grupos).map((g) => ({
        "@type": "MenuSection",
        name: g.nombre,
        hasMenuItem: g.productos.map((p) => ({
          "@type": "MenuItem",
          name: p.nombre,
          image: `${n.sitio}img/productos/${p.id}.webp`,
          offers: (p.tamanos || [{ precio: p.precio }]).map((t) => ({
            "@type": "Offer", ...(t.nombre && { name: t.nombre }), price: t.precio, priceCurrency: "MXN",
          })),
        })),
      })),
    },
  });
  if (n.mapa) negocio.hasMap = n.mapa;
  if (n.redes.length) negocio.sameAs = n.redes;
  poner("ficha").textContent = JSON.stringify(ficha);
})();
