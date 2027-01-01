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
  resenas:
    "https://search.google.com/local/writereview?placeid=ChIJ06-XQlFTL4QRvy6e7-pnaxY", // para escribir una reseña en tu Perfil de Negocio
  /* Apps de reparto.
     enlace: la dirección de tu tienda. Con enlace, el botón la abre; sin él,
             explica cómo buscarte.
     logo:   guarda en img/apps/ el icono oficial que te da cada app, cuadrado y con
             este mismo nombre, y aparece solo. Mientras no esté, sale la ilustración. */
  apps: [
    {
      nombre: "Rappi",
      enlace:
        "https://www.rappi.com.mx/restaurantes/delivery/722216-paleteria-ney?utm_source=app&utm_medium=dee-plink&utm_campaign=share",
      logo: "img/apps/rappi.png",
      dibujo: "mochila",
      color: "#ffd23f",
    },
    {
      nombre: "DiDi Food",
      enlace: "https://oia.didiglobal.com/dlp/33S8HP",
      logo: "img/apps/didi-food.png",
      dibujo: "moto",
      color: "#8fd6ff",
    },
    {
      nombre: "Uber Eats",
      enlace: "",
      logo: "img/apps/uber-eats.png",
      dibujo: "bolsa",
      color: "#bfe3a0",
    },
  ],
  redes: [], // por ejemplo: ["https://www.facebook.com/...", "https://www.instagram.com/..."]

  zonaHoraria: "America/Mexico_City",
};

/* Días: 0 = domingo, 1 = lunes ... 6 = sábado. Horas en formato de 24 h. */
NEY.horario = [
  {
    texto: "Lunes a viernes",
    dias: [1, 2, 3, 4, 5],
    abre: "16:00",
    cierra: "22:00",
  },
  { texto: "Sábados y domingos", dias: [6, 0], abre: "12:00", cierra: "22:00" },
];

/* ==========================================================
   MENÚ Y PRECIOS (en pesos)

   Cada producto usa dos imágenes con el mismo nombre que su id:
   img/productos/ID.webp y img/miniaturas/ID.webp

   info:     lo que dice la ficha que se abre con la "i".
   ficha:    datos de la ficha que comparte todo el grupo.
   precio:   va en el grupo si todos cuestan igual, o en el producto.
   tamanos:  si el precio cambia por tamaño. Sustituye a "precio".
             "bolas" dice cuántas lleva; cada una puede ser de otro sabor.
   agregar:  toppings o extras. "precio" es lo que cuesta cada uno.
   quitar:   ingredientes que el cliente puede pedir que no lleve.
   fondo:    color de su franja. El texto se pone claro u oscuro solo.
   agotado:  escribe agotado: true para ocultarlo un tiempo.
   ========================================================== */
const TOPPINGS = [
  "Coco tostado",
  "Nuez",
  "Granola",
  "Mini kisses",
  "Almendra",
  "Chispas de colores",
  "Lunetas de yogurt",
  "Lunetas de chocolate",
];
const INGREDIENTES_LOCOS = [
  "Jícama",
  "Pepino",
  "Salchicha",
  "Cueritos",
  "Cacahuates",
  "Rielitos",
  "Limón",
  "Sal",
  "Clamato",
  "Maggi",
  "Chile",
];

const NIEVE = {
  tamanos: [
    { id: "sencilla", nombre: "Sencilla", precio: 30, bolas: 2 },
    { id: "doble", nombre: "Doble", precio: 50, bolas: 3 },
    { id: "medio", nombre: "1/2 litro", precio: 65 },
    { id: "litro", nombre: "1 litro", precio: 110 },
  ],
  // "servir" se elige aparte: la nieve va en vaso; cono o canasta se cobran como extra
  agregar: {
    titulo: "Extras",
    precio: 8,
    servir: ["Cono", "Canasta"],
    lista: ["Cono", "Canasta", "Chocolate", ...TOPPINGS],
  },
  nota: "Sencilla lleva 2 bolas y doble lleva 3. Puedes combinar sabores.",
  ficha: ["2 o 3 bolas, en vaso", "Cono o canasta +$8"],
};
const AGUA = {
  tamanos: [
    { id: "chica", nombre: "Chica", precio: 22 },
    { id: "grande", nombre: "Grande", precio: 33 },
  ],
  ficha: ["Chica o grande"],
};

