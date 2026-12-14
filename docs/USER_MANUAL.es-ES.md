# BrainArcade — Manual de Uso Web y Móvil (Español de España)

**Idiomas:** [English (US)](./USER_MANUAL.md) · **Español (España)** · [Português (Brasil)](./USER_MANUAL.pt-BR.md)

Bienvenido a **BrainArcade**, una plataforma educativa gratuita de cuestionarios, trivias y puzles multijugador en tiempo real para clases, grupos de estudio, eventos en directo y juegos en familia. Los jugadores se unen al instante con un PIN de juego de 6 dígitos —sin necesidad de crear cuenta—, mientras los creadores diseñan, generan con IA y organizan partidas en vivo desde cualquier ordenador o teléfono móvil.

- **Idiomas de la interfaz:** Inglés (EE. UU.), Español (España) y Portugués (Brasil) — cámbialo en cualquier momento desde el selector de idioma de la barra superior.

---

## 1. Enlaces Directos (URLs Web y Móvil)

| Acción | URL Directa | ¿Quién la usa? |
| :--- | :--- | :--- |
| **Página Principal** | https://brain-arcade-lake.vercel.app | Todos (acceso rápido por PIN e información general) |
| **Unirse a una Sala (PIN)** | https://brain-arcade-lake.vercel.app/join | **Jugadores** (Modo Invitado — sin registro) |
| **Registro / Acceso Creadores** | https://brain-arcade-lake.vercel.app/auth | **Creadores y Anfitriones** (correo o Google) |
| **Panel de Creador** | https://brain-arcade-lake.vercel.app/dashboard | **Creadores registrados** (gestionar y lanzar juegos) |
| **Manual en la App** | https://brain-arcade-lake.vercel.app/manual | Todos (manual Web y Móvil en `es-ES`, `en-US` y `pt-BR`) |

---

## 2. Perfiles de Usuario

| Perfil | ¿Necesita cuenta? | ¿Qué puede hacer? |
| :--- | :--- | :--- |
| **Jugador (Modo Invitado)** | **No** | Unirse a salas en directo con un PIN de 6 dígitos o código QR, elegir avatar y apodo, responder los 4 tipos de pregunta y competir en la clasificación. |
| **Creador / Anfitrión** | **Sí** *(Correo o Google)* | Crear juegos manualmente o con Asistente IA, importar plantillas en 1 clic, revisar la preparación inclusiva, lanzar salas en directo y controlar el ritmo de la partida. |

---

## 3. Instalación y Uso en Web y Móvil (Navegador + App PWA)

BrainArcade funciona en cualquier navegador moderno y también se puede instalar como **Aplicación Web Progresiva (PWA)** a pantalla completa con icono en tu pantalla de inicio (`display: standalone`, vertical u horizontal).

### Web de Escritorio (Windows, macOS, Linux, ChromeOS)

1. Abre https://brain-arcade-lake.vercel.app en **Chrome**, **Edge**, **Safari** o **Firefox**.
2. **Opcional — Instalar como aplicación de escritorio (Chrome / Edge):**
   - Pulsa el botón **Instalar App** en la barra superior de navegación (o el icono de instalación en la barra de direcciones) y confirma.
   - BrainArcade se abrirá en su propia ventana independiente sin pestañas alrededor.

### Móvil Android (Chrome / Edge / Samsung Internet)

1. Abre https://brain-arcade-lake.vercel.app en tu teléfono o tableta.
2. Pulsa **Instalar App** en la barra superior de BrainArcade (si aparece) o abre el menú **`⋮`** del navegador y toca **Añadir a pantalla de inicio** / **Instalar aplicación**.
3. Confirma en **Instalar**. Aparecerá junto al resto de tus apps.

### iPhone y iPad (iOS / iPadOS — Safari)

1. Abre https://brain-arcade-lake.vercel.app en **Safari** *(iOS requiere Safari para instalar apps web en la pantalla de inicio)*.
2. Toca el botón **Compartir** (cuadrado con flecha hacia arriba).
3. Desplázate hacia abajo y selecciona **Añadir a pantalla de inicio**.
4. Confirma el nombre (**BrainArcade**) y pulsa **Añadir**.

> [!NOTE]
> **Conexión necesaria:** Las salas en vivo, el acceso por PIN y las clasificaciones en tiempo real requieren conexión a internet. Si pierdes la conexión, verás la pantalla `/offline` (**Sin conexión**) con el botón **Reintentar conexión**.

