"use strict";
/* ==========================================================
   LO QUE MÁS VAS A CAMBIAR ESTÁ AQUÍ
   Precios, sabores, horario y contacto. El resto del sitio
   se actualiza solo a partir de este archivo.
   ========================================================== */
const NEY = {};

NEY.negocio = {
  nombre: "Paletería Ney",
  sitio: "https://heladosney.com/",
  whatsapp: "523921024214", // con código de país (52), sin espacios ni signos
  telefono: "392 102 4214", // como se muestra en la página
  otrosNombres: ["Ney Paletería & Heladería", "Helados Ney"],
  calle: "Priv. Agua Zarca 20, Ojo de Agua, Santa Anita",
  cp: "45600",
  localidad: "San Pedro Tlaquepaque",
  estado: "Jal.",

  // Pega aquí los enlaces cuando los tengas. Vacíos no se muestran.
  mapa: "https://maps.app.goo.gl/cB2AMsoMi6XiJ5aN9", // enlace "Compartir" de tu ficha en Google Maps
  resenas: "https://search.google.com/local/writereview?placeid=ChIJ06-XQlFTL4QRvy6e7-pnaxY", // para escribir una reseña en tu Perfil de Negocio
  redes: [],   // por ejemplo: ["https://www.facebook.com/...", "https://www.instagram.com/..."]

  zonaHoraria: "America/Mexico_City",
};

/* Días: 0 = domingo, 1 = lunes ... 6 = sábado. Horas en formato de 24 h. */
NEY.horario = [
  { texto: "Lunes a viernes", dias: [1, 2, 3, 4, 5], abre: "16:00", cierra: "22:00" },
  { texto: "Sábados y domingos", dias: [6, 0], abre: "12:00", cierra: "22:00" },
];

/* ==========================================================
   MENÚ Y PRECIOS (en pesos)

   Cada producto usa dos imágenes con el mismo nombre que su id:
   img/productos/ID.webp y img/miniaturas/ID.webp

   precio:   va en el grupo si todos cuestan igual, o en el producto.
   tamanos:  si el precio cambia por tamaño. Sustituye a "precio".
   agregar:  toppings o extras. "precio" es lo que cuesta cada uno.
   quitar:   ingredientes que el cliente puede pedir que no lleve.
   fondo:    color de su franja. El texto se pone claro u oscuro solo.
   agotado:  escribe agotado: true para ocultarlo un tiempo.
   ========================================================== */
const TOPPINGS = ["Coco tostado", "Nuez", "Granola", "Mini kisses", "Almendra",
  "Chispas de colores", "Lunetas de yogurt", "Lunetas de chocolate"];
const INGREDIENTES_LOCOS = ["Jícama", "Pepino", "Salchicha", "Cueritos", "Cacahuates", "Rielitos",
  "Limón", "Sal", "Clamato", "Maggi", "Chile"];

const NIEVE = {
  tamanos: [
    { id: "sencilla", nombre: "Sencilla", precio: 30 },
    { id: "doble", nombre: "Doble", precio: 50 },
    { id: "medio", nombre: "1/2 litro", precio: 65 },
    { id: "litro", nombre: "1 litro", precio: 110 },
  ],
  agregar: { titulo: "Extras", precio: 8, lista: ["Cono", "Canasta", "Chocolate", ...TOPPINGS] },
};
const AGUA = {
  tamanos: [
    { id: "chica", nombre: "Chica", precio: 22 },
    { id: "grande", nombre: "Grande", precio: 33 },
  ],
};

