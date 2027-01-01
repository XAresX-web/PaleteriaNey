"use strict";
/* Abierto o cerrado, con la hora de la heladería (no la del visitante).
   Los días festivos salen de NEY.especiales, en js/datos.js. Hace el mismo cálculo que js/horario.js de la página. */
(() => {
  // "16:00" -> "4:00 p. m."
  const hora = (h24) => {
    const [h, m] = h24.split(":");
    return `${h % 12 || 12}:${m}\u00a0${h < 12 ? "a.\u00a0m." : "p.\u00a0m."}`; // \u00a0: espacio que no se parte
  };
  const minutos = (h24) => {
    const [h, m] = h24.split(":").map(Number);
    return h * 60 + m;
  };

  NEY.horas = { hora, minutos };

  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  const duracion = (min) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ").replaceAll(" ", "\u00a0");
  };

  /* Turno de una fecha "2027-01-01": primero los días especiales, luego el horario normal */
  const turnoDe = (dia) => {
    const e = (NEY.especiales || []).find((x) => x.fecha === dia);
    if (e) return e.abre && e.cierra ? { texto: e.motivo || "Horario especial", abre: e.abre, cierra: e.cierra } : null;
    return NEY.horario.find((t) => t.dias.includes(new Date(`${dia}T12:00:00Z`).getUTCDay()));
  };

  NEY.estadoAhora = (fecha = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: NEY.negocio.zonaHoraria, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha).map((x) => [x.type, x.value]));
    const diaMas = (d) => new Date(Date.UTC(p.year, p.month - 1, Number(p.day) + d)).toISOString().slice(0, 10);
    const ahora = p.hour * 60 + Number(p.minute);

    for (let d = 0; d <= 14; d++) {
      const turno = turnoDe(diaMas(d));
      if (!turno) continue;
      const abre = minutos(turno.abre);
      const cierra = minutos(turno.cierra);
      if (d === 0 && ahora >= cierra) continue;
      if (d === 0 && ahora >= abre) {
        const faltan = cierra - ahora;
        return {
          abierto: true,
          turno,
          queda: faltan / (cierra - abre), // de 1 (recién abierto) a 0
          titulo: faltan <= 30 ? `Apúrate, cerramos en ${duracion(faltan)}` : `Cerramos en ${duracion(faltan)}`,
          detalle: `Hoy hasta las ${hora(turno.cierra)}`,
          corto: faltan <= 30 ? `Cierra en ${duracion(faltan)}` : "Abierto",
        };
      }
      const cuando = d === 0 ? "hoy" : d === 1 ? "mañana" : `el ${DIAS[new Date(`${diaMas(d)}T12:00:00Z`).getUTCDay()]}`;
      const faltan = d * 1440 + abre - ahora;
      return {
        abierto: false,
        turno,
        titulo: `Abrimos ${cuando} a las ${hora(turno.abre)}`,
        detalle: faltan < 720 ? `Faltan ${duracion(faltan)}. Ya puedes ir armando tu pedido.` : "Ya puedes ir armando tu pedido.",
        corto: d === 0 ? `Abre a las ${hora(turno.abre).replace(":00", "")}` : `Abre ${cuando}`,
      };
    }
    return null;
  };

  /* La fecha exacta en que abre la próxima vez, o null */
  NEY.proximaApertura = (desde = new Date()) => {
    const base = Math.ceil(desde.getTime() / 60000) * 60000;
    if (NEY.estadoAhora(desde)?.abierto) return null;
    for (let m = 0; m <= 8 * 1440; m++) {
      const f = new Date(base + m * 60000);
      if (NEY.estadoAhora(f)?.abierto) return f;
    }
    return null;
  };

  /* Horas para programar un pedido, cada 30 min, en el turno actual o el siguiente */
  NEY.horasPedido = (fecha = new Date()) => {
    const e = NEY.estadoAhora(fecha);
    if (!e) return { cuando: "", horas: [] };
    const abre = minutos(e.turno.abre);
    const cierra = minutos(e.turno.cierra);
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: NEY.negocio.zonaHoraria, hour: "2-digit", minute: "2-digit" }).format(fecha);
    let m = e.abierto ? Math.max(abre, Math.ceil((minutos(p) + 30) / 30) * 30) : abre + 30;
    const horas = [];
    for (; m <= cierra - 15; m += 30) horas.push(hora(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`));
    return { cuando: e.abierto ? "hoy" : e.titulo.match(/^Abrimos (.+?) a las/)?.[1] || "", horas };
  };
})();
