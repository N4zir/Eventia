# Documento de defensa — Frontend de Eventia

## 1. Visión general

El frontend de Eventia está en la carpeta `Web/` y cubre dos partes:

- **Landing pública** (`index.html`, `styles.css`, `script.js`): presenta el servicio, explica cómo trabajan, muestra FAQ y captura solicitudes/novedades **sin backend**, guardando datos en `localStorage`.
- **Panel administrativo** (`login.html`, `dashboard.html` y módulos CRUD/reportes): permite gestionar eventos, charlas, ponentes, asistentes, inscripciones, certificados, usuarios y reportes. Consume una API REST en `http://localhost:18080` mediante `fetch`.

**Stack frontend:** HTML5, CSS3, JavaScript vanilla, Bootstrap 5.3.3, Bootstrap Icons, Google Fonts (Archivo), librerías CDN para reportes (SheetJS/jsPDF/autoTable), `localStorage`/`sessionStorage`, Git/GitHub.

---

## 2. Estructura de archivos

| Archivo | Rol |
|---|---|
| `Web/index.html` | Landing pública: hero, servicios, proceso, formulario de cotización, FAQ, footer/newsletter. |
| `Web/styles.css` | Estilos de la landing: tokens, layout responsivo, hero, tarjetas, formularios, FAQ, footer. |
| `Web/script.js` | Lógica landing: validación, guardado local, render de solicitudes, newsletter, menú móvil. |
| `Web/login.html` | Pantalla de acceso al panel; valida sesión previa y envía credenciales a `/login`. |
| `Web/dashboard.html` | Panel general: KPIs, ocupación de charlas, eventos y últimas inscripciones. |
| `Web/eventos.html` | CRUD de eventos. |
| `Web/charlas.html` | CRUD de charlas. |
| `Web/ponentes.html` | CRUD de ponentes. |
| `Web/asistentes.html` | CRUD de asistentes. |
| `Web/inscripciones.html` | CRUD/gestión de inscripciones. |
| `Web/certificados.html` | Gestión de certificados. |
| `Web/usuarios.html` | Gestión de usuarios. |
| `Web/reportes.html` | UI de reportes: selector de nivel, filtros, resumen, tabla y exportación. |
| `Web/css/app.css` | Sistema visual del login/panel: tokens, layout, sidebar/topbar, cards, tablas, formularios, dashboard, reportes. |
| `Web/js/comun.js` | Núcleo compartido: config API, sesión, `api()`, escape HTML, layout, búsqueda, utilidades de fecha/estado, helpers de tabla. |
| `Web/js/reportes.js` | Catálogo de reportes, filtros, consulta a API `/reportes` con fallback demo, cálculo de indicadores y render. |
| `Web/js/exportadores.js` | Exporta el reporte activo a JSON, CSV, XLSX y PDF desde el mismo objeto en memoria. |
| `Web/css/styles.css`, `Web/js/script.js` | Copias/variantes dentro de subcarpetas; la landing principal usa `Web/styles.css` y `Web/script.js`. |

---

## 3. Landing pública

### 3.1 `index.html`
- **`<head>`**: define idioma, charset, viewport responsivo, título, descripción, color de tema, favicon, fuentes y CSS.
- **Header fijo**: logo, navegación por anclas (`#servicios`, `#proceso`, `#contacto`, `#faq`), botón CTA y botón hamburguesa con atributos ARIA (`aria-label`, `aria-expanded`, `aria-controls`).
- **Hero**: propuesta de valor, CTAs, nota “cotización sin costo” y una maqueta visual del programa. La maqueta es decorativa (`aria-hidden="true"`).
- **Servicios**: tarjetas con lo que Eventia cubre: programa/charlas, ponentes, inscripciones y certificados.
- **Proceso**: lista ordenada `<ol>` con 4 pasos; comunica flujo real de trabajo.
- **Contacto/cotización**: formulario con validación cliente. Incluye aviso importante: no hay servidor, se guarda en el navegador.
- **Solicitudes guardadas**: `<aside id="guardadas" hidden>` donde JS muestra las últimas solicitudes guardadas.
- **FAQ**: usa `<details>/<summary>`, nativo HTML, accesible y sin JS adicional.
- **Footer**: newsletter local, año dinámico y carga de `script.js`.

