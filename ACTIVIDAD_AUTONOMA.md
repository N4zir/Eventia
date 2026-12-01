# Actividad Autónoma

## Título

**Desarrollo de un sitio web con principios UI/UX**

## Descripción

El estudiante diseñará y desarrollará un sitio web responsivo, aplicando HTML5, CSS3 y JavaScript, llevando un control de versiones, documentación básica y publicando el sitio en GitHub.

## Proyecto documentado: Eventia

**Eventia** es una plataforma web para la gestión de eventos y congresos. El repositorio incluye una landing page pública, un módulo de acceso y un panel administrativo para administrar eventos, charlas, ponentes, asistentes, inscripciones, certificados, reportes y usuarios.

- **Repositorio:** <https://github.com/N4zir/Eventia>
- **Rama principal:** `main`
- **Directorio web:** `Web/`

## Cumplimiento de la actividad

| Requisito | Evidencia en el proyecto | Estado |
|---|---|---|
| Sitio web responsivo | Uso de `meta viewport`, layouts con CSS Grid/Flexbox, media queries en `Web/styles.css` y `Web/css/app.css`, y Bootstrap 5.3.3 en vistas del panel. | Cumplido |
| HTML5 | Estructura semántica con `header`, `main`, `section`, `nav`, `aside`, `footer`, formularios, etiquetas y atributos de accesibilidad. | Cumplido |
| CSS3 | Hojas de estilo propias (`Web/styles.css`, `Web/css/app.css`), variables CSS, gradientes, sombras, transiciones, responsive design y estilos de componentes. | Cumplido |
| JavaScript | Validación de formularios, manejo de `localStorage`, menú móvil, renderizado dinámico, consumo de API con `fetch`, exportación de reportes y lógica de sesión. | Cumplido |
| Control de versiones | Repositorio Git con historial de commits y remoto en GitHub. | Cumplido |
| Documentación básica | Este documento describe la actividad, estructura, tecnologías, UI/UX, control de versiones y evidencia del proyecto. | Cumplido |
| Publicación en GitHub | Código fuente publicado en el repositorio remoto de GitHub. | Cumplido |

## Estructura del sitio web

```text
Web/
├── css/
│   ├── app.css              # Estilos del panel/login
│   └── styles.css           # Estilos adicionales
├── img/                     # Recursos gráficos
├── js/
│   ├── comun.js             # Configuración API, sesión, layout, utilidades
│   ├── exportadores.js      # Exportación de reportes (CSV/JSON/PDF/XLSX)
│   ├── reportes.js          # Lógica de reportes
│   └── script.js            # Lógica de landing page
├── asistentes.html          # CRUD de asistentes
├── certificados.html        # Gestión de certificados
├── charlas.html             # Gestión de charlas
├── dashboard.html           # Panel general con KPIs
├── eventos.html             # Gestión de eventos
├── index.html               # Landing page pública
├── inscripciones.html       # Gestión de inscripciones
├── login.html               # Inicio de sesión
├── ponentes.html            # Gestión de ponentes
├── reportes.html            # Reportes y exportación
├── script.js                # JS de la landing page
├── styles.css               # CSS de la landing page
└── usuarios.html            # Gestión de usuarios
```

## Tecnologías aplicadas

- **HTML5:** estructura semántica, formularios, atributos ARIA y metadatos.
- **CSS3:** variables, Grid, Flexbox, media queries, animaciones controladas, sombras y diseño visual consistente.
- **JavaScript:** validación, DOM, eventos, `localStorage`, `fetch`, modularización por archivos y utilidades compartidas.
- **Bootstrap 5.3.3:** apoyo para maquetación y componentes en el panel administrativo.
- **Bootstrap Icons:** iconografía en la interfaz administrativa.
- **Google Fonts (Archivo):** tipografía consistente.
- **Git/GitHub:** control de versiones y publicación del repositorio.
- **Figma/prototipado:** recurso previsto para diseño de interfaces, según la actividad.

## Principios UI/UX aplicados

### Usabilidad

- **Navegación clara:** menú superior en la landing y sidebar en el panel administrativo.
- **Jerarquía visual:** títulos, subtítulos, tarjetas KPI, secciones y llamadas a la acción visibles.
- **Retroalimentación:** mensajes de validación, alertas, estados vacíos/carga y confirmaciones antes de borrar datos.
- **Prevención de errores:** validación de correo, rangos numéricos, fechas mínimas y campos obligatorios.

### Experiencia de usuario

- **Claridad del contenido:** la landing explica servicios, proceso, contacto y preguntas frecuentes.
- **Consistencia:** paleta negro metalizado, gris niebla y naranja fundido; tipografía Archivo; componentes reutilizables.
- **Confianza:** aviso claro sobre almacenamiento local en formularios sin backend.
- **Eficiencia:** dashboard con indicadores, tablas, búsqueda y accesos rápidos.

### Accesibilidad y diseño responsivo

- Uso de `lang="es"` y etiquetas `label` asociadas a campos.
- Uso de `aria-label`, `aria-live`, `aria-invalid`, `aria-expanded` y roles de alerta.
- Soporte de teclado visible con `:focus-visible`.
- Consideración de `prefers-reduced-motion` para reducir animaciones.
- Adaptación a móviles, tablets y escritorio mediante media queries.

