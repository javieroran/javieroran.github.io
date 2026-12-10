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

## Actualización — segunda pasada (refinamientos aprobados)

Hecho en `refinamiento-global`, en commits separados. **No se ha subido ni publicado nada.**

### Resuelto

| Hallazgo | Commit | Qué se ha hecho | Cómo se ha comprobado |
|---|---|---|---|
| T1 · Menú de Archive | `6e08339` | Cada enlace del menú, cada mitad de la firma y cada nombre de serie eligen su tinta según lo que tienen debajo (negro sobre la pared, blanco sobre foto oscura). | Chrome: nunca blanco sobre la pared en 1012×817, 1440×900 y 390×844. **Safari: pendiente.** |
| A2 · Título de Frágiles sobre los números | `6e08339` | Los títulos grandes apoyados abajo suben lo justo para que su descendente quede a 10 px de los números. En los demás tamaños no se mueve nada. | Chrome, varias alturas de ventana. |
| T6 · Marca blanca de Frágiles en Safari | `6e08339` | **Causa:** el pie de la «F» itálica sobresalía de su caja y Safari no repintaba esa parte. **Arreglo:** las cajas de los títulos itálicos grandes contienen ahora toda su tinta, sin mover ninguna letra (posiciones verificadas al subpíxel). | Chrome. **Falta confirmarlo en Safari**, que es donde ocurría. |
| T2 · Instante negro antes de Vimeo | `6e08339` | El clip sigue en pantalla mientras se prepara la película. La película entra fundida sobre él y solo después el fondo pasa a negro. | Chrome. **Safari: pendiente.** |
| F3 · Direcciones directas de películas | `6e08339` | `/work/#slug` y `/films/<slug>/` abren la experiencia de la película y esperan en «Play film» (vuestra opción b). Desde la Home se entra siempre a View Films con la película elegida, sin abrirla. Desde View Films, pulsar una película sigue abriéndola y reproduciéndola. | Chrome: las 7 direcciones antiguas llegan a su película y no reproducen nada. |
| Vimeo sin poder reproducir | `6e08339` | **Estado de error nuevo:** si en 9 segundos el reproductor no está listo, «Play film» deja paso a una línea discreta («The film can’t play here just now») y a «Watch on Vimeo». Si el reproductor se recupera más tarde, «Play film» vuelve. Hace falta esperar porque Vimeo no avisa: cuando bloquea un vídeo por dominio, su reproductor no da error, simplemente no llega a estar listo. | Chrome, con las 5 películas bloqueadas hoy. No he comprobado si «Watch on Vimeo» abre esas películas en vimeo.com: depende de la privacidad que tengan allí. |
| T3 · Fuentes | `b215c9b` | Syne y Libre Caslon se sirven desde el propio sitio (`assets/fonts/`). Son los mismos archivos, los mismos pesos y el mismo modo de carga que se pedían a Google. Ninguna visita pide nada a Google. | Capturas idénticas píxel a píxel con las de Google en Home, View Films, About, Archive y Frágiles, escritorio y móvil emulado. |
| A1 / F4 · 404 | `b215c9b` | Nueva 404 en el lenguaje actual: papel, «Out of frame» en Caslon itálica saliéndose del encuadre, firma, menú y enlace a View Films. Usa solo palabras que ya existían. No se indexa. | Chrome, escritorio y móvil emulado. GitHub Pages la sirve como `/404.html`; el servidor local de pruebas no, así que la he probado abriendo esa dirección directamente. |
| A5 · Contact en anchos intermedios | `b215c9b` | De 761 a 1179 px, el colofón va en dos pisos, para que MAMMA TEAM no se parta. En ventanas bajas, el correo grande se reduce lo justo para no tocar el colofón. | Chrome de 761 a 2560 px y 390 px: nada se parte ni se solapa, y la separación mínima es de 15 px. |
| T4 · Restos de la web anterior | `6eb8c0c` | Fuera `/app/`, `anton.woff2` y su licencia, `hemma-title.png` y `_redirects`. Las páginas `/films/<slug>/` se conservan, porque View Films lee de ellas textos y créditos y sus direcciones pueden estar compartidas. Ya no piden el código ni las fuentes antiguas y conservan sus etiquetas para compartir. `/feature-film/` sigue llevando a Frágiles. | Contenido leído idéntico antes y después: 7 películas, 5 textos cada una, todos los créditos. Responden sin errores todas las direcciones de la V009: `/`, `/work/`, `/about/`, `/contact/`, `/fragiles/`, `/feature-film/` y las siete `/films/<slug>/`. |

