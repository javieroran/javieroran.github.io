# MDC · V012 (sobre la V009) — registro de cambios

Base: **V009 original** (la versión publicada en Netlify). La carpeta `MDC-V009-Revision` no se ha tocado.
Nada se ha publicado.

Para verla en local, abre Terminal en esta carpeta y ejecuta `python3 -m http.server 8000`; después abre http://localhost:8000.
(Hay que entrar por `localhost`, no abriendo el `index.html` con doble clic.)

---

## 01 · Home — firma manuscrita ✅
- **Antes:** la firma se dibujaba en grande y se quedaba en el centro. Además se veía completa un instante antes de empezar a dibujarse.
- **Ahora:** aparece la fotografía → la firma se escribe desde cero en su tamaño grande → al terminar, se reduce y se desplaza (1,25 s) hasta la esquina superior izquierda.
- **Posición final:** la misma que la firma pequeña de About (izquierda 3,2 %, arriba 8 %, ancho 36 %; 62 % en móvil). Comprobado al píxel: Home y About dan exactamente 46 / 72 / 518 px en una pantalla de 1440 × 900.
- **Comprobado:** la firma está oculta hasta que empieza a escribirse, sin saltos al pasar del dibujo a la imagen y con un movimiento continuo hasta su sitio. Escritorio y móvil.
- **Decisión a revisar:** como en la V009, la escritura se reproduce **una vez por sesión**. Las siguientes veces que se entra en Home, la firma ya aparece en su posición pequeña. El texto «Director & Writer» se queda donde estaba, porque el briefing no decía nada sobre él.

## 02 · Selected Work — fondo blanco y vídeo con hover ✅
- Fondo completamente blanco. Firma, menú, textos y «Madrid / Worldwide» en negro.
- Se han eliminado los vídeos a sangre del fondo, junto con su botón de pausa, que ya no controlaba nada.
- Se mantienen la composición, los tamaños relativos, la profundidad (opacidades) y el scroll circular del carrusel.
- Al pasar el cursor sobre el **fotograma activo**, su vídeo se reproduce dentro del propio fotograma, sin sonido y con el mismo encuadre (`object-fit: cover`). Al retirar el cursor vuelve suavemente la imagen fija (fundido de 0,45 s).
- **Sin pantallas negras:** el vídeo del fotograma activo se precarga y solo se muestra cuando ya tiene imagen. El fondo del fotograma es blanco, nunca negro.
- No hay controles, botones ni textos como «View Film». También se ha quitado el «PLAY ↗» que aparecía en móvil.

## 03 · Selected Work — jerarquía tipográfica ✅
- Cliente en pequeño y título en grande, igual que en la V008 («ADIDAS × COMMON GOAL» pequeño, «Just Ball» grande). Se usan los nombres y clientes originales de `data/films.json`.
- **Entrada en la película:** el fotograma crece de forma continua hasta ocupar la pantalla. A la vez, el título viaja desde su posición en el carrusel hasta el título grande de la película, y el cliente hasta el subtítulo pequeño. Los textos nunca desaparecen ni pasan por el centro.
- **Es reversible:** al volver a Selected Work (desde el menú o con el botón Atrás del navegador), se hace el recorrido inverso hasta el fotograma activo.
- Si se entra mientras el vídeo del hover está sonando, la transición arranca desde ese fotograma del vídeo y funde con la imagen fija.
- **Nota:** en algunas fichas el cliente está escrito de otra forma que en el carrusel (por ejemplo, «Adidas / U.S. Soccer Foundation» frente a «ADIDAS × COMMON GOAL»). No he cambiado ningún texto: durante la transición los dos se funden. Si queréis que coincidan, decidme cuál es el bueno.

## 04 · Selected Work — microinteracciones ✅
Solo las aprobadas (valores del prototipo Lab 14):
- ampliación sutil de la imagen dentro del fotograma (escala 1,025; 0,3 s);
- desplazamiento sincronizado de 5 px del título;
- vídeo dentro del fotograma.

Sin efectos magnéticos, deformaciones, subrayados ni indicadores.

## 05 · Menú — peso tipográfico ✅
- Se han eliminado todos los subrayados, tanto al pasar el cursor como en la sección activa.
- Peso normal 400; al pasar el cursor sube suavemente a 700. La sección activa se queda en 700.
- Cada elemento reserva el ancho de su versión en negrita, así que **los elementos vecinos no se mueven**. Comprobado por medición en Home, Selected Work, Frágiles, About y Contacto: 0 px de desplazamiento.

## 06 · No es un lugar — bordes negros ✅
- **Causa:** estaban **dentro del archivo** `selected.webp` (200 px negros a cada lado), no los generaba el CSS. El vídeo `ambient.mp4` no los tiene.
- **Solución:** nueva imagen `selected-sin-bordes.webp`, que es el mismo fotograma recortado exactamente por el borde de la foto (1595 × 1126). No se ha deformado ni sustituido nada. El archivo original sigue en la carpeta.
- Se usa en el carrusel, el hover, la transición de entrada, la ficha de la película y el final circular.
- La película completa que se reproduce desde Vimeo trae sus propias bandas laterales de origen. Eso no se ha tocado.

