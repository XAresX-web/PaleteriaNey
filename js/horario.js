"use strict";
/* Abierto o cerrado, con la hora de la heladería (no la del visitante).
   No toma en cuenta días festivos. */
(() => {
  const el = (id) => document.getElementById(id);
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const { hora, minutos } = NEY.horas;

  const duracion = (min) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ").replaceAll(" ", "\u00a0");
  };

  NEY.estadoAhora = (fecha = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: NEY.negocio.zonaHoraria, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha).map((x) => [x.type, x.value]));
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    const ahora = p.hour * 60 + Number(p.minute);

    for (let d = 0; d <= 7; d++) {
      const turno = NEY.horario.find((t) => t.dias.includes((dia + d) % 7));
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
      const cuando = d === 0 ? "hoy" : d === 1 ? "mañana" : `el ${DIAS[(dia + d) % 7]}`;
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

  const turno = el("turno");
  function actualizar() {
    const e = NEY.estadoAhora();
    if (!e) { turno.hidden = true; return; }
    turno.classList.toggle("abierto", e.abierto);
    turno.classList.toggle("cerrado", !e.abierto);
    el("turno-titulo").textContent = e.titulo;
    el("turno-detalle").textContent = e.detalle;
    el("tiempo-abre").textContent = hora(e.turno.abre);
    el("tiempo-cierra").textContent = hora(e.turno.cierra);
    el("tiempo").style.setProperty("--queda", `${((e.queda ?? 1) * 100).toFixed(1)}%`);
    el("ahora").textContent = e.corto;
    el("ahora").classList.toggle("abierto", e.abierto);
    el("ahora").hidden = false;
    document.querySelectorAll("[data-estado]").forEach((x) => {
      x.textContent = `${e.abierto ? "Abierto" : "Cerrado"}. ${e.titulo}.`;
    });
  }
  actualizar();
  setInterval(actualizar, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) actualizar(); });

  // La animación empieza cuando el letrero se ve, y se repite al tocarlo
  new IntersectionObserver(([x], obs) => {
    if (!x.isIntersecting) return;
    turno.classList.add("visto");
    obs.disconnect();
  }, { threshold: 0.6 }).observe(turno);
  el("letrero").addEventListener("click", () => {
    turno.classList.remove("visto");
    void turno.offsetWidth; // reinicia la animación
    turno.classList.add("visto");
  });
})();