## Control de versiones

El proyecto utiliza Git para el seguimiento de cambios.

### Evidencia

- Repositorio inicializado con `.git`.
- Remoto configurado: `https://github.com/N4zir/Eventia`.
- Historial de commits disponible en la rama `main`.

### Commits recientes observados

```text
744f248 Se arreglaron los CRUDs donde hay claves foraneas; se cambio el estilo de la pagina ligeramente.
fc4c288 Se corrigieron las tablas, haciendolas en base a Usuarios y Asistentes de Farmacia. Tambien se actualizaron las paginas de las demas secciones ademas de login y dashboard.
583b7cf Se añadieron todas las tablas, el backend esta casi completo, solo faltaria el frontend y uso de keys
ed42c11 "Se añadio todo lo que es Asistentes"
c3b64fc Primer commit del proyecto
```

## Publicación / despliegue

- **Repositorio GitHub:** el código se encuentra publicado en GitHub.
- **Sitio web:** la carpeta `Web/` contiene los archivos estáticos del frontend.
- **Despliegue recomendado:** GitHub Pages desde la carpeta `Web/` o desde una rama configurada para publicación estática.
- **Nota:** el panel administrativo consume una API local (`http://localhost:18080`) para operaciones CRUD; la landing page funciona como sitio estático con validaciones y almacenamiento local.

## Instrumentos de autorregulación

### Checklist

- [x] Definir el objetivo del sitio web.
- [x] Crear estructura HTML5 semántica.
- [x] Aplicar estilos CSS3 consistentes.
- [x] Implementar interactividad con JavaScript.
- [x] Adaptar el diseño a dispositivos móviles.
- [x] Validar formularios y estados de interfaz.
- [x] Usar Git para control de versiones.
- [x] Publicar el proyecto en GitHub.
- [x] Elaborar documentación básica del proyecto.
- [ ] Realizar pruebas de usabilidad con usuarios externos.
- [ ] Configurar despliegue público final en GitHub Pages.

### Rúbrica de evaluación del diseño web

| Criterio | Excelente | Bueno | Básico | Evidencia |
|---|---|---|---|---|
| Estructura HTML | Semántica clara y completa | Semántica parcial | Estructura mínima | `Web/index.html`, páginas del panel |
| Estilo CSS | Consistente, responsivo y cuidado | Funcional con detalles menores | Estilo limitado | `Web/styles.css`, `Web/css/app.css` |
| Interactividad JS | Validaciones y lógica útil | Interactividad básica | Poca interactividad | `Web/script.js`, `Web/js/*.js` |
| UI/UX | Clara, accesible y coherente | Comprensible | Poco clara | Navegación, formularios, feedback, responsive |
| Control de versiones | Commits y repo organizados | Uso básico de Git | Uso mínimo | `.git`, historial, GitHub |
| Documentación | Completa y clara | Parcial | Escasa | `ACTIVIDAD_AUTONOMA.md` |

### Bitácora de aprendizaje

| Fecha | Actividad | Resultado | Aprendizaje |
|---|---|---|---|
| Inicio del proyecto | Creación del repositorio y estructura base | Primer commit del proyecto | Organización inicial del trabajo |
| Desarrollo backend/frontend | Implementación de módulos y tablas | CRUDs y vistas administrativas | Integración de datos y vistas |
| Ajustes de interfaz | Corrección de tablas y estilo visual | Mejora de presentación y consistencia | Importancia de la coherencia UI |
| Documentación | Elaboración de este archivo | Evidencia de cumplimiento de la actividad | Documentar facilita evaluación y mantenimiento |

### Autoevaluación sobre usabilidad y experiencia de usuario

| Aspecto | Valoración | Observación |
|---|---:|---|
| Claridad de la navegación | 4/5 | La landing y el panel tienen secciones identificables. |
| Diseño responsivo | 4/5 | Existen media queries y uso de Bootstrap; se recomienda probar más dispositivos. |
| Retroalimentación al usuario | 4/5 | Hay validaciones, alertas y estados; puede ampliarse en accesibilidad avanzada. |
| Consistencia visual | 5/5 | Se mantiene paleta, tipografía y estilo de componentes. |
| Accesibilidad básica | 4/5 | Hay ARIA, labels y focus visible; falta auditoría formal. |
| Experiencia general | 4/5 | El sitio comunica bien su propósito y permite gestionar información. |

## Recursos de exploración autónoma

### Institucionales

- **Centro de cómputo:** Visual Studio Code, CodePen.
- **Tecnologías:** HTML5, CSS3, JavaScript, GitHub para el despliegue.
- **Frameworks y herramientas:** Bootstrap/Tailwind, Figma para prototipado de interfaces.
- **Libro:** Git — <https://git-scm.com/book/en/v2>

### Externos

#### Tutoriales W3Schools

- [Tutorial de HTML](https://www.w3schools.com/html/default.asp)
- [Tutorial de CSS](https://www.w3schools.com/css/default.asp)
- [Tutorial de JavaScript](https://www.w3schools.com/js/default.asp)
- [Tutorial de Bootstrap](https://www.w3schools.com/bootstrap/bootstrap_ver.asp)
