"use strict";
/* ==========================================================
   LO QUE MÁS VAS A CAMBIAR ESTÁ AQUÍ
   Precios, sabores, horario y contacto. El resto del sitio
   se actualiza solo a partir de este archivo.
   ========================================================== */
const NEY = {};

NEY.negocio = {
  nombre: "Helados Ney",
  sitio: "https://heladosney.com/",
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

   fondo:   color del sabor en toda la página. Elige uno que contraste
            con la paleta; el texto se pone claro u oscuro solo.
   vitrina: opcional. Si la pones, el sabor sale en grande al inicio.
            "letras" es el color de la palabra gigante. */
NEY.sabores = [
  { id: "mango", nombre: "Mango con chile", precio: 22, categoria: "agua", fondo: "#f04a12",
    vitrina: { palabra: "MANGO", letras: "#ffe9dc", frase: "Mango maduro con su golpe de chile." } },
  { id: "fresa", nombre: "Fresa", precio: 18, categoria: "agua", fondo: "#ffb3c7",
    vitrina: { palabra: "FRESA", letras: "#ffffff", frase: "Fruta en trozos, dulce y muy fría." } },
  { id: "limon", nombre: "Limón", precio: 18, categoria: "agua", fondo: "#1f7a35",
    vitrina: { palabra: "LIMÓN", letras: "#0d4d1d", frase: "Ácido, directo, para el calorón." } },
  { id: "jamaica", nombre: "Jamaica", precio: 18, categoria: "agua", fondo: "#ff5c9a",
    vitrina: { palabra: "JAMAICA", letras: "#ffe1ec", frase: "Flor de jamaica, intensa y ligera." } },
  { id: "tamarindo", nombre: "Tamarindo", precio: 18, categoria: "agua", fondo: "#ffb21a" },
  { id: "pepino", nombre: "Pepino con limón", precio: 18, categoria: "agua", fondo: "#0b5d4b" },

  { id: "coco", nombre: "Coco", precio: 25, categoria: "leche", fondo: "#10a3a6",
    vitrina: { palabra: "COCO", letras: "#07585c", frase: "Cremosa, con coco rallado." } },
  { id: "galleta", nombre: "Galleta", precio: 28, categoria: "leche", fondo: "#2f5bea",
    vitrina: { palabra: "GALLETA", letras: "#ffd23f", frase: "Crema con trozos de galleta de chocolate." } },
  { id: "cajeta", nombre: "Cajeta", precio: 25, categoria: "leche", fondo: "#ffdc5c" },
  { id: "nuez", nombre: "Nuez", precio: 28, categoria: "leche", fondo: "#0e7c5b" },
  { id: "vainilla", nombre: "Vainilla con chocolate", precio: 28, categoria: "leche", fondo: "#8fd6ff" },
  { id: "crema", nombre: "Fresas con crema", precio: 28, categoria: "leche", fondo: "#d3123f" },
];

/* Texto claro u oscuro: el que mejor se lea sobre ese fondo (contraste WCAG) */
NEY.textoSobre = (hex) => {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi).map((c) => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luz = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luz + 0.05) > (luz + 0.05) / 0.057 ? "#ffffff" : "#160a10";
};
