"use strict";
/* ==========================================================
   LO QUE MÁS VAS A CAMBIAR ESTÁ AQUÍ
   Precios, sabores, horario y contacto. El resto del sitio
   se actualiza solo a partir de este archivo.
   ========================================================== */
const NEY = {};

NEY.negocio = {
  nombre: "Paletería NEY",
  whatsapp: "523921024214", // con código de país (52), sin espacios ni signos
  telefono: "392 102 4214", // como se muestra en la página
  calle: "Priv. Agua Zarca 20, Ojo de Agua",
  cp: "45600",
  localidad: "Santa Anita",
  estado: "Jal.",
  zonaHoraria: "America/Mexico_City",
};

/* Días: 0 = domingo, 1 = lunes ... 6 = sábado. Horas en formato de 24 h. */
NEY.horario = [
  { texto: "Lunes a viernes", dias: [1, 2, 3, 4, 5], abre: "16:00", cierra: "22:00" },
  { texto: "Sábados y domingos", dias: [6, 0], abre: "12:00", cierra: "22:00" },
];

NEY.categorias = [
  { id: "agua", nombre: "De agua" },
  { id: "leche", nombre: "De leche" },
];

/* Cada sabor usa dos imágenes con el mismo nombre que su id:
   img/paletas/ID.webp y img/miniaturas/ID.webp
   "vitrina" es opcional: si la pones, el sabor sale en grande al inicio. */
NEY.sabores = [
  { id: "mango", nombre: "Mango con chile", precio: 22, categoria: "agua",
    vitrina: { palabra: "MANGO", fondo: "#e8430f", frase: "Mango maduro con su golpe de chile." } },
  { id: "fresa", nombre: "Fresa", precio: 18, categoria: "agua",
    vitrina: { palabra: "FRESA", fondo: "#a80a33", frase: "Fruta en trozos, dulce y muy fría." } },
  { id: "limon", nombre: "Limón", precio: 18, categoria: "agua",
    vitrina: { palabra: "LIMÓN", fondo: "#1f6b32", frase: "Ácido, directo, para el calorón." } },
  { id: "jamaica", nombre: "Jamaica", precio: 18, categoria: "agua",
    vitrina: { palabra: "JAMAICA", fondo: "#4a0626", frase: "Flor de jamaica, intensa y ligera." } },
  { id: "tamarindo", nombre: "Tamarindo", precio: 18, categoria: "agua" },
  { id: "pepino", nombre: "Pepino con limón", precio: 18, categoria: "agua" },

  { id: "coco", nombre: "Coco", precio: 25, categoria: "leche",
    vitrina: { palabra: "COCO", fondo: "#0e6f73", frase: "Cremosa, con coco rallado." } },
  { id: "galleta", nombre: "Galleta", precio: 28, categoria: "leche",
    vitrina: { palabra: "GALLETA", fondo: "#24150f", frase: "Crema con trozos de galleta de chocolate." } },
  { id: "cajeta", nombre: "Cajeta", precio: 25, categoria: "leche" },
  { id: "nuez", nombre: "Nuez", precio: 28, categoria: "leche" },
  { id: "vainilla", nombre: "Vainilla con chocolate", precio: 28, categoria: "leche" },
  { id: "crema", nombre: "Fresas con crema", precio: 28, categoria: "leche" },
];
