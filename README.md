# Paletería NEY

Sitio en HTML, CSS y JavaScript, sin instalar nada. Abre `index.html` con doble clic y funciona.

## Dónde está cada cosa

```
index.html            Estructura de la página
css/
  base.css            Colores, fuentes y reglas generales
  encabezado.css      Logo y navegación
  vitrina.css         Sabores a pantalla completa
  carta.css           Lista de sabores y botones + / −
  visitanos.css       Dirección, horario y contacto
  pedido.css          Barra de abajo y resumen del pedido
js/
  datos.js            PRECIOS, SABORES, HORARIO Y CONTACTO
  pedido.js           Cantidades, total y mensaje de WhatsApp
  vitrina.js          Crea la vitrina deslizable
  carta.js            Crea la lista de sabores
  visitanos.js        Datos del negocio y abierto / cerrado
  app.js              Conecta los botones con el pedido
img/paletas/          Imágenes grandes (440 x 780, WebP sin fondo)
img/miniaturas/       Las mismas, a 132 x 234
fonts/                Anton y Manrope (licencia SIL Open Font)
```

## Cambios comunes

- **Precio, horario o teléfono:** edita `js/datos.js`. Si cambia el teléfono, cámbialo también en el bloque `<noscript>` de `index.html`.
- **Sabor nuevo:** agrega una línea en `NEY.sabores` y guarda dos imágenes con el mismo nombre que su `id`, en `img/paletas/` e `img/miniaturas/`.
- **Destacar un sabor:** agrégale `vitrina` con `palabra`, `fondo` y `frase`. El texto es blanco, así que usa un fondo oscuro o intenso.
- **Colores:** variables al inicio de `css/base.css`.

## Publicar

Sube la carpeta completa a Netlify, Cloudflare Pages, GitHub Pages o tu hosting. Cuando tengas dominio, agrega en `<head>`:

```html
<link rel="canonical" href="https://TU-DOMINIO/">
<meta property="og:url" content="https://TU-DOMINIO/">
<meta property="og:image" content="https://TU-DOMINIO/img/compartir.jpg">
```

`compartir.jpg` (1200 x 630) es la imagen que se ve al compartir el enlace; falta crearla.