NEY.menu = [
  {
    id: "paletas-de-agua",
    nombre: "Paletas de agua",
    icono: "a-mango-chamoy",
    grupos: [
      {
        nombre: "Paletas de agua",
        tipo: "Paleta de agua",
        precio: 25,
        ficha: ["Paleta individual, base de agua"],
        productos: [
          {
            id: "a-uva",
            nombre: "Uva",
            info: "Hielo sabor uva, dulce y muy refrescante.",
            fondo: "#ffc94a",
          },
          {
            id: "a-arrayan",
            nombre: "Arrayán",
            info: "Fruta típica de Jalisco: ácida, aromática y con mucho carácter.",
            fondo: "#1f7a35",
          },
          {
            id: "a-guanabana",
            nombre: "Guanábana",
            info: "Pulpa blanca, dulce con un toque ácido.",
            fondo: "#10a3a6",
          },
          {
            id: "a-mango-chamoy",
            nombre: "Mango con chamoy",
            info: "Mango dulce con chamoy: dulce, ácida y con un poquito de picor.",
            fondo: "#ff5c9a",
          },
          {
            id: "a-pico-gallo",
            nombre: "Pico de gallo",
            info: "Mezcla de frutas con chile, como el pico de gallo de la calle.",
            fondo: "#0b5d4b",
          },
          {
            id: "a-guayaba",
            nombre: "Guayaba",
            info: "Guayaba perfumada y dulce.",
            fondo: "#bfe3a0",
          },
          {
            id: "a-frutos-rojos",
            nombre: "Frutos rojos",
            info: "Mezcla de frutos rojos, entre dulce y ácida.",
            fondo: "#ffb3c7",
          },
          {
            id: "a-chicle",
            nombre: "Chicle",
            info: "Sabor a chicle, la favorita de los niños.",
            fondo: "#5a3fd6",
          },
          {
            id: "a-fresa",
            nombre: "Fresa",
            info: "Fresa dulce y fresca.",
            fondo: "#ffdbe4",
          },
          {
            id: "a-limon-panditas",
            nombre: "Limón con panditas",
            info: "Limón ácido con gomitas de panditas adentro.",
            fondo: "#0e7c5b",
          },
          {
            id: "a-coco",
            nombre: "Coco",
            info: "Coco fresco, suave y tropical.",
            fondo: "#2f5bea",
          },
          {
            id: "a-nanche",
            nombre: "Nanche",
            info: "Fruta amarilla de sabor intenso, muy mexicana.",
            fondo: "#e8430f",
          },
          {
            id: "a-arroz",
            nombre: "Arroz",
            info: "Sabor a arroz con canela, como el postre de casa.",
            fondo: "#a8481f",
          },
        ],
      },
    ],
  },
  {
    id: "paletas-de-leche",
    nombre: "Paletas de leche",
    icono: "l-oreo",
    grupos: [
      {
        nombre: "Paletas de leche",
        tipo: "Paleta de leche",
        precio: 35,
        ficha: ["Paleta individual, base de leche"],
        productos: [
          {
            id: "l-aguacate",
            nombre: "Aguacate",
            info: "Aguacate cremoso y suave. Si no la has probado, sorprende.",
            fondo: "#fbe3a2",
          },
          {
            id: "l-yogurt-frutos",
            nombre: "Yogurt con frutos rojos",
            info: "Yogurt cremoso con frutos rojos.",
            fondo: "#8a1f55",
          },
          {
            id: "l-nutella",
            nombre: "Nutella",
            info: "Cremosa, con sabor a chocolate y avellana.",
            fondo: "#ffcf8a",
          },
          {
            id: "l-fresa",
            nombre: "Fresa",
            info: "Fresa con leche, cremosa y dulce.",
            fondo: "#d3123f",
          },
          {
            id: "l-pistache",
            nombre: "Pistache",
            info: "Cremosa, con el sabor tostado del pistache.",
            fondo: "#f7a8bd",
          },
          {
            id: "l-nuez",
            nombre: "Nuez",
            info: "Cremosa, con sabor a nuez.",
            fondo: "#0e7c5b",
          },
          {
            id: "l-oreo",
            nombre: "Oreo",
            info: "Crema con trozos de galleta de chocolate.",
            fondo: "#2f5bea",
          },
          {
            id: "l-pay-limon",
            nombre: "Pay de limón",
            info: "Como una rebanada de pay de limón, pero en paleta.",
            fondo: "#1f7a35",
          },
          {
            id: "l-vainilla-membrillo",
            nombre: "Vainilla con membrillo",
            info: "Vainilla cremosa con dulce de membrillo.",
            fondo: "#b5341f",
          },
          {
            id: "l-gansito",
            nombre: "Gansito",
            info: "Inspirada en el pastelito: crema, fresa y chocolate.",
            fondo: "#ff8fb0",
          },
          {
            id: "l-durazno-cereza",
            nombre: "Durazno con cereza",
            info: "Durazno cremoso con cereza.",
            fondo: "#10a3a6",
          },
          {
            id: "l-chemisse",
            nombre: "Chemisse",
            info: "Combinación cremosa de fresa y vainilla.",
            fondo: "#8fd6ff",
          },
          {
            id: "l-cajeta",
            nombre: "Cajeta",
            info: "Cremosa, con sabor a cajeta.",
            fondo: "#ffe08a",
          },
        ],
      },
      {
        nombre: "Paletas especiales",
        tipo: "Paleta especial",
        precio: 40,
        ficha: ["Paleta individual"],
        productos: [
          {
            id: "e-cereales",
            nombre: "Cereales",
            info: "Paleta de crema con cereal de colores.",
            fondo: "#6a3fd0",
          },
          {
            id: "e-fresas-crema",
            nombre: "Fresas con crema",
            info: "Las fresas con crema de siempre, en paleta.",
            fondo: "#e0244a",
          },
        ],
      },
    ],
  },
  {
    id: "nieves",
    nombre: "Nieves",
    icono: "n-fresa",
    grupos: [
      {
        nombre: "Nieves",
        tipo: "Nieve",
        ...NIEVE,
        productos: [
          {
            id: "n-gansito",
            nombre: "Gansito",
            info: "Crema, fresa y chocolate, como el pastelito.",
            fondo: "#10a3a6",
          },
          {
            id: "n-oreo",
            nombre: "Oreo",
            info: "Crema con galleta de chocolate.",
            fondo: "#2f5bea",
          },
          {
            id: "n-chocochip",
            nombre: "Chocochip",
            info: "Nieve de vainilla con chispas de chocolate.",
            fondo: "#e8430f",
          },
          {
            id: "n-chocolate",
            nombre: "Chocolate",
            info: "Chocolate intenso y cremoso.",
            fondo: "#ffcf8a",
          },
          {
            id: "n-nuez",
            nombre: "Nuez",
            info: "Cremosa, con sabor a nuez.",
            fondo: "#0e7c5b",
          },
          {
            id: "n-fresa",
            nombre: "Fresa",
            info: "Fresa cremosa y dulce.",
            fondo: "#d3123f",
          },
          {
            id: "n-mantequilla",
            nombre: "Mantequilla",
            info: "Dulce, suave y muy cremosa.",
            fondo: "#8fd6ff",
          },
          {
            id: "n-chicle",
            nombre: "Chicle",
            info: "Sabor a chicle, de colores.",
            fondo: "#ffd23f",
          },
          {
            id: "n-limon",
            nombre: "Limón",
            info: "Limón fresco y ácido.",
            fondo: "#1f7a35",
          },
          {
            id: "n-yogurt-arandano",
            nombre: "Yogurt con arándano",
            info: "Yogurt con arándano, dulce y ligeramente ácida.",
            fondo: "#ffe08a",
          },
          {
            id: "n-yogurt-natural",
            nombre: "Yogurt natural",
            info: "Yogurt natural, suave y fresca. Combina con todo.",
            fondo: "#5a3fd6",
          },
        ],
      },
    ],
  },
  {
    id: "aguas",
    nombre: "Aguas frescas",
    icono: "w-maracuya",
    grupos: [
      {
        nombre: "Aguas frescas",
        tipo: "Agua",
        ...AGUA,
        productos: [
          {
            id: "w-horchata-arroz",
            nombre: "Horchata de arroz",
            info: "La clásica de arroz, dulce y con aroma a canela.",
            fondo: "#a8481f",
          },
          {
            id: "w-horchata-fresa",
            nombre: "Horchata de fresa",
            info: "Horchata con fresa, suave y dulce.",
            fondo: "#8fd6ff",
          },
          {
            id: "w-maracuya",
            nombre: "Maracuyá",
            info: "Maracuyá, ácida y tropical.",
            fondo: "#5a2478",
          },
          {
            id: "w-lima",
            nombre: "Lima",
            info: "Lima, ligera y muy refrescante.",
            fondo: "#1f7a35",
          },
          {
            id: "w-pina-alfalfa",
            nombre: "Piña con alfalfa",
            info: "Piña con alfalfa, fresca y verde.",
            fondo: "#ffd23f",
          },
        ],
      },
    ],
  },
  {
    id: "snacks",
    nombre: "Snacks",
    icono: "s-tostilocos",
    grupos: [
      {
        nombre: "Snacks",
        tipo: "",
        productos: [
          {
            id: "s-fresas-crema",
            nombre: "Fresas con crema",
            info: "Fresas bañadas en crema. Les agregas los toppings que quieras.",
            fondo: "#2f5bea",
            tamanos: [
              { id: "chica", nombre: "Chica", precio: 50 },
              { id: "grande", nombre: "Grande", precio: 80 },
            ],
            ficha: ["Chica o grande", "Cada topping +$8"],
            agregar: {
              titulo: "Elige tus toppings",
              precio: 8,
              lista: TOPPINGS,
            },
          },
          {
            id: "s-tostilocos",
            nombre: "Tostilocos",
            info: "Botana preparada con fruta, verdura, cueritos, cacahuates y salsas.",
            precio: 70,
            fondo: "#f04a12",
            quitar: {
              titulo: "Lleva todo esto. Toca lo que no quieras",
              lista: INGREDIENTES_LOCOS,
            },
          },
          {
            id: "s-papaslocas",
            nombre: "Papas locas",
            info: "Papas preparadas con fruta, verdura, cueritos, cacahuates y salsas.",
            precio: 80,
            fondo: "#8fd6ff",
            quitar: {
              titulo: "Lleva todo esto. Toca lo que no quieras",
              lista: INGREDIENTES_LOCOS,
            },
          },
          {
            id: "s-bionico",
            nombre: "Biónico",
            info: "Fruta picada con crema: papaya, melón, fresa, manzana y plátano.",
            fondo: "#10a3a6",
            tamanos: [
              { id: "chico", nombre: "Chico", precio: 60 },
              { id: "grande", nombre: "Grande", precio: 100 },
            ],
            quitar: {
              titulo: "Lleva esta fruta. Toca la que no quieras",
              lista: ["Papaya", "Melón", "Fresa", "Manzana", "Plátano"],
            },
          },
          {
            id: "s-nachos",
            nombre: "Nachos",
            info: "Totopos con queso.",
            precio: 65,
            fondo: "#5a3fd6",
          },
          {
            id: "s-clamatos",
            nombre: "Clamatos",
            info: "Clamato preparado, bien frío.",
            precio: 60,
            fondo: "#ffd23f",
          },
          {
            id: "s-papas-doradas",
            nombre: "Papas doradas",
            info: "Papas doradas con limón, sal, chile y Maggi.",
            precio: 30,
            fondo: "#1f7a35",
            quitar: {
              titulo: "Lleva todo esto. Toca lo que no quieras",
              lista: ["Limón", "Sal", "Chile", "Maggi"],
            },
          },
          {
            id: "s-frappe",
            nombre: "Frappé",
            info: "Bebida fría y cremosa.",
            precio: 30,
            fondo: "#ffcf8a",
          },
        ],
      },
    ],
  },
  {
    id: "minis",
    nombre: "Minis y congelados",
    icono: "c-sandwich",
    grupos: [
      {
        nombre: "Congelados",
        tipo: "",
        productos: [
          {
            id: "c-sandwich",
            nombre: "Sándwich",
            info: "Nieve entre dos galletas.",
            precio: 30,
            fondo: "#ffb21a",
          },
          {
            id: "c-sumbanana",
            nombre: "Sumbanana",
            info: "Plátano congelado con chocolate, en palito.",
            precio: 12,
            fondo: "#ff5c9a",
          },
          {
            id: "c-sumbafresa",
            nombre: "Sumbafresa",
            info: "Fresas congeladas con chocolate, en palito.",
            precio: 22,
            fondo: "#bfe3a0",
          },
          {
            id: "c-fresas-congeladas",
            nombre: "Fresas congeladas",
            info: "Vaso de fresas congeladas.",
            precio: 35,
            fondo: "#8fd6ff",
          },
        ],
      },
      {
        nombre: "Paletas mini de leche",
        tipo: "Paleta mini de leche",
        precio: 12,
        ficha: ["Paleta mini, base de leche"],
        productos: [
          {
            id: "m-oreo",
            nombre: "Oreo",
            info: "La de galleta, en tamaño mini.",
            fondo: "#2f5bea",
          },
          {
            id: "m-vainilla",
            nombre: "Vainilla",
            info: "Vainilla cremosa, en tamaño mini.",
            fondo: "#e8430f",
          },
          {
            id: "m-fresa",
            nombre: "Fresa",
            info: "Fresa con leche, en tamaño mini.",
            fondo: "#d3123f",
          },
        ],
      },
      {
        nombre: "Paletas mini de agua",
        tipo: "Paleta mini de agua",
        precio: 10,
        ficha: ["Paleta mini, base de agua"],
        productos: [
          {
            id: "m-limon",
            nombre: "Limón",
            info: "Limón fresco, en tamaño mini.",
            fondo: "#0e7c5b",
          },
          {
            id: "m-grosella",
            nombre: "Grosella",
            info: "Grosella dulce, en tamaño mini.",
            fondo: "#ffb3c7",
          },
          {
            id: "m-uva",
            nombre: "Uva",
            info: "Uva, en tamaño mini.",
            fondo: "#ffc94a",
          },
          {
            id: "m-chicle",
            nombre: "Chicle",
            info: "Sabor a chicle, en tamaño mini.",
            fondo: "#5a3fd6",
          },
        ],
      },
    ],
  },
];