---

## 4. Cómo Registrarse e Iniciar Sesión (Solo Creadores y Anfitriones)

> [!TIP]
> **Los jugadores NO tienen que registrarse:** Los alumnos e invitados entran directamente sin cuenta en https://brain-arcade-lake.vercel.app/join.

Si deseas crear, guardar o dirigir partidas desde Web o Móvil:

1. Entra en https://brain-arcade-lake.vercel.app/auth (o pulsa **Acceso Creadores** arriba / **Abrir Estudio de Creador** en la portada).
2. Elige una de las dos formas de registro:
   - **Opción A — Registro con Correo Electrónico y Contraseña:**
     1. Selecciona la pestaña **Crear Cuenta**.
     2. Escribe tu **Nombre visible** (por ejemplo, `Prof. Nova`), **Correo electrónico** y **Contraseña**.
     3. Pulsa **Crear Cuenta de Creador**.
     4. Revisa tu bandeja de entrada y abre el enlace de confirmación (*«Revisa tu correo para confirmar tu cuenta y luego inicia sesión.»*).
     5. Vuelve a https://brain-arcade-lake.vercel.app/auth, abre la pestaña **Iniciar Sesión** y pulsa **Entrar al Estudio**.
   - **Opción B — Cuenta de Google:**
     - Pulsa **Continuar con Google** y selecciona tu cuenta. Entrarás directamente al panel de creador (`/dashboard`).
3. *(Solo en desarrollo local sin Supabase)*: En **Modo Arcade Local**, pulsa **Entrar al Estudio Local (Demo Instantánea)** para probar de inmediato con juegos iniciales guardados en tu navegador.

---

## 5. Cómo Jugar (Guía del Jugador — Web y Móvil)

### Paso 1: Entrar a una Sala en Vivo

Puedes unirte de **tres maneras**:

1. **Escanear Código QR (Móvil):** Apunta la cámara del móvil al código QR de la pantalla del anfitrión para abrir la sala con el PIN ya rellenado.
2. **Abrir Enlace de Invitación:** Pulsa el enlace compartido por el anfitrión.
3. **Introducir el PIN manualmente:**
   - Entra en https://brain-arcade-lake.vercel.app, escribe el **PIN de juego de 6 dígitos** en **Entra a Jugar** y pulsa **Entrar a la Sala**, **o bien**
   - Entra directamente en https://brain-arcade-lake.vercel.app/join (o pulsa **Unirse con PIN**) e introduce el **PIN de Juego de 6 Dígitos**.

### Paso 2: Elegir Avatar y Apodo

1. En `/join`, pulsa **Cambiar** junto a **Avatar Arcade** para elegir tu personaje.
2. Escribe tu **Apodo** (usa un nombre adecuado; el anfitrión puede expulsar apodos inapropiados).
3. Pulsa **Entrar al Juego**.
4. Cuando veas **«¡Estás dentro!»** y **«Listo para Jugar»**, comprueba que tu nombre aparece en la pantalla principal y espera a que el anfitrión pulse **EMPEZAR JUEGO**.

> [!TIP]
> **Si te expulsan de la sala:** Si el anfitrión elimina tu apodo, verás **Expulsado de la Sala**. Pulsa **Volver a la Página de Acceso** y vuelve a entrar con otro apodo.

### Paso 3: Responder a las Preguntas (Los 4 Modos de Juego)

Cada ronda empieza con una cuenta atrás de 3 segundos (**¡Atentos!**) seguida de la pregunta activa. Al enviar tu respuesta, verás **¡Respuesta Enviada!** hasta que terminen los demás o acabe el tiempo.

#### 1. Quiz Clásico
- **Indicadores visuales:** De 2 a 4 fichas grandes con distintos **colores**, **formas geométricas** (`▲`, `◆`, `●`, `■`) y **letras** (`A`, `B`, `C`, `D`).
- **Móvil:** Toca cualquiera de las fichas.
- **Web de Escritorio:** Haz clic o pulsa las teclas numéricas **`1`**, **`2`**, **`3`** o **`4`**.

#### 2. Verdadero / Falso
- **Móvil:** Toca **Verdadero** o **Falso**.
- **Web de Escritorio:** Haz clic o pulsa **`T`**, **`V`** o **`1`** para **Verdadero**, y **`F`** o **`2`** para **Falso**.