**Sin tocar, como pedisteis:**
- los vídeos;
- los permisos de Vimeo;
- el dominio y el correo;
- los datos de contacto;
- el cartón de cierre y las anotaciones manuscritas de Treatment.

### Exploraciones, para vuestra valoración (no integradas)

**01 — Raccord Home / View Films** (`363f012`). Dos laboratorios sobre 01B, que sigue intacto en la Home y en `labs/downtown/enter/1b/` para comparar.

En los dos:
- el fotograma de una película baja exactamente a la posición y la escala que tiene esa película en View Films, que ya espera detrás de las letras;
- las letras de Mirilla viajan dentro de la imagen;
- al aterrizar se ve, a través de las letras, el propio fotograma de View Films, y la imagen se funde en él; con ella desaparecen las letras;
- «Atrás» deshace el mismo movimiento;
- fotografías y cartones entran como hoy.

Es la entrada a Inside the Film al revés: allí un fotograma crece hasta llenar la sala; aquí la sala entera se recoge en su fotograma.

- `labs/downtown/enter/1b-r1/` · **A través y en su sitio.** Las letras se abren como hoy y la imagen baja con ellas abiertas. Es la versión más visible de las letras, y también la más cargada a mitad del movimiento.
- `labs/downtown/enter/1b-r2/` · **Retroceso.** Las letras conservan el tamaño del nombre y toda la imagen retrocede con ellas. Es la más limpia y precisa. **Es mi recomendación.**

Comprobado en Chrome, grabando fotograma a fotograma (escritorio 1440×900 y móvil emulado 390×844), a la ida y a la vuelta. En móvil, donde la Home muestra la imagen entera sobre negro, el negro se cierra mientras la imagen cubre su fotograma.

**No probado** en Safari, iPhone ni Android. El movimiento dibuja la imagen en un lienzo a cada fotograma y hay que verlo en un iPhone real antes de decidir.

**02 — La firma** (`a50f4f1`). Un tablero en `labs/downtown/firma/` que carga cada página publicada a escala y marca dónde está la firma, en 1440, 1024 y 390 px, y las superpone todas.

**Conclusión:** las diferencias están justificadas y conviene conservarlas. Forman cuatro familias:
- **Portadas** (Home, Frágiles): arriba, grande, escrita al llegar.
- **Páginas de imagen** (View Films, Archive): al pie, como una copia firmada.
- **Páginas de papel** (Contact, 404): membrete pequeño.
- **About:** la primera palabra de su línea.

La única diferencia que se lee como fallo es que en Archive la firma es un 12 % más pequeña que en View Films, en la misma esquina. Propongo igualarla. **No está aplicado: espera vuestra aprobación.**

Hacer viajar la firma en las transiciones la convertiría en un elemento de navegación y competiría con el raccord, así que no lo propongo.

### Pendiente

- **F1 · Vimeo:** 5 de las 7 películas siguen bloqueadas por dominio. Lo gestionáis vosotros. Mientras tanto, se ve el estado de error nuevo en lugar de una pantalla que no responde.
- **F2 · Correo y dominio:** lo gestionáis vosotros. Sigue sin confirmar `albert@salveroma.tv`. El correo de Maite Miqueo (maite@mammateam.com) ya está en Contact desde el 10 de diciembre de 2026.
- **T5 · URL absolutas** hacia `javieroran.github.io`: cambiar `SITE` en `integrar.py` cuando haya dominio definitivo.
- **`CAMBIOS-V012.md` está publicado.** Es un registro interno de cambios y se sirve en `/CAMBIOS-V012.md` y `/CAMBIOS-V012.html`. No lo he borrado: decidid si debe salir del sitio o pasar a una carpeta con guion bajo.
- **A3 · Firma en Archive:** propuesta de la exploración 02.
- **A4 · Título y tarjeta para compartir de Frágiles en inglés:** sin cambios.

### Límites de esta segunda pasada

- Todo lo anterior se ha comprobado en **Chrome sin interfaz** (navegador real) y en **emulación móvil** (simulación).
- **Nada de esta pasada se ha visto todavía en Safari.** Los cambios que nacían de Safari (T2, T6 y la tinta de Archive) necesitan esa confirmación.
- Siguen sin probarse: iPhone, Android y Firefox reales, trackpad con inercia, sonido escuchado, pantalla completa de Vimeo y lectores de pantalla.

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
- **Maite Miqueo / MAMMA TEAM:** correo maite@mammateam.com, añadido el 10 de diciembre de 2026. MAMMA TEAM sigue sin web confirmada.
- **`albert@salveroma.tv`:** solo consta en la página de Contact de Mar. salveroma.tv lista a Albert Soler sin dirección. Conviene confirmarlo.