## 07 · Inside the film — Behind the Film ✅
- La V009 no tiene el titular grande de la V010, así que no ha habido nada que quitar. Se mantiene «Behind the Film» discreto, centrado abajo y con la flecha debajo, y los créditos abajo a la derecha. Comprobado en escritorio y móvil.
- Se mantienen el recorrido circular, el vídeo y la navegación con scroll.
- **Ajuste necesario:** el final circular de cada película mostraba el carrusel antiguo, oscuro. Ahora es blanco, con la firma negra y el mismo pie de foto que Selected Work, para que al llegar no haya un salto de oscuro a blanco.

## 08 · Frágiles — movimiento de los textos ✅
- **Hallazgo:** al analizar `MDC-Lab-15-Typographic-Choreography.html`, el código de la **variante A — Original** es idéntico línea a línea al de la V009 (mismo JavaScript, mismo HTML y mismo CSS). El menú del prototipo para cambiar a B o C solo afectaba a esas variantes. Como esta versión parte de la V009, el movimiento de las frases ya es exactamente el de la variante A y no se ha tocado.
- **Tipografía incorrecta durante la carga:** se precargan Inter Tight y Libre Caslon en todas las páginas (`<link rel="preload">`). Las fuentes pasan de `font-display: swap` a `block`, y Frágiles no se muestra hasta que sus tipografías están listas. Así ya no aparece Georgia ni Arial un instante.
- About no se ha tocado.

## 09 · Contacto — Maite ⏳ pendiente
- No he encontrado el correo de Maite Miqueo en ningún material: una versión antigua de Contacto decía literalmente «Email to confirm». **Hace falta que me paséis la dirección.** En cuanto la tenga, se añade como enlace `mailto:`, con el mismo estilo que los correos de ROMA.

---

## Archivos tocados
`app/site.js`, `app/work.js`, `app/home.js`, `app/inside.js`, `app/direct.js` (nuevo), `app/pages.css`, `app/inside.css`, `app/base.css`, `data/films.json`, los 12 `index.html` (solo precarga de fuentes y ruta de la imagen sin bordes), `media/films/no-es-un-lugar/selected-sin-bordes.webp` (nuevo).
Todos los bloques nuevos de CSS están marcados con `V012`.

## Comprobaciones
- Navegador Chromium, escritorio (1440 × 900) y móvil (375 × 812).
- Siete películas: entrada desde el carrusel sin errores en consola y sin capas olvidadas. La salida desde el menú, con Atrás y por el final circular funciona.
- No he podido medir la fluidez real (fotogramas por segundo) en Safari ni en un iPhone. Conviene que alguien lo mire en vuestros dispositivos.

---

# Propuesta 02 — acabado "nivel awards" (rama `propuesta-02`)

1. **Vídeos de hover ligeros.** Clips de 12 s a la resolución original (8 s en The Del Pieros) en `media/films/*/hover.mp4`: For Hemma 6,5 → 2,2 MB · Just Ball 6,5 → 2,5 MB · Meet Cycle 6,3 → 2,8 MB · The Del Pieros 11 → 4,3 MB. Los originales `ambient.mp4` siguen en la carpeta. Con el carrusel parado, el vídeo arranca en unos 30 ms.
2. **Vista previa al compartir.** Todas las páginas llevan título, descripción, imagen 1200 × 630 y enlace canónico. Hay dos tarjetas nuevas: `site-card.jpg` (foto del metro con la firma y DIRECTOR & WRITER) y `fragiles-card.jpg` (Fragile en Caslon). Las películas usan sus imágenes de `media/social`. Las direcciones apuntan a `https://javieroran.github.io`: cuando haya dominio propio, hay que cambiarlas.
3. **Icono de pestaña y de iPhone** a partir del trazo «¡M» de la firma.
4. **Página 404 propia:** «Out of frame / Fuera de plano», con la firma, el menú y un enlace a Selected Work.
5. **Acabado tipográfico:** kerning activado, párrafos sin palabras sueltas al final (`text-wrap: pretty`), puntuación colgante (solo en Safari) y números de ancho fijo en los contadores.
6. **Imágenes que llegan tarde aparecen con un fundido suave** (0,7 s) en lugar de aparecer de golpe.
7. **Home:** el título de la pestaña pasa a «Mar del Corral — Director & Writer», con el nombre primero.

---

# Propuesta 03 — arquitectónica y editorial (rama `propuesta-03`)