NEY.menu = [
  {
    id: "paletas-de-agua", nombre: "Paletas de agua", icono: "a-mango-chamoy",
    grupos: [
      { nombre: "Paletas de agua", tipo: "Paleta de agua", precio: 25, productos: [
        { id: "a-uva", nombre: "Uva", fondo: "#ffc94a" },
        { id: "a-arrayan", nombre: "Arrayán", fondo: "#1f7a35" },
        { id: "a-guanabana", nombre: "Guanábana", fondo: "#10a3a6" },
        { id: "a-mango-chamoy", nombre: "Mango con chamoy", fondo: "#ff5c9a" },
        { id: "a-pico-gallo", nombre: "Pico de gallo", fondo: "#0b5d4b" },
        { id: "a-guayaba", nombre: "Guayaba", fondo: "#bfe3a0" },
        { id: "a-frutos-rojos", nombre: "Frutos rojos", fondo: "#ffb3c7" },
        { id: "a-chicle", nombre: "Chicle", fondo: "#5a3fd6" },
        { id: "a-fresa", nombre: "Fresa", fondo: "#ffdbe4" },
        { id: "a-limon-panditas", nombre: "Limón con panditas", fondo: "#0e7c5b" },
        { id: "a-coco", nombre: "Coco", fondo: "#2f5bea" },
        { id: "a-nanche", nombre: "Nanche", fondo: "#e8430f" },
        { id: "a-arroz", nombre: "Arroz", fondo: "#a8481f" },
      ] },
    ],
  },
  {
    id: "paletas-de-leche", nombre: "Paletas de leche", icono: "l-oreo",
    grupos: [
      { nombre: "Paletas de leche", tipo: "Paleta de leche", precio: 35, productos: [
        { id: "l-aguacate", nombre: "Aguacate", fondo: "#fbe3a2" },
        { id: "l-yogurt-frutos", nombre: "Yogurt con frutos rojos", fondo: "#8a1f55" },
        { id: "l-nutella", nombre: "Nutella", fondo: "#ffcf8a" },
        { id: "l-fresa", nombre: "Fresa", fondo: "#d3123f" },
        { id: "l-pistache", nombre: "Pistache", fondo: "#f7a8bd" },
        { id: "l-nuez", nombre: "Nuez", fondo: "#0e7c5b" },
        { id: "l-oreo", nombre: "Oreo", fondo: "#2f5bea" },
        { id: "l-pay-limon", nombre: "Pay de limón", fondo: "#1f7a35" },
        { id: "l-vainilla-membrillo", nombre: "Vainilla con membrillo", fondo: "#b5341f" },
        { id: "l-gansito", nombre: "Gansito", fondo: "#ff8fb0" },
        { id: "l-durazno-cereza", nombre: "Durazno con cereza", fondo: "#10a3a6" },
        { id: "l-chemisse", nombre: "Chemisse", fondo: "#8fd6ff" },
        { id: "l-cajeta", nombre: "Cajeta", fondo: "#ffe08a" },
      ] },
      { nombre: "Paletas especiales", tipo: "Paleta especial", precio: 40, productos: [
        { id: "e-cereales", nombre: "Cereales", fondo: "#6a3fd0" },
        { id: "e-fresas-crema", nombre: "Fresas con crema", fondo: "#e0244a" },
      ] },
    ],
  },
  {
    id: "nieves", nombre: "Nieves", icono: "n-fresa",
    grupos: [
      { nombre: "Nieves", tipo: "Nieve", ...NIEVE, productos: [
        { id: "n-gansito", nombre: "Gansito", fondo: "#10a3a6" },
        { id: "n-oreo", nombre: "Oreo", fondo: "#2f5bea" },
        { id: "n-chocochip", nombre: "Chocochip", fondo: "#e8430f" },
        { id: "n-chocolate", nombre: "Chocolate", fondo: "#ffcf8a" },
        { id: "n-nuez", nombre: "Nuez", fondo: "#0e7c5b" },
        { id: "n-fresa", nombre: "Fresa", fondo: "#d3123f" },
        { id: "n-mantequilla", nombre: "Mantequilla", fondo: "#8fd6ff" },
        { id: "n-chicle", nombre: "Chicle", fondo: "#ffd23f" },
        { id: "n-limon", nombre: "Limón", fondo: "#1f7a35" },
        { id: "n-yogurt-arandano", nombre: "Yogurt con arándano", fondo: "#ffe08a" },
        { id: "n-yogurt-natural", nombre: "Yogurt natural", fondo: "#5a3fd6" },
      ] },
    ],
  },
  {
    id: "aguas", nombre: "Aguas frescas", icono: "w-maracuya",
    grupos: [
      { nombre: "Aguas frescas", tipo: "Agua", ...AGUA, productos: [
        { id: "w-horchata-arroz", nombre: "Horchata de arroz", fondo: "#a8481f" },
        { id: "w-horchata-fresa", nombre: "Horchata de fresa", fondo: "#8fd6ff" },
        { id: "w-maracuya", nombre: "Maracuyá", fondo: "#5a2478" },
        { id: "w-lima", nombre: "Lima", fondo: "#1f7a35" },
        { id: "w-pina-alfalfa", nombre: "Piña con alfalfa", fondo: "#ffd23f" },
      ] },
    ],
  },
  {
    id: "snacks", nombre: "Snacks", icono: "s-tostilocos",
    grupos: [
      { nombre: "Snacks", tipo: "", productos: [
        { id: "s-fresas-crema", nombre: "Fresas con crema", fondo: "#2f5bea",
          tamanos: [{ id: "chica", nombre: "Chica", precio: 50 }, { id: "grande", nombre: "Grande", precio: 80 }],
          agregar: { titulo: "Elige tus toppings", precio: 0, lista: TOPPINGS } },
        { id: "s-tostilocos", nombre: "Tostilocos", precio: 70, fondo: "#f04a12",
          quitar: { titulo: "Lleva todo esto. Toca lo que no quieras", lista: INGREDIENTES_LOCOS } },
        { id: "s-papaslocas", nombre: "Papas locas", precio: 80, fondo: "#8fd6ff",
          quitar: { titulo: "Lleva todo esto. Toca lo que no quieras", lista: INGREDIENTES_LOCOS } },
        { id: "s-bionico", nombre: "Biónico", fondo: "#10a3a6",
          tamanos: [{ id: "chico", nombre: "Chico", precio: 60 }, { id: "grande", nombre: "Grande", precio: 100 }],
          quitar: { titulo: "Lleva esta fruta. Toca la que no quieras", lista: ["Papaya", "Melón", "Fresa", "Manzana", "Plátano"] } },
        { id: "s-nachos", nombre: "Nachos", precio: 65, fondo: "#5a3fd6" },
        { id: "s-clamatos", nombre: "Clamatos", precio: 60, fondo: "#ffd23f" },
        { id: "s-papas-doradas", nombre: "Papas doradas", precio: 30, fondo: "#1f7a35",
          quitar: { titulo: "Lleva todo esto. Toca lo que no quieras", lista: ["Limón", "Sal", "Chile", "Maggi"] } },
        { id: "s-frappe", nombre: "Frappé", precio: 30, fondo: "#ffcf8a" },
      ] },
    ],
  },
  {
    id: "minis", nombre: "Minis y congelados", icono: "c-sandwich",
    grupos: [
      { nombre: "Congelados", tipo: "", productos: [
        { id: "c-sandwich", nombre: "Sándwich", precio: 30, fondo: "#ffb21a" },
        { id: "c-sumbanana", nombre: "Sumbanana", precio: 12, fondo: "#ff5c9a" },
        { id: "c-sumbafresa", nombre: "Sumbafresa", precio: 22, fondo: "#bfe3a0" },
        { id: "c-fresas-congeladas", nombre: "Fresas congeladas", precio: 35, fondo: "#8fd6ff" },
      ] },
      { nombre: "Paletas mini de leche", tipo: "Paleta mini de leche", precio: 12, productos: [
        { id: "m-oreo", nombre: "Oreo", fondo: "#2f5bea" },
        { id: "m-vainilla", nombre: "Vainilla", fondo: "#e8430f" },
        { id: "m-fresa", nombre: "Fresa", fondo: "#d3123f" },
      ] },
      { nombre: "Paletas mini de agua", tipo: "Paleta mini de agua", precio: 10, productos: [
        { id: "m-limon", nombre: "Limón", fondo: "#0e7c5b" },
        { id: "m-grosella", nombre: "Grosella", fondo: "#ffb3c7" },
        { id: "m-uva", nombre: "Uva", fondo: "#ffc94a" },
        { id: "m-chicle", nombre: "Chicle", fondo: "#5a3fd6" },
      ] },
    ],
  },
];

