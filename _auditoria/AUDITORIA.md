# Mar del Corral — Auditoría final de dirección de arte y calidad

**Fecha:** 10 de diciembre de 2026.

**Rama:** `refinamiento-global`. No se ha subido ni publicado nada. La copia recuperable de la versión anterior está en la etiqueta `copia-antes-refinamiento`.

**Dónde está esta carpeta:** se llama `_auditoria/` y empieza por guion bajo, así que GitHub Pages no la publica aunque la rama llegue a `main`.

---

## 0. En una frase

La dirección de arte es sólida y tiene autoría. La web **todavía no está lista para productoras ni para Awwwards** por dos bloqueos ajenos al código:

- **5 de las 7 películas no se reproducen** fuera del dominio autorizado en Vimeo.
- **El correo de contacto pertenece a un dominio que no existe.**

Resueltos esos dos, quedan pocos puntos concretos, la mayoría de decisión vuestra.

---

## 1. Qué se ha implementado

Solo lo aprobado y los errores funcionales inequívocos. Cada cambio está en su propio commit.

| Commit | Qué cambia | Por qué |
|---|---|---|
| `41a0f98` | **Mirilla 01B pasa a ser la Home.** Se mantienen el cursor ENTER en Syne 800 y la transición a través de las letras. | Decisión aprobada 01. |
| `41a0f98` | **Home → View Films.** Un fotograma de película en la Home lleva a `/work/?film=slug`. La película queda elegida (título, cliente, estado activo) y no se abre. A través de las letras ya se ve View Films con esa película delante. | Decisión aprobada 02. |
| `4443762` | View Films, cuando se ve a través de las letras de la Home, ya no descarga clips de vídeo. | Cada corte de la Home pedía otro clip de 4–5 MB que nadie veía: 25,8 MB en 9 segundos. |
| `4443762` | View Films (escritorio): el cliente y el formato de las películas colgadas a la izquierda quedan sobre el papel. | Se pintaban en negro sobre la foto vecina y no se leían. Afectaba a No es un lugar, Where Dreams y Meet Cycle. |
| `4443762` | About en móvil (hasta 440 px): el nombre baja una línea. | Se montaba sobre el menú en 360 y 390 px. |
| `4443762` | `integrar.py`: cada página pública pide cada módulo y cada hoja de estilo con una huella de su contenido (`?v=…`, mediante un mapa de importación). | GitHub Pages deja que el navegador guarde cada archivo 10 minutos. Tras publicar, un visitante podía mezclar código nuevo y viejo, y eso puede romper una página entera. Los navegadores sin mapa de importación (Safari anterior a 16.4) siguen funcionando, solo que sin esta protección. |
| `9025318` | Inside the Film: el rótulo blanco del cliente ya no asoma en la esquina superior izquierda al abrir. Al llegar por `/work/#slug`, la película se abre en el mismo momento que antes, pero nunca antes de que la rueda haya llegado a ella. | En Safari se veía «MINISTRY OF EQUALITY» suelto sobre la foto al abrir Altius. Era el cliente de otra película. |

Arreglos anteriores, dentro de la integración de la Home:

- **Toque en móvil.** Tocar la Home ya no salta a otra sección distinta de la que se ve. Antes cortaba al plano que había bajo el dedo.
- **Primera visita en Safari.** El nombre se ajustaba con la fuente de reserva y el recorte salía demasiado grande. Ahora se espera a Syne.

---

## 2. Con qué se ha probado, y qué NO

| Entorno | Tipo | Qué cubre |
|---|---|---|
| Chrome sin interfaz (headless) en este Mac | **Navegador real, sin pantalla** | Tamaños de escritorio: 1024×768, 1280×720, 1280×800, 1440×900, 1536×864, 1920×1080 y 2560×1440. Consola, red, memoria, historial, teclado, movimiento reducido, las 7 películas. |
| Chrome con emulación móvil (390×844, 360×780, 430×932, 768×1024) | **Simulación** | Disposición, gestos táctiles sintéticos, user agent de Android. No es un teléfono. |
| Safari 18.6 en macOS, en este Mac | **Navegador real, solo observación** | Solo puedo hacer capturas: no puedo pulsar ni navegar en Safari. Una página temporal recorría sola las secciones en una ventana de 1012×817. **About no llegó a capturarse en Safari.** |
| iPhone / Safari iOS | **No probado** | Faltan las zonas seguras, la barra de direcciones que cambia la altura (afecta a la Mirilla) y el toque real. |
| Android / Chrome real | **No probado** | |
| Firefox | **No probado** | |
| Trackpad real con inercia | **No probado** | Solo eventos de rueda sintéticos. |
| Sonido | **No escuchado** | Verificado por el estado del reproductor de Vimeo (con sonido, en pausa o detenido) y por la ausencia de vídeos sonando al salir. |
| Pantalla completa de Vimeo | **No probada** | El permiso está declarado (`allow="fullscreen"`), pero no lo he ejercitado. |
| Lectores de pantalla | **No probados** | |