#### 3. Puzle de Orden
- Los elementos aparecen mezclados. Colócalos en el orden cronológico o lógico exacto de arriba (**1**) a abajo.
- **Móvil y Escritorio:** Toca los botones grandes (`48×48` px) de **Subir (`↑`)** y **Bajar (`↓`)** junto a cada tarjeta (o navega con `Tab` + `Enter`).
- Cuando esté listo, pulsa **Confirmar Secuencia**.

#### 4. Escribir Respuesta
- Escribe tu respuesta en el cuadro de texto y pulsa **Enviar Respuesta** (o `Enter`).
- Los espacios sobrantes al inicio, final o repetidos se ajustan automáticamente. Las mayúsculas solo cuentan si el creador activó **Distinguir mayúsculas**.

### Paso 4: Puntuación, Rachas y Resultados

- **Puntos por Velocidad:**
  - Cada acierto estándar otorga entre **500 y 1.000 puntos base**: cuanto más rápido respondas, más cerca estarás de **1.000 pts** (y **500 pts** justo al límite del tiempo).
  - **Ronda de Puntos Dobles (`2X PUNTOS DOBLES`):** Los puntos base se duplican a **1.000–2.000 pts**.
  - **Modo Sin Tiempo:** Si el anfitrión elige **Sin tiempo (Anfitrión)**, no hay cuenta atrás (`∞`).
- **Bonificación por Racha:**
  - Encadenar aciertos seguidos suma un extra desde el **segundo acierto consecutivo (`+100 pts`)**, subiendo `+100` en cada ronda hasta un máximo de **`+500 pts`** (con 6 o más aciertos seguidos).
  - Fallar o agotar el tiempo suma **`0 pts`** y reinicia tu racha a `0`.
- **Pantallas entre Rondas y Final:**
  - **Resultado de la Pregunta:** Muestra **¡Correcto!**, **¡Casi!** o **¡Tiempo agotado!**, los puntos ganados, tu racha y tu puesto actual.
  - **Clasificación:** Muestra a los **Mejores Jugadores** y tu posición (`#rank`).
  - **Podio Final:** Celebra el 1.º, 2.º y 3.º puesto junto con la **Clasificación Final**. Pulsa **Unirse a Otro Juego** cuando termines.

---

## 6. Cómo Crear y Dirigir Partidas (Guía de Creador y Anfitrión)

Puedes crear, editar y lanzar partidas tanto desde un **ordenador** como desde un **móvil o App PWA**.

### Paso 1: Gestionar Juegos en el Panel

Entra en https://brain-arcade-lake.vercel.app/dashboard (**Tus Juegos Arcade**) para:
- **Plantillas de Inicio en 1 Clic:** Importar cuestionarios educativos listos para jugar.
- **Crear Juego:** Empezar un cuestionario nuevo desde cero.
- **Generador IA de Quiz:** Crear un juego completo automáticamente con Gemini.
- **Acciones por juego:** **Lanzar en Vivo**, **Editar**, **Duplicar** o **Eliminar** (pulsa de nuevo en **Confirmar**).

### Paso 2: Editar y Revisar en el Estudio (`/studio/[gameId]`)

1. **Cabecera del Juego:** Define el **Título del Juego**, **Categoría** y color de portada (indica el nombre del color en texto accesible, p. ej., *«Color seleccionado: ...»*).
2. **Preguntas:** Pulsa **Añadir Pregunta**, cambia entre preguntas (`P1`, `P2`...) o reordénalas/duplícalas.
3. **Configurar cada Pregunta:**
   - **Modo de Pregunta:** `Quiz Clásico`, `Verdadero / Falso`, `Puzle de Orden` o `Escribir Respuesta`.
   - **Temporizador:** Duración por pregunta.
   - **Multiplicador de Puntos:** `Estándar (1x)` o `Doble (2x)`.
   - **Enunciado de la Pregunta** y **URL de Imagen (Opcional)**.
   - **Texto Alternativo (Lectores de Pantalla):** Cuando añadas una imagen, describe lo que muestra (p. ej. *«Esquema del sistema solar mostrando Marte»*) para jugadores ciegos o con baja visión.
   - **Respuestas:** Marca el tick correcto en Quiz Clásico, elige Verdadero/Falso, ordena los pasos en Puzle de Orden (`1 → total`) o escribe las respuestas válidas separadas por comas en Escribir Respuesta.