/* Lo que sale en grande al entrar. "letras" es el color de la palabra;
   "giro" son los grados que se inclina la imagen; "titulo" es opcional. */
NEY.vitrina = [
  { id: "a-mango-chamoy", palabra: "MANGO", letras: "#ffe1ec", giro: 9, frase: "Paleta de agua, con su golpe de chamoy." },
  { id: "s-fresas-crema", palabra: "FRESAS", letras: "#ffd23f", giro: 4, frase: "Fresas con crema y los toppings que elijas." },
  { id: "l-pistache", palabra: "PISTACHE", letras: "#ffffff", giro: 9, frase: "Paleta de leche, cremosa." },
  { id: "n-chicle", palabra: "NIEVE", titulo: "Nieve de chicle", letras: "#ffffff", giro: 3, frase: "Sencilla, doble o por litro. Hay 11 sabores." },
  { id: "w-maracuya", palabra: "AGUA", titulo: "Agua de maracuyá", letras: "#c79be0", giro: 5, frase: "Chica o grande, bien fría." },
  { id: "s-tostilocos", palabra: "LOCOS", letras: "#ffe1b8", giro: 4, frase: "Tostilocos con todo, o sin lo que no te guste." },
  { id: "l-oreo", palabra: "OREO", letras: "#ffd23f", giro: 9, frase: "Paleta de leche con trozos de galleta." },
];

/* ----- De aquí para abajo no hace falta cambiar nada ----- */

/* Lista plana: cada producto ya con lo que hereda de su grupo */
NEY.productos = NEY.menu.flatMap((cat) => cat.grupos.flatMap((g) => {
  g.productos = g.productos.filter((p) => !p.agotado).map((p) => ({
    tipo: g.tipo, precio: g.precio, tamanos: g.tamanos, agregar: g.agregar, categoria: cat.id, ...p,
  }));
  return g.productos;
}));
NEY.producto = (id) => NEY.productos.find((p) => p.id === id);
NEY.conOpciones = (p) => Boolean(p.tamanos || p.agregar || p.quitar);
NEY.desde = (p) => p.tamanos ? Math.min(...p.tamanos.map((t) => t.precio)) : p.precio;
NEY.textoPrecio = (p) => p.tamanos ? `Desde $${NEY.desde(p)}` : `$${p.precio}`;
NEY.nombreCompleto = (p) => p.tipo ? `${p.tipo}: ${p.nombre}` : p.nombre;

/* Texto claro u oscuro: el que mejor se lea sobre ese fondo (contraste WCAG) */
NEY.textoSobre = (hex) => {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi).map((c) => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luz = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luz + 0.05) > (luz + 0.05) / 0.057 ? "#ffffff" : "#160a10";
};