---

## 3. Hallazgos

Prioridad: **P0** bloquea la publicación, **P1** antes de publicar, **P2** conviene, **P3** pulido.

### 3.1 Errores funcionales

#### F1 · P0 · Vimeo rechaza 5 de las 7 películas (HTTP 401)

**Qué ocurre:** el reproductor de Vimeo responde 401 a estas películas:

- No es un lugar (`1108198960`)
- Just Ball (`901855925`)
- Meet Cycle (`541007132`)
- The Del Pieros (`832596988`)
- Where Dreams Find Their Way (`1018915740`)

Solo For Hemma (`337510595`) y Altius (`1018918518`) se reproducen.

**Evidencia:**
- El error ocurre desde `localhost` y desde la web publicada `javieroran.github.io`. Lo comprobé cargando el reproductor de cada película dentro de la propia página publicada.
- Captura: `capturas/chrome-meetcycle-vimeo401.jpg`.
- Lo que ve el visitante: pulsa «Play film» y no pasa nada. Hasta 10 segundos después vuelve al clip.

**Causa probable:** la privacidad de inserción de esos vídeos limita los dominios donde se pueden insertar. Probablemente se configuró para la web antigua o para mardelcorral.com. No tengo acceso a la cuenta de Vimeo para confirmarlo.

**Solución:** quien gestione la cuenta de Vimeo debe añadir `javieroran.github.io`, y el dominio definitivo cuando exista, en *Privacidad → Dónde se puede insertar*, en cada uno de los 5 vídeos. **No se arregla desde el código.**

**Mejora propuesta (no implementada):** si el reproductor falla, mostrar al instante un enlace sobrio a la película en vimeo.com en lugar de una espera muda.

**Impacto:** una productora que entre y pulse play verá fallar la mayoría del trabajo.

#### F2 · P0 · `hello@mardelcorral.com` no puede recibir correo

**Qué ocurre:** el dominio `mardelcorral.com` **no está registrado**:

- DNS responde NXDOMAIN.
- whois dice «No match for domain».
- No hay registro MX.

Todo correo a la dirección principal de Contact rebota. Además, cualquiera podría registrar el dominio y recibir el correo dirigido a Mar.

**Origen:** viene así desde la V009 original. No lo introduje yo.

**Solución:** confirmad con Mar qué dirección es la buena. Hay dos caminos:
- registrar el dominio y configurar el correo, o
- sustituirla por una dirección ya confirmada.

**No he cambiado nada ni he propuesto ninguna dirección.**

**Datos aún pendientes en Contact:**
- **Maite Miqueo / MAMMA TEAM:** sin correo, sin teléfono y sin enlace confirmados. Aparece sin contacto.
- **`albert@salveroma.tv`:** solo consta en la página de Contact de Mar. salveroma.tv lista a Albert Soler sin dirección. Conviene confirmarlo.

**Lo que sí está confirmado en salveroma.tv:** `pablo@salveroma.tv` y `oscar@salveroma.tv`.

**Instagram y Vimeo:** los enlaces responden.

#### F3 · P1 · Las direcciones antiguas reproducen la película completa sin que el visitante lo decida

**Qué ocurre:** `/films/<slug>/` redirige a `/work/#slug`. Esa dirección abre la película como si se hubiera pulsado y **empieza la reproducción completa**:
- con sonido si el navegador lo permite;
- en Safari, en silencio y con el botón de sonido.

Afecta a cualquiera que llegue desde un enlace antiguo o compartido.

**Evidencia en Safari, en secuencia:**
1. `capturas/safari-inside-altius-1-llegada.jpg`
2. `capturas/safari-inside-altius-2-negro.jpg`
3. `capturas/safari-inside-altius-3-reproduce-solo.jpg`: «Pause 0:02 / 0:45» sin que nadie haya tocado nada.