### 3.2 `styles.css` (landing)
- **Tokens CSS (`:root`)**: paleta negro metalizado, gris niebla, naranja fundido, fuente, radios, sombra y easing. Da consistencia visual.
- **Reset/base**: `box-sizing`, tipografía, `scroll-behavior`, `:focus-visible` para accesibilidad teclado.
- **Componentes**: `.btn`, `.btn-ghost`, `.top`, `.hero`, `.mock`, `.services`, `.steps`, `.form`, `.alert`, `.foot`.
- **Responsive**: media queries en `640px` y `992px`; cambia grids, muestra sidebar de maqueta, ajusta nav y pasos.
- **Accesibilidad/movimiento**: `prefers-reduced-motion: reduce` desactiva animaciones/transiciones.

### 3.3 `script.js` (landing)
- **Utilidades**: `$()` para obtener elementos; `esc()` para escapar HTML y evitar inyección al renderizar; `leer/escribir` para `localStorage` con `try/catch`.
- **Validación cotización**: nombre mínimo 3, correo con regex, tipo requerido, asistentes entre 10 y 5000, fecha requerida y no anterior a hoy.
- **Persistencia local**: guarda solicitudes en `eventia_solicitudes_v1` con código `EV-001...`, fecha ISO de creación.
- **Feedback UI**: errores por campo, `aria-invalid`, foco al primer error, alerta de éxito/fallo de almacenamiento.
- **Solicitudes guardadas**: muestra últimas 3; botón borrar con `confirm()` y limpia `localStorage`.
- **Newsletter**: valida correo, evita duplicados en `eventia_novedades_v1`, muestra estado.
- **Menú móvil**: abre/cierra nav, actualiza `aria-expanded`, cierra al click en enlace o `Escape`.

**Punto de defensa:** la landing funciona sin backend; por eso se informa claramente que los datos quedan en el navegador.

---

## 4. Núcleo compartido del panel: `js/comun.js`

Es el archivo más importante del panel. Centraliza comportamiento común para no repetirlo en cada página.

### 4.1 Configuración y sesión
- `API_BASE = "http://localhost:18080"`: punto único de la API.
- `obtenerSesion()`: lee sesión de `sessionStorage` o `localStorage`; si JSON está corrupto, limpia.
- `guardarSesion(usuario, recordar)`: si “recordar”, guarda en `localStorage`; si no, en `sessionStorage`.
- `cerrarSesion()`: limpia sesión y redirige a `login.html`.
- `requerirSesion()`: protege páginas; si no hay sesión activa, expulsa al login.

### 4.2 Cliente API
- `api(ruta, metodo, datos, base)`: wrapper de `fetch`.
  - Agrega `Accept: application/json`.
  - Envía JSON cuando hay datos.
  - Maneja error de conexión con mensaje claro.
  - Parsea texto/JSON y lanza `Error` con mensaje del backend o HTTP.

**Punto de defensa:** todas las páginas usan la misma función, lo que estandariza errores, headers y parseo.

### 4.3 Seguridad/UI común
- `esc(valor)`: evita insertar HTML no confiable en tablas/listas.
- `mostrarAlerta(mensaje, tipo)`: muestra alertas Bootstrap dismissibles.
- `inicialesUsuario()`: avatar con iniciales.

### 4.4 Layout del panel
- `montarLayout(paginaActiva, tituloBusqueda)`: 
  - exige sesión;
  - inyecta sidebar con grupos y enlaces;
  - marca enlace activo con `aria-current="page"`;
  - inyecta topbar con buscador, usuario y avatar;
  - conecta cerrar sesión;
  - maneja menú lateral móvil con overlay;
  - conecta buscador a `aplicarBusqueda()`.

### 4.5 Utilidades de datos
- `aplicarBusqueda()`: filtra filas visibles de `.table-custom tbody tr` normalizando acentos.
- `cargarLista(ruta)`: pide lista y valida que sea arreglo.
- `llenarSelect()`: rellena `<select>` conservando selección previa.
- `esVerdadero()`: normaliza booleanos que pueden venir como `true/1/"1"/"true"`.
- `fechaISO`, `hoyISO`, `fechaLegible`: normalizan y formatean fechas.
- `estadoEvento()`: calcula Próximo/En curso/Finalizado según fechas.
- `filaVacia()` y `botonesFila()`: helpers para tablas CRUD.

---

## 5. Login