1. **La firma no se mueve.** Selected Work y todas las películas comparten una única firma fija, arriba a la izquierda. Cuando el fotograma crece hasta convertirse en la película, la firma se queda exactamente donde estaba: negra sobre el papel blanco y clara sobre la imagen (se invierte sola, como el menú). Pulsarla lleva a Home.
2. **Sistema tipográfico.** Los títulos de las películas van siempre en Libre Caslon itálica: en el carrusel, durante la transición y en la ficha. Así, lo que crece es la misma letra. Los clientes, los números y las etiquetas van en Inter Tight pequeña, en mayúsculas y con mucho espaciado, como los rótulos de un plano de arquitectura. No se ha añadido ninguna fuente nueva: todas son de licencia libre (OFL).
3. **Ficha de película más editorial.** El título es monumental (hasta 184 px), en blanco limpio en lugar del color invertido. Encima lleva una línea de índice («002 —— 007») y debajo, el cliente en versalitas espaciadas.
4. **Frágiles se construye como About.** Cada línea de texto sube desde su propia máscara, con un pequeño desplazamiento lateral, y se asienta escalonada al llegar a cada capítulo. También ocurre al entrar en la página. Si se cambia de idioma, se rehace sin duplicarse.
5. **Contacto cierra con dos manos que se buscan.** La foto del pescador se sustituye por la de las dos siluetas que se tienden la mano a contraluz (archivo `home-44`, en varias resoluciones).

**Pendiente de vosotros:**
- el correo de Maite;
- en «Where Dreams Find Their Way», la ficha titula «Volkswagen» y el carrusel «Where Dreams Find Their Way». Decidme cuál es el título bueno y lo igualo, como lo de Adidas.

**Comprobado** a 1440 × 900 y 375 × 812: las siete películas entran y salen sin errores en consola y sin capas olvidadas.

## Contenido
- **No es un lugar:** créditos completos (25), repartidos en cinco pantallas con la misma composición que el resto de películas.
- **Volkswagen:** la película se titula «Simple. More. Joy.» en el carrusel, en la ficha, en la pestaña y en la vista previa al compartir. Cliente: Volkswagen Bank. La dirección sigue siendo `/films/where-dreams-find-their-way/`.

---

# Calidad de imagen (rama `calidad-imagen`, desde `main`)

Los clips que se reproducen dentro del fotograma de Selected Work (y con los que arranca la transición hacia la película) pasan a 1080p, cortados de las versiones 1080p de cada película. Son exactamente los mismos planos y momentos que antes: cada clip se ha localizado fotograma a fotograma dentro de su versión original.

| Película | Antes | Ahora | Momento en el original |
|---|---|---|---|
| For Hemma | 960 × 408 | 1920 × 816 | 1:17.5, 12 s |
| Just Ball | 1052 × 720 | 1572 × 1080 | 0:17.0, 12 s |
| Meet Cycle | 1280 × 720 | 1920 × 1080 | montaje de 4 planos (0:00 · 0:17.7 · 0:26 · 0:31), 12 s |
| The Del Pieros | 960 × 664 | 1562 × 1080 | 0:18, 8 s |
| No es un lugar | 960 × 678 | 1528 × 1080 | 0:34, 12 s (antes 15,8 s) |
| Simple. More. Joy. | 1034 × 720 | 1550 × 1080 | 0:30.1, 12 s (antes 20,4 s) |
| Altius | — | sin cambios (ya era 1080p) | |

- Archivos nuevos: `media/films/*/clip-1080.mp4` (4–6 MB, H.264, sin sonido, sin bandas negras). Los `hover.mp4` y `ambient.mp4` anteriores siguen en la carpeta.
- `data/films.json` apunta a los clips nuevos.
- `app/work.js`: los clips solo se descargan en dispositivos con cursor (los únicos que los reproducen). En el móvil ya no se precarga ningún vídeo en Selected Work.
- La portada de cada película ya era una foto fija nítida (2048 px); no cambia.

## Índice giratorio en Selected Work (idea de Mar)

- A la izquierda del fotograma, sobre el papel blanco, se ven siempre **los siete títulos**, en Caslon itálica. El activo ocupa el sitio del título de siempre, alineado con el fotograma; los demás esperan arriba y abajo, más pequeños y atenuados.
- **Títulos y fotogramas giran juntos**, con el mismo movimiento y la misma inercia: no son dos animaciones sincronizadas, es un solo tambor. La lista es circular, como el carrusel.
- **Clic en un título** → el carrusel gira hasta él por el camino más corto (como mucho 3 posiciones, unos 0,5 s). Clic en el título activo → entra en la película.
- El cliente o el premio (por ejemplo «Vimeo Staff Pick») aparece solo sobre el título activo, al llegar.
- **El título y el fotograma son un solo objeto:** al pasar el cursor por cualquiera de los dos, el clip se reproduce, la imagen se amplía un poco y el título se desplaza 5 px, como antes.
- **La transición hacia la película sale del título del índice**, y al volver, el título regresa a su sitio en la lista.
- **Móvil:** los títulos van en una línea bajo el fotograma; el activo grande y los siguientes a su derecha, desvaneciéndose. Tocar un título gira el carrusel.
- **Accesibilidad:** el índice es una lista real de enlaces: se recorre con el teclado (Intro en un título gira hasta él; en el activo, abre la película) y la leen los lectores de pantalla. Los fotogramas ya no reciben el foco, para no duplicar enlaces.
- Archivos: `app/work.js`, `app/direct.js`, `app/pages.css`.