**Por qué choca con el brief:** pide «no autoplay de la película completa con sonido» y que la película solo se abra por decisión explícita del visitante.

**No lo he cambiado:** altera una interacción aprobada.

**Propuesta (recomiendo la a):**
- **a)** `/films/<slug>/` lleva a `/work/?film=slug`: la película queda elegida, sin abrir, igual que desde la Home.
- **b)** Se abre la película, pero se queda en «Play film».

#### F4 · P2 · La página 404 es del diseño antiguo

**Qué ocurre:**
- Título «Out of frame».
- Menú en mayúsculas con nombres antiguos: HOME, SELECTED WORK, FRAGILE.
- Firma grande.

Captura: `capturas/chrome-404-diseno-antiguo.jpg`.

**Estado de los enlaces:** funcionan. Es una incoherencia de lenguaje (ver A1). Rehacerla es decisión de diseño.

#### Funciona y está verificado (Chrome headless, escritorio y móvil emulado)

**Navegación e historial:**
- Home → View Films con la película elegida, sin abrir y sin sonido.
- Atrás vuelve a la Home y cierra las letras.
- Adelante y recarga conservan la película elegida.
- Abrir una película desde View Films añade `#slug`, y Atrás la cierra.
- Las direcciones directas de cada sección cargan bien.

**Las 7 películas:**
- Todos los textos (5 cada una).
- Todos los nombres de créditos (25, 33, 62, 38, 20, 25 y 29).
- Todos los momentos y Behind the Film.

**Al salir de una película:** no queda reproductor de Vimeo y no queda ningún vídeo sonando.

**Errores:** 0 errores de consola en todas las páginas públicas, salvo los 401 de Vimeo.

**Enlaces externos:** todos responden 200, salvo lbbonline.com, que bloquea a robots (403). Ese no he podido verificarlo.

**Idioma:** el conmutador EN/ES existe solo en Frágiles. El resto del sitio está en inglés. Lo pulsé, fui a About y volví: la elección se mantiene durante la visita.

**Teclado:**
- En la Home, Tab recorre la firma y las cinco secciones con el foco visible (`capturas/chrome-home-foco-teclado.jpg`).

**Movimiento reducido:**
- La Home no avanza sola.
- View Films no reproduce vídeos.

### 3.2 Problemas de ejecución técnica

#### T1 · P1 · Archive: el menú y la serie se vuelven ilegibles a medias

**Qué ocurre:** el color del menú (negro o blanco) se decide por el **centro** del bloque. Cuando el menú cae entre una foto y el papel, la mitad queda blanco sobre blanco.

Captura: `capturas/safari-archive-menu.jpg`: faltan «Frágiles» y «Contact». Ocurre igual en Chrome, y en la fila de series de abajo.

**Solución:** decidir el color **por cada enlace**. Es el mismo criterio aprobado (negro sobre papel, blanco sobre foto), aplicado con más precisión. Puedo hacerlo si lo confirmáis.

#### T2 · P2 · Inside the Film en Safari: un instante en negro al arrancar Vimeo

**Qué ocurre:** entre el clip y la primera imagen del reproductor, la pantalla queda negra un momento.

Captura: `capturas/safari-inside-altius-2-negro.jpg`.

**Qué no sé:** no lo he medido en Chrome headless, así que no sé si es exclusivo de Safari.

**Solución probable:** mantener el último fotograma del clip hasta que Vimeo pinte el primero.

#### T3 · P2 · Fuentes desde Google Fonts con `display=block`

**Qué ocurre:** con conexiones lentas el texto queda invisible hasta 3 segundos.

**Implicación de privacidad:** cargar fuentes desde Google envía la IP del visitante a Google. En la UE hay sentencias en contra (LG München, 2022).

**Solución:** servir Syne y Libre Caslon desde el propio sitio, en woff2 y con precarga. Es idéntico visualmente.

#### T4 · P2 · Restos de la web antigua todavía publicados

- `/app/*`: código antiguo.
- `_redirects`: solo sirve en Netlify; GitHub Pages lo ignora.
- `/feature-film/`: redirección con meta refresh a `/fragiles/`.

**Solución:** limpiarlos antes de producción, decidiendo qué direcciones antiguas deben seguir respondiendo.

#### T5 · P2 · Las URL absolutas apuntan a `javieroran.github.io`

**Dónde:** las etiquetas `canonical` y `og:image`.

**Cuándo importa:** al pasar al dominio definitivo. Hay que cambiar la constante `SITE` de `integrar.py` y regenerar.