### `login.html`
- Usa `css/app.css` y `js/comun.js`.
- **Layout**: aside con marca/mensaje y main con tarjeta de login.
- **Formulario**: usuario, contraseña, mostrar/ocultar, recordar sesión, botón ingresar.
- **JS inline**:
  - Si ya hay sesión activa, redirige a `dashboard.html`.
  - Toggle de contraseña cambia `type`, texto y `aria-pressed`.
  - Submit hace `POST /login` con `api()`.
  - Guarda sesión con `guardarSesion(usuario, recordar.checked)`.
  - En error muestra alerta y re-habilita botón.

**Punto de defensa:** el login no decide solo por frontend; valida credenciales contra la API y luego persiste la sesión.

---

## 6. Dashboard

### `dashboard.html`
- Carga Bootstrap, icons, `app.css` y `comun.js`.
- `montarLayout("dashboard", ...)` protege la página e inserta layout.
- Muestra fecha actual legible.
- **KPIs**: inscripciones, eventos, charlas, ponentes, asistentes, certificados.
- **Carga de datos**: `Promise.allSettled` a 6 endpoints. Si uno falla, los demás pueden renderizarse; muestra advertencia.
- **Cálculos**:
  - porcentaje de asistencia = asistieron / inscripciones.
  - eventos activos/próximos por `estadoEvento`.
  - certificados por emitir = asistidos sin certificado.
- **Ocupación de charlas**: calcula inscritos por charla, ordena por ratio, marca “Lleno” o “Casi lleno”.
- **Eventos**: ordena por estado y fecha.
- **Últimas inscripciones**: ordena por fecha/ID y muestra 6.
- Usa `esc()` al renderizar datos y `aplicarBusqueda()` al final.

**Punto de defensa:** el dashboard transforma datos crudos en información útil para decidir.

---

## 7. Módulos CRUD

Los módulos `eventos`, `charlas`, `ponentes`, `asistentes`, `inscripciones`, `certificados`, `usuarios` siguen un patrón consistente.

### Patrón común
1. **Layout y seguridad**: `montarLayout("modulo")`.
2. **Estado local**: arreglo en memoria (`eventos`, `asistentes`, etc.).
3. **Carga**: `cargarLista("/ruta")` o `api(...)`, luego render tabla.
4. **Render**: filas HTML con `esc()`, badges/estado, botones Editar/Eliminar.
5. **Crear/editar**: mismo formulario; si hay ID oculto, hace `PUT`, si no `POST`.
6. **Eliminar**: `confirm()` y `DELETE`.
7. **UX**: limpiar formulario, deshabilitar botón al guardar, scroll al formulario al editar, alertas de éxito/error.

### Ejemplo: `eventos.html`
- Valida campos obligatorios y que fin >= inicio.
- KPIs: total, activos/próximos, finalizados.
- Usa `estadoEvento()` para badge.
- Usa `botonesFila()` para acciones.

### Ejemplo: `asistentes.html`
- Campos: nombre y correo.
- KPI: total asistentes.
- Tabla: ID, nombre, correo, acciones.
- Incluye manejo de error cuando la API no devuelve arreglo válido.

**Punto de defensa:** el patrón repetible reduce errores, facilita mantenimiento y hace predecible la interfaz.

---

## 8. Reportes

### 8.1 `reportes.html`
- Estructura visual: nivel de reporte, filtros, resumen, tabla y botones de exportación.
- Carga librerías CDN: SheetJS, jsPDF, autoTable.
- Carga `comun.js`, `exportadores.js`, `reportes.js`.

### 8.2 `js/reportes.js`
- **Catálogo**: define 3 reportes.
  - **Básico**: ocupación y asistencia por charla.
  - **Intermedio**: rendimiento de eventos.
  - **Avanzado**: trazabilidad de certificación.
- **Inicio**: monta layout, construye navegación, conecta botones, renderiza filtros e inicia.
- **Fuente de datos**:
  - intenta cargar catálogo desde `/reportes/catalogo`;
  - intenta generar desde `/reportes/{id}?filtros`;
  - si falla, activa **modo demo** usando endpoints CRUD existentes.
- **Modo demo**: calcula filas y resumen en frontend con datos de eventos, charlas, ponentes, asistentes, inscripciones y certificados.
- **Filtros**: rango de fechas, evento, ponente, inscripciones mínimas, pendientes, inconsistencias según reporte.
- **Render**: pinta título, finalidad, fecha de generación, fuente, resumen e tabla.
- **Exportación**: expone `window.ReportesActuales` para que exportadores usen el mismo objeto.

