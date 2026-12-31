# Helados Ney (heladosney.com)

Sitio en HTML, CSS y JavaScript, sin instalar nada. Abre `index.html` con doble clic y funciona.

## Dónde está cada cosa

```
index.html            Estructura de la página
css/
  base.css            Colores de marca, fuentes, efecto vidrio
  encabezado.css      Logo y navegación
  vitrina.css         Sabores a pantalla completa
  carta.css           Franjas de color por sabor y botones + / −
  visitanos.css       Dirección, horario y contacto
  horario.css         Letrero de abierto y paleta de tiempo
  pedido.css          Congelador de vidrio y resumen del pedido
js/
  datos.js            PRECIOS, SABORES, HORARIO Y CONTACTO
  pedido.js           Cantidades, total y mensaje de WhatsApp
  vitrina.js          Crea la vitrina deslizable
  carta.js            Crea las franjas de sabores
  visitanos.js        Contacto y ficha para Google
  horario.js          Abierto / cerrado y cuánto falta
  app.js              Conecta los botones con el pedido
img/logo/             Logotipo en vector (SVG) e iconos para el celular
img/compartir.jpg     Imagen que sale al compartir el enlace
img/paletas/          Imágenes grandes (440 x 780, WebP sin fondo)
img/miniaturas/       Las mismas, a 132 x 234
fonts/                Anton y Manrope (licencia SIL Open Font)
```

## Cambios comunes

- **Precio, horario o teléfono:** edita `js/datos.js`. Si cambia el teléfono, cámbialo también en el bloque `<noscript>` de `index.html`.
- **Sabor nuevo:** agrega una línea en `NEY.sabores` y guarda dos imágenes con el mismo nombre que su `id`, en `img/paletas/` e `img/miniaturas/`.
- **Destacar un sabor:** agrégale `vitrina` con `palabra`, `letras` (color de la palabra) y `frase`.
- **Color de un sabor:** cambia su `fondo` en `js/datos.js`. El texto se pone claro u oscuro solo.
- **Colores de marca:** variables al inicio de `css/base.css`.
- **Más o menos vidrio:** clase `.vidrio` en `css/base.css`. Se usa solo en tres lugares; conviene no agregarla en más.

## Publicar en heladosney.com

1. Sube el contenido de esta carpeta a Cloudflare Pages, Netlify o tu hosting, con `index.html` en la raíz.
2. Conecta ahí el dominio `heladosney.com` y activa HTTPS.
3. Da de alta el sitio en Google Search Console y envía `https://heladosney.com/sitemap.xml`.

El dominio ya está puesto en `index.html`, `js/datos.js`, `robots.txt` y `sitemap.xml`.