#### T6 · P3 · Frágiles en Safari: una pequeña marca blanca en el borde izquierdo

**Dónde:** abajo a la izquierda, sobre la altura de «Frágiles».

Captura: `capturas/safari-fragiles-marca.jpg`.

**Estado:** no aparece en Chrome con el mismo tamaño de ventana. **Causa sin identificar. Pendiente.**

#### T7 · P3 · Peso a los 10 segundos de carga

| Página | Escritorio | Móvil emulado |
|---|---|---|
| Home | 4,3 MB | 2,4 MB |
| View Films | 5,9 MB (incluye un clip) | 1,5 MB |
| About | 1,8 MB | — |
| Archive | 0,7 MB | — |
| Frágiles | 0,1 MB | — |
| Contact | 0,1 MB | — |

- Memoria JavaScript entre 5 y 6 MB en todas.
- **Es razonable.** Antes del arreglo, la Home superaba los 25 MB.

### 3.3 Incoherencias artísticas

No pido uniformar las secciones: solo señalo lo que parece accidental, no intencionado.

#### A1 · P1 · La 404 no habla el idioma del sitio

**Qué falta:** el menú en Syne 400 en minúsculas, los nombres actuales (View Films, Frágiles) y la Caslon itálica como voz.

**Propuesta:** una 404 breve con el mismo menú y la firma, en el lenguaje del sitio.

#### A2 · P1 · Frágiles: la «g» del título tapa los números de capítulo

**Cuándo:** en pantallas bajas (1280×720 y Safari 1012×817), los números 02–06 quedan blanco sobre blanco.

**Capturas:** `capturas/chrome-fragiles-1280x720.jpg` y `capturas/safari-fragiles-titulo.jpg`.

**Lo que sí funciona:** los números siguen siendo pulsables.

**Propuesta:** con poca altura, subir el título lo que mide su descendente.

#### A3 · P3 · Tamaño de la firma manuscrita según la página

| Página | Tamaño y posición |
|---|---|
| Home | 245×52, arriba a la izquierda |
| View Films | 245×52, abajo |
| Archive | 216×46, abajo |
| Frágiles | 245×52, arriba |
| Contact | 187×40, arriba |
| About | Sin firma arriba: la firma es la primera palabra de su línea y arriba hay «Mar del Corral» en Syne 800 |

La posición distinta parece composición de cada sección. Los **tres tamaños distintos** (245, 216 y 187) no parecen intencionados. **Pregunta, no error.**

#### A4 · P3 · Título y tarjeta para compartir de Frágiles en inglés

**Qué ocurre:** el título de la página y la tarjeta dicen «Fragile — A Feature Film», mientras la página y la película se llaman *Frágiles*.

**Qué hay que confirmar:** si es el título internacional aprobado.

#### A5 · P3 · Contact hacia 1000 px de ancho

**Qué ocurre:** «MAMMA TEAM» parte en dos líneas y el pie llega justo al borde inferior.

Captura: `capturas/safari-contact.jpg`.

### 3.4 Oportunidades de refinamiento (no implementadas)

1. Estado de error de Vimeo con enlace a la película (ver F1).
2. Color del menú de Archive por enlace (ver T1).
3. Fuentes servidas desde el propio sitio (ver T3).
4. Mantener el último fotograma al arrancar la película (ver T2).
5. **Propuesta creativa: corte en raccord Home → View Films.** El fotograma por el que se entra a través de las letras aterriza exactamente en el sitio y el tamaño que ocupa en View Films. Sería un raccord de montaje de verdad: la misma imagen cruza de una sala a otra.
6. **Propuesta creativa: final de película.** Cuando una película termina, el título de la siguiente aparece ya compuesto en la página, como un cartón de cierre. Invita a seguir explorando sin abrir nada solo.
7. **Propuesta creativa: anotaciones manuscritas en Behind the Film.** Notas de Mar con su propia letra (necesita material suyo), en el mismo lenguaje que la firma.

### 3.5 Elementos que deben preservarse intactos

**Home (Mirilla 01B):**
- La palabra recortada que deja ver la sección de detrás.
- La etiqueta ENTER en Syne 800 que sigue a la mano y descansa junto a la palabra.
- El contador 01/40.
- La transición a través de las letras.

**View Films (Pliegos):**
- Títulos en Caslon itálica que salen del borde de la foto.
- Cliente en Syne 800.
- Formato de la película.
- La rueda de películas.

