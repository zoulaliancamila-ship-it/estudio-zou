# Estudio Zou — portfolio

Sitio de 5 páginas de Camila Zoulalian, diseño y desarrollo web.

## Páginas

| Archivo | Qué tiene |
| --- | --- |
| `index.html` (Inicio) | Hero con galería de proyectos, proyecto destacado (Kodland) y cierre "Estudio Zou" |
| `sobre-mi.html` | Quién soy (polaroids) y Cómo trabajo (óvalo) |
| `proyectos.html` | Proyectos con video y testimonios de clientes |
| `servicios.html` | Servicios y preguntas frecuentes |
| `contacto.html` | Medios de contacto: Instagram y mail |

Todas comparten la misma navbar y el footer. El contacto tiene su propia página; en la navbar aparece como botón. Cada página termina con un enlace a la siguiente.

La guía de entrega para clientes es un proyecto aparte (`estudio-zou-entrega`).

## Proyectos de muestra (`demos/`)

Tres webs completas, con marcas ficticias, que muestran cómo me adapto a distintos rubros. Se publican junto con el portfolio, por ejemplo en `estudiozou.netlify.app/demos/altura-cafe/`.

| Carpeta | Rubro | Páginas |
| --- | --- | --- |
| `demos/altura-cafe/` | Cafetería de especialidad | inicio, café en grano, receta, carta, visitanos |
| `demos/lindero-propiedades/` | Inmobiliaria high ticket | inicio, propiedades, cómo trabajamos, vender |
| `demos/senal-agencia/` | Agencia de marketing | inicio, servicios, casos, diagnóstico, contacto |

Cada una es un sitio independiente, con su propio `index.html`, `pages/`, `scss/`, `css/styles.css` y `js/main.js`. Si cambiás su SCSS, compilalo desde la carpeta de esa demo con `npm run build:css`.

En `proyectos.html` cada demo se muestra con una captura de página completa (`images/demos/`) que se desplaza al pasar el mouse, o sola en el celular cuando la tarjeta aparece en pantalla. Altura también aparece en la galería del hero del inicio (`images/demos/altura-cafe-portada.jpg`).

El inicio tiene que llamarse `index.html`: es el archivo que abre el hosting cuando alguien entra a la dirección de la web.

## Estilos

Las tipografías están en `fonts/` (archivos propios del sitio, no se cargan de Google Fonts): League Gothic para títulos, Yellowtail para el nombre, Source Code Pro, Space Grotesk y Space Mono. Todas con licencia SIL Open Font License.

Los estilos se escriben en `scss/` y se compilan a un solo `css/styles.css`, que trae únicamente las clases que usan las páginas.

```
scss/
  main.scss        punto de entrada
  abstracts/       variables, funciones y mixins (no generan CSS)
  base/            variables CSS, reset, tipografía y animaciones
  components/      piezas que se repiten: etiqueta, ventana, botón, link, encabezado de página, siguiente página
  layout/          navbar, secciones y footer
  pages/           una carpeta por página
    inicio/        hero y galería, destacado, cierre
    sobre-mi/      about, cómo trabajo
    proyectos/     proyectos, clientes
    servicios/     servicios, FAQs
    contacto/      contacto
  utilities/       accesibilidad (menos movimiento)
```

Para compilar:

```
npm install
npm run build:css     # una vez
npm run watch:css     # mientras editás
```

## Publicar

Netlify publica la carpeta tal cual (no hace falta comando de build, porque `css/styles.css` ya está compilado). Las carpetas `scss/` y `node_modules/` no hacen falta en el sitio publicado, pero `scss/` conviene dejarla en el repositorio.
