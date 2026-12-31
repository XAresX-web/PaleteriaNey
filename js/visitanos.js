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
  poner("mapa").href = "https://www.google.com/maps/search/?api=1&query="
    + encodeURIComponent(direccion);
  poner("horario").innerHTML = NEY.horario
    .map((t) => `<span>${t.texto}</span><span>${hora(t.abre)} a ${hora(t.cierra)}</span>`).join("");
  poner("telefono").textContent = n.telefono;
  poner("llamar").href = `tel:+${n.whatsapp}`;
  poner("whatsapp").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}.`);
  poner("eventos").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}. Quiero preguntar por paletas para un evento.`);

  NEY.horas = { hora, minutos };

  // Ficha de negocio local que leen Google y otros buscadores
  const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ficha = document.createElement("script");
  ficha.type = "application/ld+json";
  ficha.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "IceCreamShop",
    name: n.nombre,
    url: n.sitio,
    logo: `${n.sitio}img/logo/icono-512.png`,
    image: `${n.sitio}img/compartir.jpg`,
    telephone: `+${n.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: n.calle,
      addressLocality: n.localidad,
      addressRegion: n.estado,
      postalCode: n.cp,
      addressCountry: "MX",
    },
    openingHoursSpecification: NEY.horario.map((t) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: t.dias.map((d) => DIAS[d]),
      opens: t.abre,
      closes: t.cierra,
    })),
  });
  document.head.append(ficha);
})();