**Inside the Film:**
- El movimiento de entrada aprobado.
- Los códigos de tiempo.
- Behind the Film.
- Los créditos completos.
- La salida sin sonido residual.

**El resto de secciones:**
- **About:** «The Line», toda la biografía como una sola línea de Caslon.
- **Archive:** «Muro», con su regla de color: negro sobre papel, blanco sobre foto.
- **Frágiles:** «Raccord», página negra, sin imágenes, con capítulos.
- **Contact:** «Contraportada», el correo enorme en Caslon itálica.

**Lenguaje común:**
- El par Syne y Libre Caslon.
- La firma.
- El tono editorial.

---

## 4. Comparación con los laboratorios aprobados

Las páginas públicas se generan desde los laboratorios con `integrar.py`, así que no pueden derivar por separado. Comparé cada sección con su laboratorio en Chrome, a 1440×900 y con movimiento reducido.

| Sección | Resultado |
|---|---|
| View Films | Captura idéntica píxel a píxel. |
| About | Captura idéntica píxel a píxel. |
| Archive | Captura idéntica píxel a píxel. |
| Frágiles | Captura idéntica píxel a píxel. |
| Contact | Diferencia solo en el fotograma del vídeo de la foto. |

**Texto visible:** la misma longitud en las cinco.

**No se ha recuperado ninguna versión anterior ni ninguna solución descartada.**

---

## 5. Compatibilidad

| | Home | View Films | Inside | About | Archive | Frágiles | Contact |
|---|---|---|---|---|---|---|---|
| Chrome, escritorio 1024–2560 | ✓ | ✓ | ✓ (2/7 reproducen, F1) | ✓ | ✓ (T1) | ✓ (A2 en pantallas bajas) | ✓ |
| Chrome, móvil emulado | ✓ | ✓ | ✓ | ✓ tras el arreglo | ✓ | ✓ | ✓ |
| Safari 18.6 macOS (observado) | ✓ | ✓ | F3, T2 | **no capturado** | T1 | A2, T6 | A5 |
| iPhone, Android, Firefox | sin probar | | | | | | |

---

## 6. Veredicto al nivel de Locomotive, Active Theory, Studio Freight e Immersive Garden

**Dónde está a ese nivel:**
- La idea de cada sala.
- La tipografía como imagen: la Mirilla, la línea de About, la contraportada.
- La contención: no hay efectos gratuitos.
- Una voz reconocible, entre lo editorial y el cine independiente, cercana a Downtown NY.

Es más personal que la media de sitios premiados de directores.

**Dónde está por debajo:**
1. **Fiabilidad.** Que la mayoría de las películas no se reproduzcan y que el correo no exista descalifica la web ante una productora. Es lo primero que comprobarán.
2. **Carga.** No hay una coreografía de entrada diseñada. Con conexión lenta, el texto bloqueado por las fuentes deja pantallas vacías.
3. **Pruebas en dispositivos reales.** Sin iPhone ni Android reales no se puede afirmar nada sobre la Mirilla en móvil, que es la pieza firma.
4. **Acabado en los márgenes.** Quedan la 404 antigua, los restos de la web anterior, el menú ilegible en Archive y el choque título/números en Frágiles. Son los detalles que un jurado de Awwwards mira.

**¿Lista para productoras internacionales?** Todavía no. Lo estará en cuanto se resuelvan F1 y F2, y F3 si queréis respetar el brief al pie de la letra.

**¿Lista para Awwwards?** Tampoco todavía. Con F1–F3, T1, A1 y A2 resueltos y una pasada en iPhone y Android reales, la candidatura a Site of the Day sería seria. El concepto y la tipografía ya están a ese nivel.

---

## 7. Decisiones que os corresponden

1. Vimeo: añadir los dominios autorizados en los 5 vídeos (lo hace quien gestione la cuenta).
2. Correo y dominio de contacto (F2), y el contacto de MAMMA TEAM y de Albert Soler.
3. Direcciones antiguas `/films/<slug>/` (F3): opción a o b.
4. Color del menú de Archive por enlace (T1).
5. Título de Frágiles frente a los números en pantallas bajas (A2).
6. Nueva 404 (A1).
7. Fuentes servidas desde el propio sitio (T3).
8. Limpieza de `/app/`, `_redirects` y `/feature-film/` (T4).
9. Una prueba en iPhone y Android reales. Puedo guiarla, pero alguien tiene que tener el teléfono en la mano.