**Lo que sí está confirmado en salveroma.tv:** `pablo@salveroma.tv` y `oscar@salveroma.tv`.

**Instagram y Vimeo:** los enlaces responden.

#### F3 · P1 · Las direcciones antiguas reproducen la película completa sin que el visitante lo decida

> **Resuelto en `6e08339`** (opción b, a vuestra elección): ver la actualización al principio.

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

> **Resuelto en `b215c9b`.**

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

> **Resuelto en `6e08339`.** Falta verlo en Safari.

**Qué ocurre:** el color del menú (negro o blanco) se decide por el **centro** del bloque. Cuando el menú cae entre una foto y el papel, la mitad queda blanco sobre blanco.

Captura: `capturas/safari-archive-menu.jpg`: faltan «Frágiles» y «Contact». Ocurre igual en Chrome, y en la fila de series de abajo.

**Solución:** decidir el color **por cada enlace**. Es el mismo criterio aprobado (negro sobre papel, blanco sobre foto), aplicado con más precisión. Puedo hacerlo si lo confirmáis.

#### T2 · P2 · Inside the Film en Safari: un instante en negro al arrancar Vimeo

> **Resuelto en `6e08339`.** Falta verlo en Safari.

**Qué ocurre:** entre el clip y la primera imagen del reproductor, la pantalla queda negra un momento.

Captura: `capturas/safari-inside-altius-2-negro.jpg`.

**Qué no sé:** no lo he medido en Chrome headless, así que no sé si es exclusivo de Safari.

**Solución probable:** mantener el último fotograma del clip hasta que Vimeo pinte el primero.

#### T3 · P2 · Fuentes desde Google Fonts con `display=block`

> **Resuelto en `b215c9b`.**

**Qué ocurre:** con conexiones lentas el texto queda invisible hasta 3 segundos.

**Implicación de privacidad:** cargar fuentes desde Google envía la IP del visitante a Google. En la UE hay sentencias en contra (LG München, 2022).

**Solución:** servir Syne y Libre Caslon desde el propio sitio, en woff2 y con precarga. Es idéntico visualmente.

#### T4 · P2 · Restos de la web antigua todavía publicados

> **Resuelto en `6eb8c0c`.**

- `/app/*`: código antiguo.
- `_redirects`: solo sirve en Netlify; GitHub Pages lo ignora.
- `/feature-film/`: redirección con meta refresh a `/fragiles/`.

**Solución:** limpiarlos antes de producción, decidiendo qué direcciones antiguas deben seguir respondiendo.

#### T5 · P2 · Las URL absolutas apuntan a `javieroran.github.io`

**Dónde:** las etiquetas `canonical` y `og:image`.

**Cuándo importa:** al pasar al dominio definitivo. Hay que cambiar la constante `SITE` de `integrar.py` y regenerar.

#### T6 · P3 · Frágiles en Safari: una pequeña marca blanca en el borde izquierdo

> **Causa identificada y corregida en `6e08339`.** Falta verlo en Safari.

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

> **Resuelto en `b215c9b`.**

**Qué falta:** el menú en Syne 400 en minúsculas, los nombres actuales (View Films, Frágiles) y la Caslon itálica como voz.

**Propuesta:** una 404 breve con el mismo menú y la firma, en el lenguaje del sitio.

#### A2 · P1 · Frágiles: la «g» del título tapa los números de capítulo

> **Resuelto en `6e08339`.**

**Cuándo:** en pantallas bajas (1280×720 y Safari 1012×817), los números 02–06 quedan blanco sobre blanco.

**Capturas:** `capturas/chrome-fragiles-1280x720.jpg` y `capturas/safari-fragiles-titulo.jpg`.

**Lo que sí funciona:** los números siguen siendo pulsables.

**Propuesta:** con poca altura, subir el título lo que mide su descendente.

#### A3 · P3 · Tamaño de la firma manuscrita según la página

> **Estudiado en la exploración 02:** se propone solo igualar Archive a View Films.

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

> **Resuelto en `b215c9b`.**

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

Puntos 3 a 8 de la primera lista: resueltos (ver la actualización al principio). Quedan:

1. Vimeo: autorizar el dominio en los 5 vídeos.
2. Correo y dominio de contacto (F2), y el contacto de Albert Soler.
3. Exploración 01: quedarse con 01B tal como está, o pasar a R1 o R2 (recomiendo R2, tras verlo en un iPhone real).
4. Exploración 02: igualar o no la firma de Archive a la de View Films.
5. `CAMBIOS-V012.md`: si debe dejar de publicarse.
6. Una prueba en Safari de esta segunda pasada, y otra en iPhone y Android reales.