/* Lo que sale en grande al entrar. "letras" es el color de la palabra;
   "giro" son los grados que se inclina la imagen; "titulo" es opcional. */
NEY.vitrina = [
  {
    id: "a-mango-chamoy",
    palabra: "MANGO",
    letras: "#ffe1ec",
    giro: 9,
    frase: "Paleta de agua, con su golpe de chamoy.",
  },
  {
    id: "s-fresas-crema",
    palabra: "FRESAS",
    letras: "#ffd23f",
    giro: 4,
    frase: "Fresas con crema y los toppings que elijas.",
  },
  {
    id: "l-pistache",
    palabra: "PISTACHE",
    letras: "#ffffff",
    giro: 9,
    frase: "Paleta de leche, cremosa.",
  },
  {
    id: "n-chicle",
    palabra: "NIEVE",
    titulo: "Nieve de chicle",
    letras: "#ffffff",
    giro: 3,
    frase: "Sencilla, doble o por litro. Hay 11 sabores.",
  },
  {
    id: "w-maracuya",
    palabra: "AGUA",
    titulo: "Agua de maracuyá",
    letras: "#c79be0",
    giro: 5,
    frase: "Chica o grande, bien fría.",
  },
  {
    id: "s-tostilocos",
    palabra: "LOCOS",
    letras: "#ffe1b8",
    giro: 4,
    frase: "Tostilocos con todo, o sin lo que no te guste.",
  },
  {
    id: "l-oreo",
    palabra: "OREO",
    letras: "#ffd23f",
    giro: 9,
    frase: "Paleta de leche con trozos de galleta.",
  },
];