4. **Generar con Asistente IA:**
   - Pulsa **Asistente IA**, escribe un **Tema o Texto Fuente**, ajusta la cantidad de preguntas con los botones grandes (`48×48`) **`-` / `+`**, elige **Dificultad** (`Fácil`, `Media`, `Difícil`) y **Modos de Pregunta** para añadir preguntas al instante.
5. **Comprobar Preparación Inclusiva (`X/4`):**
   - Verifica texto alternativo en imágenes, claridad de enunciados, tiempos adecuados (`>= 15s` / `>= 20s` en puzles) y redacción sin depender del color (evita pistas como *«pulsa el botón rojo»*).
6. **Probar el Simulador de Visión:**
   - Despliega **Vista Previa Visión** en el estudio para simular **Normal**, **Protanopia**, **Deuteranopia**, **Tritanopia**, **Escala de Grises** y **Baja Visión**.
7. Pulsa **Guardar** y después **Lanzar en Vivo**.

### Paso 3: Dirigir la Partida en Directo (`/host/[sessionId]`)

#### Flujo de la Partida en Vivo

```mermaid
flowchart LR
    lobby["SALA DE ESPERA (Ritmo, PIN y QR)"] --> intro["CUENTA ATRÁS (3s ¡Prepárate!)"]
    intro --> active["PREGUNTA ACTIVA (Temporizador y Respuestas)"]
    active --> result["RESULTADOS (Gráfico y Solución)"]
    result --> board["CLASIFICACIÓN (Mejores Jugadores)"]
    board -->|Más preguntas| intro
    board -->|Última pregunta| podium["PODIO FINAL (1.º, 2.º y 3.º)"]
```

#### Controles del Anfitrión
- **Compartir Sala:** Proyecta o muestra el **PIN**, el **Código QR** o pulsa **Copiar Enlace**.
- **Probar antes de empezar:** Usa **Abrir Pestaña Jugador** o **+ Bot Demo** para simular jugadores.
- **Moderar Sala:** Pulsa **Expulsar** junto a cualquier apodo inapropiado.
- **Sonido:** Silencia o activa los efectos desde la cabecera del anfitrión.
- **Elegir Ritmo Inclusivo de Partida** *(antes de empezar)*:
  - **Estándar (`1x`):** Tiempo original de cada pregunta.
  - **Ampliado (`1.5x`):** Añade un 50% más de tiempo por pregunta.
  - **Relajado (`2x`):** Duplica todos los temporizadores.
  - **Sin tiempo (Anfitrión):** Sin límite automático (`∞`); pasa a resultados cuando quieras con **Finalizar Pregunta**.
- **Avanzar la Partida:** Pulsa **EMPEZAR JUEGO** y utiliza **Finalizar Pregunta**, **Ver Clasificación**, **Siguiente Pregunta** y **Ver Podio Final** (con **Organizar de Nuevo** al terminar).

---

## 7. Accesibilidad y Funciones Inclusivas (Web y Móvil)

Pulsa el botón **Accesibilidad** en la barra superior (también visible dentro de las pantallas de Anfitrión y Jugador) para abrir **Ajustes de Accesibilidad**. Puedes cerrarlo pulsando **`Esc`** o **Cerrar**. La configuración se guarda automáticamente en tu dispositivo.

| Ajuste | Qué hace | Ideal para |
| :--- | :--- | :--- |
| **Modo Alto Contraste (AAA)** | Cambia el fondo a negro puro `#000000` con bordes de máximo contraste. | Baja visión, aulas muy iluminadas, reflejos en móvil |
| **Paleta Apta para Daltonismo** | Cambia las fichas a la paleta **Okabe-Ito verificada >= 4.5:1** (Protanopia, Deuteranopia y Tritanopia) y usa indicadores Azul/Ámbar junto con formas y letras. | Protanopia, Deuteranopia, Tritanopia y daltonismo |
| **Modo Lectura para Dislexia** | Activa la tipografía **Atkinson Hyperlegible** con mayor interlineado y espaciado entre letras. | Dislexia y fatiga visual al leer |
| **Tamaño de Texto (`100%` / `125%` / `150%`)** | Aumenta el tamaño del texto en toda la interfaz sin bloquear el zoom táctil. | Baja visión y lectura cómoda en móvil |
| **Reducir Movimiento** | Desactiva pulsos del reloj, deslizamientos y confeti del podio (respeta también la preferencia del sistema). | Sensibilidad al movimiento y menor distracción |
| **Leer Preguntas Automáticamente y Velocidad (`0.8x`–`1.25x`)** | Lee cada pregunta en voz alta con **subtítulos resaltados palabra por palabra**; también ofrece botones manuales **Escuchar / Detener**. | Lectura auditiva, baja visión y alumnado joven |
| **Alertas por Vibración** | Vibración táctil sutil al pulsar opciones y ver resultados en móviles compatibles. | Retroalimentación táctil sin audio |
| **Atajos de Teclado Visibles** | Muestra etiquetas `1–4` y `T/F` directamente en cada ficha de respuesta. | Uso rápido con teclado o pulsadores |

