# Paletería Ney (heladosney.com)

Sitio en HTML, CSS y JavaScript, sin instalar nada. Abre `index.html` con doble clic y funciona.

## Dónde está cada cosa

```
index.html            Estructura de la página y textos para Google
css/
  base.css            Colores de marca, fuentes, efecto vidrio
  encabezado.css      Logo y "Abierto"
  vitrina.css         Destacados a pantalla completa
  carta.css           Pestañas y franjas de productos
  opciones.css        Hoja para elegir tamaño y toppings
  formas.css          Reparto local, apps y app propia
  visitanos.css       Dirección, horario y contacto
  horario.css         Letrero de abierto y paleta de tiempo
  preguntas.css       Preguntas frecuentes
  pedido.css          Congelador de vidrio y resumen del pedido
js/
  datos.js            MENÚ, PRECIOS, HORARIO Y CONTACTO
  pedido.js           Renglones, total y mensaje de WhatsApp
  vitrina.js          Crea los destacados
  carta.js            Crea las pestañas y las franjas
  opciones.js         Tamaños, toppings y "sin..."
  visitanos.js        Contacto y ficha para Google
  horario.js          Abierto / cerrado y cuánto falta
  formas.js           Reparto animado, apps y demostración de la app
  app.js              Conecta los botones con el pedido
img/productos/        Una imagen por producto (WebP sin fondo)
img/miniaturas/       Las mismas en chico
img/reparto/          Moto, local, casa, mochila y bolsa
img/vitrina/          Los destacados en grande
img/logo/             Logotipo en vector (SVG) e iconos
img/compartir.jpg     Imagen que sale al compartir el enlace
fonts/                Anton y Manrope (licencia SIL Open Font)
```

## Cambios comunes

- **Precio:** en `js/datos.js`. Si es de paletas o de nieve, cámbialo también en "Preguntas" de `index.html`.
- **Se acabó un producto:** escribe `agotado: true` en su línea de `js/datos.js` y desaparece. Bórralo para que vuelva.
- **Producto nuevo:** agrega una línea en su grupo y guarda dos imágenes con el mismo nombre que su `id`, en `img/productos/` e `img/miniaturas/`.
- **Destacados del inicio:** lista `NEY.vitrina`. Su imagen grande va en `img/vitrina/`.
- **Horario, teléfono o dirección:** en `js/datos.js` y también en `index.html` (Visítanos, Preguntas y la ficha `id="ficha"`).
- **Rappi, DiDi Food y Uber Eats:** pega el enlace de tu tienda en `apps` de `js/datos.js`. Para usar sus iconos oficiales, guárdalos cuadrados en `img/apps/` como `rappi.png`, `didi-food.png` y `uber-eats.png`; aparecen solos.
- **Texto de la "i":** es `info` en cada producto de `js/datos.js`.
- **Redes sociales:** pega los enlaces en `redes` de `js/datos.js`.
- **Colores de marca:** al inicio de `css/base.css`. El color de cada producto es su `fondo`.
- **Compartir una categoría:** `heladosney.com/#nieves`, `#snacks`, `#aguas`, `#minis`, `#paletas-de-agua` o `#paletas-de-leche`.

## Publicar en Vercel

1. Entra a tu cuenta y arrastra `heladosney.zip` a https://vercel.com/drop. Nombre del proyecto: `heladosney`.
2. En el proyecto: Settings > Domains > Add Existing. Agrega `heladosney.com` y `www.heladosney.com`.
3. Deja `heladosney.com` como principal y `www` redirigiendo hacia él. Así está configurado el sitio.
4. Copia los registros A y CNAME que muestre Vercel al DNS de donde compraste el dominio.
5. Da de alta el sitio en Google Search Console y envía `https://heladosney.com/sitemap.xml`.

Para actualizar: abre el proyecto en Vercel y arrastra ahí la carpeta completa. No uses vercel.com/drop otra vez, porque crea un proyecto nuevo.

`vercel.json` define la memoria del navegador: las imágenes se guardan un día. Si cambias una foto y quieres que se vea al instante, ponle otro nombre.

## Iconos

Todos los archivos `favicon`, `apple-touch-icon` y `safari-pinned-tab.svg` deben quedarse en la raíz, junto a `index.html`. Los de Android están en `img/logo/`.