/* ----- De aquí para abajo no hace falta cambiar nada ----- */

/* Lista plana: cada producto ya con lo que hereda de su grupo */
NEY.productos = NEY.menu.flatMap((cat) =>
  cat.grupos.flatMap((g) => {
    g.productos = g.productos
      .filter((p) => !p.agotado)
      .map((p) => ({
        tipo: g.tipo,
        precio: g.precio,
        tamanos: g.tamanos,
        agregar: g.agregar,
        ficha: g.ficha || [],
        categoria: cat.id,
        grupo: g.nombre,
        ...p,
      }));
    return g.productos;
  }),
);
NEY.producto = (id) => NEY.productos.find((p) => p.id === id);
NEY.conOpciones = (p) => Boolean(p.tamanos || p.agregar || p.quitar);
NEY.saboresDe = (p) => NEY.productos.filter((x) => x.grupo === p.grupo);
NEY.desde = (p) =>
  p.tamanos ? Math.min(...p.tamanos.map((t) => t.precio)) : p.precio;
NEY.textoPrecio = (p) =>
  p.tamanos ? `Desde $${NEY.desde(p)}` : `$${p.precio}`;
NEY.nombreCompleto = (p) => (p.tipo ? `${p.tipo}: ${p.nombre}` : p.nombre);

/* Texto claro u oscuro: el que mejor se lea sobre ese fondo (contraste WCAG) */
NEY.textoSobre = (hex) => {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi).map((c) => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luz = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luz + 0.05) > (luz + 0.05) / 0.057 ? "#ffffff" : "#160a10";
};

NEY.especiales = [{ fecha: "2027-01-01", motivo: "Año Nuevo" }];