También puedes abrir **Declaración de Accesibilidad y Atajos** dentro del panel para consultar la conformidad WCAG 2.1 AA / EN 301 549 / EAA o pulsar **Restablecer Valores**.

- **Lectores de pantalla (TalkBack, VoiceOver, NVDA, JAWS):** Incluye enlace **Saltar al contenido principal** (`Tab` al inicio), foco visible `:focus-visible`, avisos `aria-live` para tiempo restante y cambios de fase, y etiquetas descriptivas en gráficos.

---

## 8. Comparativa Web vs. Móvil y Atajos de Teclado

### Web de Escritorio frente a Web Móvil / PWA

| Aspecto | Web de Escritorio | Web Móvil y App PWA |
| :--- | :--- | :--- |
| **Uso ideal** | Pantalla del **Anfitrión** (proyector o videollamada) y edición rápida en Estudio. | Mando individual del **Jugador** y anfitrión portátil. |
| **Controles** | Ratón o teclado (`1–4`, `T`, `F`, `Tab` + `Enter`). | Fichas táctiles grandes y botones de **`48×48` px** + vibración opcional. |
| **Instalación** | Botón **Instalar App** en Chrome / Edge. | **Añadir a pantalla de inicio** / **Instalar App** en Android y Safari iOS. |
| **Zoom y Texto** | Zoom del navegador + **Tamaño de Texto (`100–150%`)**. | **Zoom con dos dedos** habilitado + **Tamaño de Texto (`100–150%`)**. |

### Atajos de Teclado en Vivo

| Tecla | Acción |
| :--- | :--- |
| **`Tab` / `Shift + Tab`** | Navegar controles (el primer `Tab` muestra **Saltar al contenido principal**; ordena puzles) |
| **`Enter` / `Espacio`** | Pulsar botón enfocado, mover pasos de Puzle o enviar respuesta escrita |
| **`1` `2` `3` `4`** | Elegir opciones `A`, `B`, `C`, `D` en **Quiz Clásico** |
| **`T` / `V` / `1`** y **`F` / `2`** | Elegir **Verdadero** o **Falso** en **Verdadero / Falso** |
| **`Esc`** | Cerrar **Ajustes de Accesibilidad** o ventanas modales |

---

## 9. Solución de Problemas y Preguntas Frecuentes

- **Aparece «Sala de juego no encontrada» al meter el PIN:**
  Revisa los 6 dígitos y confirma con el anfitrión que la sala sigue abierta.
- **El enlace de confirmación de correo falla o caduca al crear cuenta:**
  Vuelve a https://brain-arcade-lake.vercel.app/auth para registrarte o iniciar sesión de nuevo, o usa **Continuar con Google**. Revisa también la carpeta de correo no deseado.
- **No veo el botón «Instalar App» en iPhone o iPad:**
  En iOS/iPadOS debes abrir https://brain-arcade-lake.vercel.app en **Safari**, pulsar **Compartir** y elegir **Añadir a pantalla de inicio**.
- **No se oye la lectura en voz alta o el audio en el móvil:**
  Los navegadores móviles suelen requerir un primer toque en la pantalla para habilitar voz o sonido. Toca **Escuchar** en una pregunta o activa el audio del anfitrión y revisa el volumen multimedia.
- **No vibra al tocar respuestas:**
  La vibración web funciona en Android (Chrome/Edge/Firefox); Safari en iOS no permite vibración web por política del sistema.
- **Aparece «Sin conexión»:**
  Comprueba el Wi-Fi o los datos móviles y pulsa **Reintentar conexión**.
