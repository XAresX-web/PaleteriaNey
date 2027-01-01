"use strict";
/* ==========================================================
   AJUSTES DE LA APP
   Precios, sabores y horario están en js/datos.js.
   ========================================================== */
NEY.ajustes = {
  /* Formas de pago que aceptas. La primera sale marcada. */
  pagos: ["Efectivo", "Tarjeta", "Transferencia"],

  /* Zonas de reparto con tarifa fija. Vacío: el envío se confirma por WhatsApp.
     Por ejemplo: [{ nombre: "Ojo de Agua", precio: 20 }, { nombre: "Santa Anita centro", precio: 30 }] */
  zonas: [],

  /* Compra mínima a domicilio, en pesos. 0: sin mínimo */
  minimoDomicilio: 0,
};
