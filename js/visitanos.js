"use strict";
/* Datos del negocio, "abierto o cerrado" y ficha para buscadores */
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
    + encodeURIComponent(`${n.nombre}, ${direccion}`);
  poner("horario").innerHTML = NEY.horario
    .map((t) => `<span>${t.texto}</span><span>${hora(t.abre)} a ${hora(t.cierra)}</span>`).join("");
  poner("telefono").textContent = n.telefono;
  poner("llamar").href = `tel:+${n.whatsapp}`;
  poner("whatsapp").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}.`);
  poner("eventos").href = NEY.enlaceWhatsApp(`Hola, ${n.nombre}. Quiero preguntar por paletas para un evento.`);

  /* Usa la hora de la paletería, no la del visitante */
  NEY.estadoAhora = (fecha = new Date()) => {
    const partes = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: n.zonaHoraria, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha).map((p) => [p.type, p.value]));
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.weekday);
    const ahora = partes.hour * 60 + Number(partes.minute);
    const nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

    for (let d = 0; d <= 7; d++) {
      const turno = NEY.horario.find((t) => t.dias.includes((dia + d) % 7));
      if (!turno) continue;
      if (d === 0 && ahora >= minutos(turno.cierra)) continue;
      if (d === 0 && ahora >= minutos(turno.abre)) return `Abierto ahora, cierra a las ${hora(turno.cierra)}`;
      const cuando = d === 0 ? "hoy" : d === 1 ? "mañana" : `el ${nombres[(dia + d) % 7]}`;
      return `Cerrado ahora, abre ${cuando} a las ${hora(turno.abre)}`;
    }
    return "";
  };
  const actualizar = () => document.querySelectorAll("[data-estado]")
    .forEach((e) => { e.textContent = NEY.estadoAhora(); });
  actualizar();
  setInterval(actualizar, 60000);

  // Ficha de negocio local que leen Google y otros buscadores
  const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ficha = document.createElement("script");
  ficha.type = "application/ld+json";
  ficha.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "IceCreamShop",
    name: n.nombre,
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