**Punto de defensa:** el módulo de reportes tiene resiliencia: si la API especializada no está disponible, puede generar indicadores con datos base.

### 8.3 `js/exportadores.js`
- Toma el reporte activo desde `window.ReportesActuales`.
- Genera nombre con fecha/hora.
- **JSON**: serializa el objeto completo.
- **CSV**: escapa celdas, separador `;`, BOM UTF-8 para Excel.
- **XLSX**: crea libro con hojas Información, Reporte y Resumen.
- **PDF**: genera PDF apaisado con título, finalidad, filtros, tabla y resumen.
- Valida presencia de librerías CDN antes de exportar.

**Punto de defensa:** todas las exportaciones salen del mismo objeto renderizado, evitando inconsistencias entre pantalla y archivo.

---

## 9. Estilos del panel: `css/app.css`

- **Tokens y base**: misma identidad visual que landing, adaptada al panel.
- **Login**: layout dividido, tarjeta, inputs con iconos, botón con gradiente.
- **Layout app**: sidebar fija/sticky, overlay móvil, topbar sticky, área de contenido.
- **Componentes**: KPI cards, panel cards, tablas custom, tags de estado, formularios Bootstrap personalizados.
- **Tema v2**: ondas naranjas, sombras, tarjetas blancas/redondeadas, acentos visuales.
- **Dashboard/reportes**: estilos para ocupación, eventos, resumen, filtros y estados.
- **Responsive**: sidebar pasa a sticky en desktop; móvil usa overlay.

**Punto de defensa:** Bootstrap acelera la estructura, pero `app.css` personaliza la identidad visual para que no se vea genérico.

---

## 10. UI/UX y accesibilidad

- **Consistencia**: misma paleta, tipografía, botones, tarjetas y etiquetas.
- **Jerarquía visual**: títulos, subtítulos, KPIs y secciones bien separadas.
- **Feedback**: alertas, errores por campo, estados de carga, confirmaciones de borrado.
- **Accesibilidad**: `lang="es"`, labels, `aria-live`, `aria-invalid`, `aria-expanded`, `aria-current`, `:focus-visible`.
- **Responsive**: viewport, media queries, grids/flex, tablas con scroll horizontal.
- **Rendimiento percibido**: dashboard carga endpoints en paralelo; CRUDs muestran “Cargando...”.

---

## 11. Flujo técnico para explicar en defensa

1. **Usuario entra a landing**: ve información y puede guardar solicitud local.
2. **Usuario entra a login**: frontend envía credenciales a API; si OK, guarda sesión.
3. **`montarLayout()`**: protege página, arma sidebar/topbar, conecta búsqueda y logout.
4. **Módulo CRUD**: carga datos con `api()/cargarLista()`, renderiza tabla, permite crear/editar/eliminar.
5. **Dashboard**: agrega datos de varios endpoints y calcula indicadores.
6. **Reportes**: intenta API de reportes; si no, calcula demo; exporta el mismo resultado.

---

## 12. Riesgos/mejoras que puedes mencionar con honestidad

- **Validación**: hay validación en frontend, pero el backend debe validar siempre.
- **Autenticación**: la sesión se guarda en storage; en producción se recomienda manejo más robusto (tokens, expiración, HttpOnly cookies).
- **Seguridad**: se usa `esc()` al renderizar; mantener esta práctica en toda tabla/lista.
- **CDN**: Bootstrap/SheetJS/jsPDF dependen de CDN; para entorno offline, conviene empaquetarlos localmente.
- **Pruebas**: faltan pruebas de usabilidad con usuarios y pruebas automatizadas UI.
- **Despliegue**: repo está en GitHub; se puede publicar la parte estática en GitHub Pages, pero el panel requiere API activa.

---

## 13. Guion corto para defenderlo (30–60 s)

> “Eventia tiene un frontend dividido en dos partes: una landing pública estática y un panel administrativo conectado a una API REST. La landing usa HTML semántico, CSS responsivo y JavaScript para validar formularios y guardar solicitudes en `localStorage`. El panel usa un núcleo común, `comun.js`, que centraliza sesión, fetch, alertas, layout y utilidades. Cada módulo CRUD sigue el mismo patrón: cargar datos, renderizar tabla, crear, editar y eliminar. El dashboard consume varios endpoints en paralelo y calcula KPIs como ocupación y asistencia. Reportes puede usar la API especializada o un modo demo con endpoints existentes, y exporta el mismo resultado a JSON, CSV, XLSX y PDF.”
