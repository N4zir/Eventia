# Documento de Proyecto

## Eventia — Portal de Usuario

### Solución web sin backend para programa, inscripciones y verificación de certificados

<img src="../Web/img/logo.png" alt="Logo de Eventia" width="240">

| Campo | Detalle |
|---|---|
| **Proyecto** | Eventia — Portal de Usuario |
| **Tipo de solución** | Aplicación web del lado del cliente (sin backend) |
| **Archivo fuente principal** | `Web/usuario/Eventia — Portal de usuario.html` |
| **Tecnologías** | HTML5, CSS3 y JavaScript (vanilla), `localStorage` |
| **Autor** | Joaquín Orozco |
| **Docente** | [Nombre del docente] |
| **Institución** | [Nombre de la institución] |
| **Materia** | [Nombre de la materia] |
| **Fecha** | 3 de diciembre de 2026 |
| **Versión** | 1.0 |
| **Repositorio** | <https://github.com/N4zir/Eventia> |

> **Nota de alcance.** Este documento describe exclusivamente el portal de usuario implementado en el archivo único `Web/usuario/Eventia — Portal de usuario.html`. No describe el panel administrativo ni la API del repositorio, porque pertenecen a otra arquitectura (con servidor y base de datos). El portal aquí documentado funciona únicamente en el navegador.

---

## Índice

1. [Introducción](#1-introducción)
2. [Análisis del caso y problemática](#2-análisis-del-caso-y-problemática)
3. [Diseño de la solución web y organización de datos](#3-diseño-de-la-solución-web-y-organización-de-datos)
4. [Implementación y documentación operativa](#4-implementación-y-documentación-operativa)
5. [Apéndices y anexos](#5-apéndices-y-anexos)

---

# 1. Introducción

## 1.1. Contexto del proyecto

**Eventia** es una pequeña empresa dedicada a la organización de eventos académicos y técnicos: congresos, jornadas, seminarios y semanas temáticas. Su operación incluye la publicación del programa, la confirmación de ponentes, el control de cupos, la inscripción de asistentes y la entrega de certificados.

La empresa no cuenta con un sistema informático propio ni con personal técnico. La gestión se realiza con documentos sueltos, mensajes de WhatsApp, correos electrónicos y hojas de cálculo. Esa forma de trabajo funciona mientras los eventos son pequeños, pero se vuelve frágil cuando aumentan las charlas, los asistentes y las solicitudes de certificados.

El **Portal de Usuario de Eventia** nace para resolver la parte visible del problema: que una persona interesada pueda consultar el programa, saber cuántos cupos quedan, inscribirse a una charla, guardar sus charlas favoritas, recuperar sus inscripciones y verificar un certificado, todo desde el navegador y sin instalar nada.

El proyecto se desarrolló en el marco de una actividad académica de diseño y desarrollo web con HTML5, CSS3 y JavaScript, con un plazo aproximado de una semana y un equipo de tres personas. La solución es deliberadamente **sin backend**: no hay servidor, no hay base de datos externa y no hay API. Los datos que el usuario genera se guardan en el almacenamiento local del navegador (`localStorage`), con respaldo en memoria cuando el navegador bloquea ese almacenamiento.

## 1.2. Propósito de la solución

El propósito del portal es concentrar en una sola interfaz las tareas que hoy se reparten entre mensajes, documentos y personas. En concreto, el portal busca:

- **Publicar** el programa de eventos y charlas de forma clara y actualizada.
- **Reducir la incertidumbre** del asistente mostrando fecha, hora, sala, ponente y cupos disponibles.
- **Permitir la inscripción** con validación inmediata y sin depender de que alguien responda un mensaje.
- **Emitir un comprobante** con un código de inscripción fácil de recordar y buscar.
- **Conservar** las inscripciones, el perfil y las charlas favoritas en el navegador del usuario.
- **Verificar certificados** por código o por correo, como una consulta pública de validez.
- **Ofrecer una experiencia usable** en computadora, tableta y teléfono, con tema claro y oscuro.

El portal no pretende reemplazar un sistema administrativo completo. Su función es resolver el flujo del asistente con una solución rápida, económica y demostrable, usando únicamente tecnologías del lado del cliente.

## 1.3. Alcance

### Incluido en el alcance

| Área | Contenido |
|---|---|
| Página de inicio | Presentación de Eventia, indicadores, próximas charlas, proceso de uso, ponentes y contacto. |
| Programa | Listado completo de charlas con búsqueda, filtro por evento y filtro “solo con cupo”. |
| Inscripción | Formulario con selección de charla, nombre, correo, recordatorio de datos y validaciones. |
| Mis inscripciones | Listado de reservas locales, comprobante, cancelación en dos pasos y charlas guardadas. |
| Certificados | Verificación por código y búsqueda por correo sobre el catálogo de certificados de demostración. |
| Preferencias | Tema claro/oscuro y perfil recordado en el navegador. |
| Diseño | Interfaz responsiva, componentes reutilizables, animaciones de entrada y contadores. |
| Accesibilidad | Etiquetas, `aria-*`, mensajes con `role`, foco visible en campos y navegación por teclado. |
| Despliegue | Archivo estático que puede abrirse localmente o publicarse en GitHub Pages, Netlify o similar. |

### Excluido del alcance

| Exclusión | Motivo |
|---|---|
| Panel administrativo | Pertenece a otra parte del repositorio, con API y base de datos; no forma parte de este portal. |
| Autenticación real de usuarios | El portal es público y no maneja contraseñas ni sesiones. |
| Base de datos y servidor | La consigna del proyecto es una solución sin backend. |
| Pagos o cobros | No se procesan transacciones económicas. |
| Envío de correos | No hay servicio de correo; el comprobante se muestra en pantalla. |
| Emisión real de certificados | La verificación trabaja con certificados de demostración precargados. |
| Control de asistencia | No se registra la presencia física del asistente. |
| Sincronización entre dispositivos | Cada navegador conserva sus propios datos. |
| Gestión de aforo físico o logística | El portal controla cupos declarados, no la operación presencial. |

## 1.4. Limitaciones de una aplicación sin backend

La ausencia de backend es una decisión de alcance, no un descuido. Sus consecuencias deben explicarse con claridad al cliente y al usuario:

| Limitación | Efecto concreto | Mitigación aplicada |
|---|---|---|
| No hay servidor | Nadie “centraliza” la información; cada navegador es independiente. | Se informa en el pie de página y en la sección de contacto que los datos se guardan en el navegador. |
| No hay base de datos persistente externa | Si el usuario borra los datos del navegador, pierde sus inscripciones locales. | Se usa `localStorage` con respaldo en memoria y se muestra el código de inscripción para que el usuario lo conserve. |
| No hay autenticación | Cualquier persona puede inscribirse con cualquier correo; no se valida identidad. | El formulario valida formato y duplicados por charla, no identidad. |
| No hay sincronización | La inscripción hecha en una computadora no aparece en el teléfono. | Se explica que el portal es de uso individual y que el comprobante es la evidencia. |
| El catálogo es estático | Los eventos, ponentes y charlas se editan en el código, no desde una pantalla administrativa. | Los datos están separados en constantes al inicio del script para facilitar su mantenimiento. |
| La verificación de certificados es local | Un certificado se considera válido si está en la lista incluida en el archivo; no consulta un registro oficial. | Se presenta como demostración y se aclara que la validez legal requiere un sistema con backend. |
| Dependencia del navegador | `localStorage` puede estar bloqueado, lleno o ser eliminado por el navegador. | La capa `Store` usa un objeto en memoria como respaldo y devuelve un resultado controlado. |
| Dependencia de una fuente externa | La tipografía Archivo se carga desde Google Fonts; sin internet se usa la fuente del sistema. | La hoja de estilos declara `system-ui` y `sans-serif` como respaldo. |
| Fechas relativas de demostración | El catálogo usa `desde(n)` para que los eventos queden siempre cerca de la fecha actual. | Es una decisión de demo; en producción las fechas deben fijarse en el catálogo real. |
| Sin auditoría ni trazabilidad | No hay historial de quién cambió qué ni cuándo. | Se reconoce como mejora futura; el alcance académico no lo requiere. |

> **Mensaje clave para la defensa:** el portal demuestra el flujo completo del asistente y la organización de datos en el cliente, pero no sustituye un sistema institucional de inscripciones. La transparencia sobre esta limitación es parte del diseño.

---

# 2. Análisis del caso y problemática

## 2.1. Planteamiento del problema

Eventia organiza entre tres y cinco eventos al año. Cada evento tiene varias charlas, cada charla tiene un ponente, una sala, un horario y un cupo. Los asistentes se enteran del programa por redes sociales, por correo o por recomendación. Para inscribirse, escriben a la empresa; una persona del equipo copia los datos en una hoja de cálculo y responde manualmente.

Con ese procedimiento aparecen problemas recurrentes:

1. **El programa se desactualiza.** Se publica un PDF o una imagen; cuando cambia un horario o una sala, hay que reenviar el archivo y confirmar que todos tengan la versión correcta.
2. **Las inscripciones se duplican.** Un mismo asistente escribe dos veces o se registra con dos correos; no hay una regla automática que lo impida.
3. **Se sobrepasa el cupo.** La hoja de cálculo no siempre está actualizada; el equipo confirma a más personas de las que caben en la sala.
4. **El asistente no sabe si quedó inscrito.** No hay confirmación inmediata ni un código estable para consultar.
5. **Los certificados se buscan a mano.** Si alguien pide su certificado, hay que revisar listas, correos y archivos; el proceso es lento y propenso a errores.
6. **No hay visibilidad del estado del evento.** El asistente no distingue con claridad si un evento es próximo, está en curso o ya finalizó.
7. **La información está dispersa.** Fechas, ponentes, salas y cupos viven en documentos distintos; cualquier consulta exige cruzar datos.

La situación se puede resumir así:

| Situación actual | Consecuencia | Situación deseada |
|---|---|---|
| Programa en PDF o imagen | Versiones desactualizadas y dudas | Programa consultable en línea, con estado y cupo visibles |
| Inscripción por mensajes | Duplicados, demoras y errores de transcripción | Formulario con validación inmediata y código de inscripción |
| Cupos en hoja de cálculo | Sobrecupo o cupos desaprovechados | Cálculo automático de cupos ocupados y libres |
| Confirmación manual | El asistente no tiene evidencia | Comprobante en pantalla con código único |
| Certificados por correo | Búsqueda manual y lenta | Verificación por código o por correo en segundos |
| Sin estado del evento | Confusión sobre inscripciones abiertas | Estado calculado: Próximo, En curso o Finalizado |
| Información dispersa | Mala experiencia y pérdida de tiempo | Una sola interfaz con programa, inscripciones y certificados |

## 2.2. Definición de la problemática y requerimientos

### 2.2.1. Problema central

> Los asistentes a los eventos de Eventia no cuentan con un medio único, claro e inmediato para consultar el programa, conocer la disponibilidad de cupos, inscribirse y verificar sus certificados; el equipo de la empresa compensa esa falta con trabajo manual, lo que genera duplicados, sobrecupos, demoras y una experiencia poco confiable.

### 2.2.2. Requerimientos funcionales

| ID | Requerimiento | Descripción | Prioridad | Implementación |
|---|---|---|---|---|
| RF-01 | Consultar eventos vigentes | Mostrar los eventos que no han finalizado y sus datos principales. | Alta | Vista `inicio`: `EVENTOS.filter(e => estado(e).activo)`. |
| RF-02 | Consultar programa | Listar todas las charlas con título, descripción, ponente, institución, evento, fecha, sala, hora y cupo. | Alta | Vista `programa` y función `tarjeta(c)`. |
| RF-03 | Buscar charlas | Buscar por título, nombre de ponente o sala, sin distinguir mayúsculas ni acentos. | Alta | `norm()` + filtro sobre título, ponente y sala. |
| RF-04 | Filtrar por evento | Mostrar solo las charlas del evento seleccionado. | Media | Chips con `data-ev` y estado `st.ev`. |
| RF-05 | Filtrar por disponibilidad | Mostrar solo las charlas que admiten inscripción. | Media | Checkbox “Solo con cupo” y función `abierta(c)`. |
| RF-06 | Inscribirse a una charla | Registrar nombre y correo en una charla con cupo. | Alta | Vista `inscripcion` y función `inscribir()`. |
| RF-07 | Validar datos | Exigir charla, nombre de al menos 3 caracteres y correo con formato válido. | Alta | Validación en el evento `submit` y expresiones regulares. |
| RF-08 | Evitar duplicados | Impedir que un mismo correo se inscriba dos veces a la misma charla. | Alta | Comparación normalizada por `charlaId` y `correo`. |
| RF-09 | Controlar cupos | No permitir inscripciones cuando el cupo está lleno o el evento finalizó. | Alta | `ocupados()`, `libres()` y `abierta()`. |
| RF-10 | Generar código | Asignar un código de inscripción único y legible. | Alta | `INS-{charlaId}-{id}` con relleno a tres dígitos. |
| RF-11 | Ver inscripciones | Listar las inscripciones guardadas en el navegador. | Alta | Vista `mis-inscripciones` y `pintarIns()`. |
| RF-12 | Ver comprobante | Mostrar un comprobante textual con los datos de la inscripción. | Media | Estado `st.comp` y bloque `<pre>`. |
| RF-13 | Cancelar inscripción | Permitir cancelar una inscripción local con confirmación en dos pasos. | Media | Estado `st.pend` y eliminación del arreglo local. |
| RF-14 | Guardar favoritos | Marcar y desmarcar charlas como guardadas. | Baja | `alternarFav()` y clave `eventia_u_fav_v2`. |
| RF-15 | Verificar certificado por código | Consultar un certificado por su código exacto. | Alta | Vista `certificados`, formulario `#formCod`. |
| RF-16 | Verificar certificado por correo | Listar los certificados asociados a un correo. | Alta | Formulario `#formCor` y filtro por correo. |
| RF-17 | Recordar perfil | Guardar nombre y correo para futuras inscripciones si el usuario lo autoriza. | Baja | Checkbox `#fRec` y clave `eventia_u_perfil_v2`. |
| RF-18 | Cambiar tema | Alternar entre tema oscuro y claro, y conservar la preferencia. | Baja | `data-theme` y clave `eventia_tema`. |
| RF-19 | Informar estado | Mostrar mensajes de error, éxito y estados vacíos. | Alta | `aviso()`, `role="alert"`, `role="status"` y `.vacio`. |
| RF-20 | Adaptarse a móvil | Mantener legibilidad y operabilidad en pantallas pequeñas. | Alta | CSS con `clamp()`, `auto-fit`, `minmax()` y menú que se reacomoda. |

### 2.2.3. Requerimientos no funcionales

| ID | Requerimiento | Criterio de aceptación |
|---|---|---|
| RNF-01 | Usabilidad | Un usuario nuevo debe poder inscribirse sin instrucciones externas en menos de 3 minutos. |
| RNF-02 | Responsividad | La interfaz debe funcionar entre 320 px y 1920 px de ancho sin scroll horizontal. |
| RNF-03 | Compatibilidad | Debe funcionar en versiones recientes de Chrome, Edge, Firefox y Safari. |
| RNF-04 | Rendimiento | La carga inicial debe ser rápida y las interacciones deben responder sin recargar la página. |
| RNF-05 | Accesibilidad | Etiquetas asociadas, foco visible, mensajes anunciados y navegación por teclado en los controles principales. |
| RNF-06 | Privacidad | No se envían datos a servidores; la información permanece en el navegador. |
| RNF-07 | Mantenibilidad | El catálogo debe estar separado de la lógica y ser fácil de editar. |
| RNF-08 | Portabilidad | El portal debe ser un archivo estático sin proceso de compilación. |
| RNF-09 | Tolerancia a fallos | Si `localStorage` falla, la aplicación debe seguir funcionando en memoria y avisar cuando corresponda. |
| RNF-10 | Consistencia visual | Colores, tipografía, botones, tarjetas y estados deben mantener una identidad única. |

### 2.2.4. Requerimientos operativos

| ID | Requerimiento | Descripción |
|---|---|---|
| RO-01 | Operación sin instalación | El usuario abre el archivo o la URL y usa el portal; no instala software. |
| RO-02 | Actualización del catálogo | El operador edita las constantes de datos y publica el archivo actualizado. |
| RO-03 | Reinicio de datos locales | El operador puede borrar las claves de `localStorage` para dejar el portal como nuevo. |
| RO-04 | Prueba manual | Existe una lista de casos de prueba para validar los flujos antes de publicar. |
| RO-05 | Publicación estática | El archivo puede alojarse en GitHub Pages, Netlify, Vercel o un servidor web simple. |
| RO-06 | Respaldo | El operador puede copiar el JSON de `localStorage` si necesita conservar datos de demostración. |

### 2.2.5. Trazabilidad problema → requerimiento → evidencia

| Problema | Requerimientos | Evidencia en el portal |
|---|---|---|
| Programa desactualizado | RF-01, RF-02, RF-19 | Vista de inicio y programa con estado del evento. |
| Duplicados | RF-08 | Mensaje “Ese correo ya está inscrito en esta charla”. |
| Sobrecupo | RF-09 | Botón deshabilitado “Sin cupos” y validación en `inscribir()`. |
| Falta de confirmación | RF-10, RF-11, RF-12 | Código `INS-...` y comprobante en “Mis inscripciones”. |
| Certificados manuales | RF-15, RF-16 | Búsqueda por código y por correo. |
| Estado confuso | RF-01, RF-19 | Etiquetas Próximo / En curso / Finalizado. |
| Información dispersa | RF-02, RF-14 | Tarjetas con todos los datos y favoritos. |

## 2.3. Objetivo principal y objetivos específicos

### Objetivo principal

Diseñar e implementar un portal web sin backend que permita a los asistentes de Eventia consultar el programa, inscribirse a las charlas con control de cupo y verificar certificados, manteniendo la información en el navegador y ofreciendo una experiencia clara, responsiva y accesible.

### Objetivos específicos

1. **Modelar** las entidades del negocio (evento, ponente, charla, inscripción y certificado) en estructuras de JavaScript.
2. **Publicar** el programa con búsqueda y filtros que permitan encontrar una charla por título, ponente, sala o evento.
3. **Implementar** el flujo de inscripción con validaciones de campos, control de cupo y prevención de duplicados.
4. **Persistir** las inscripciones, los favoritos y el perfil en `localStorage`, con respaldo en memoria.
5. **Generar** un código y un comprobante de inscripción que el asistente pueda consultar después.
6. **Habilitar** la verificación de certificados por código y por correo sobre un catálogo de demostración.
7. **Aplicar** principios de UI/UX: jerarquía visual, retroalimentación, prevención de errores y diseño responsivo.
8. **Documentar** la estructura, las reglas de negocio, el uso y el mantenimiento del portal.

## 2.4. Reglas de negocio

Las reglas siguientes son la fuente de verdad del comportamiento del portal. Todas están implementadas en el archivo único y se pueden verificar en el código.

| ID | Regla de negocio | Implementación |
|---|---|---|
| RN-01 | Un evento es **Próximo** si la fecha actual es menor que su fecha de inicio. | `estado(e)`: `h < e.fechaInicio`. |
| RN-02 | Un evento es **En curso** si la fecha actual está entre la fecha de inicio y la fecha de fin, inclusive. | `estado(e)`: caso contrario. |
| RN-03 | Un evento es **Finalizado** si la fecha actual es mayor que su fecha de fin. | `estado(e)`: `h > e.fechaFin`. |
| RN-04 | Solo se puede inscribir en charlas de eventos no finalizados. | `abierta(c)`: `estado(...).activo`. |
| RN-05 | Una charla está llena cuando los inscritos alcanzan el cupo. | `libres(c) = max(0, cupo - ocupados)`. |
| RN-06 | Los inscritos totales son los inscritos base del catálogo más las inscripciones locales de esa charla. | `ocupados(c) = c.inscritos + misIns().filter(...)`. |
| RN-07 | No se permite inscribir si la charla está llena o el evento finalizó. | `abierta(c)` y validación en `inscribir()`. |
| RN-08 | Un mismo correo no puede inscribirse dos veces a la misma charla. | Comparación de `charlaId` y `correo` normalizado. |
| RN-09 | El correo se guarda en minúsculas y sin espacios externos. | `correo.trim().toLowerCase()`. |
| RN-10 | El nombre debe tener al menos 3 caracteres. | Validación del formulario. |
| RN-11 | El correo debe cumplir el formato `usuario@dominio.ext`. | `correoOk()` con expresión regular. |
| RN-12 | El código de inscripción tiene el formato `INS-{charlaId}-{secuencial}`. | `"INS-" + charlaId + "-" + String(id).padStart(3, "0")`. |
| RN-13 | El identificador de una inscripción local es el máximo existente más uno. | `reduce((m, i) => Math.max(m, i.id), 0) + 1`. |
| RN-14 | La fecha de inscripción se guarda en formato ISO `AAAA-MM-DD`. | `fecha: hoy()`. |
| RN-15 | Cancelar una inscripción elimina solo el registro local; no modifica los inscritos base del catálogo. | `misIns().filter(x => x.id !== i)`. |
| RN-16 | La cancelación exige una segunda confirmación en el mismo botón. | Estado `st.pend`; el texto cambia a “¿Confirmar?”. |
| RN-17 | Los favoritos se guardan por identificador de charla y no se duplican. | `alternarFav()` agrega o quita el `id`. |
| RN-18 | El perfil se guarda solo si el usuario marca “Recordar mis datos”. | `#fRec.checked` → `Store.escribir(...)`; si no, `Store.borrar(...)`. |
| RN-19 | La preferencia de tema se conserva entre visitas. | `localStorage.setItem("eventia_tema", ...)`. |
| RN-20 | La verificación por código no distingue mayúsculas de minúsculas. | `cod.toUpperCase()` y comparación exacta. |
| RN-21 | La verificación por correo no distingue mayúsculas de minúsculas. | `cor.trim().toLowerCase()` y comparación exacta. |
| RN-22 | La búsqueda ignora acentos y mayúsculas. | `normalize("NFD")` + eliminación de diacríticos + `toLowerCase()`. |
| RN-23 | Los indicadores de inicio cuentan solo eventos vigentes y sus charlas. | `EVENTOS.filter(e => estado(e).activo)` y charlas asociadas. |
| RN-24 | Los cupos libres del inicio suman solo las charlas de eventos vigentes. | `ch.reduce((s, c) => s + libres(c), 0)`. |
| RN-25 | Un certificado es válido si su código existe en el catálogo o si su correo coincide con el buscado. | `CERTS.find(...)` y `CERTS.filter(...)`. |

### 2.4.1. Tabla de decisión: ¿se puede inscribir?

| Evento | Cupo disponible | Correo ya inscrito | Resultado |
|---|---|---|---|
| Próximo o En curso | Sí | No | **Permitido**: se crea la inscripción. |
| Próximo o En curso | Sí | Sí | **Rechazado**: “Ese correo ya está inscrito en esta charla.” |
| Próximo o En curso | No | — | **Rechazado**: botón “Sin cupos” / “Esa charla ya no admite inscripciones.” |
| Finalizado | — | — | **Rechazado**: botón “Evento finalizado”. |
| Charla inexistente | — | — | **Rechazado**: “Esa charla ya no admite inscripciones.” |

### 2.4.2. Políticas operativas del negocio

- **Cupo:** el cupo es por charla, no por evento. Una persona puede inscribirse a varias charlas distintas.
- **Identificación:** el correo es la identificación funcional del asistente; no hay usuario ni contraseña.
- **Confirmación:** la inscripción queda confirmada al mostrarse el código; el comprobante es la evidencia para el asistente.
- **Certificados:** solo se muestran los certificados incluidos en el catálogo de demostración; no se emiten certificados nuevos desde el portal.
- **Datos personales:** el portal no envía datos a ningún servidor; el usuario decide si desea recordar su perfil.
- **Contenido:** el catálogo es de demostración y puede reemplazarse por el catálogo real sin cambiar la lógica.

---

# 3. Diseño de la solución web y organización de datos

## 3.1. Modelado de información y estructura de datos en cliente

El portal maneja dos tipos de información:

1. **Catálogo base:** eventos, ponentes, charlas y certificados. Es información de solo lectura incluida en el código.
2. **Datos del usuario:** inscripciones, favoritos, perfil y preferencia de tema. Es información de lectura y escritura guardada en el navegador.

Esta separación es importante: el catálogo representa la oferta de Eventia y el usuario no lo modifica; los datos del usuario representan su actividad y sí cambian durante el uso.

### 3.1.1. Entidades y atributos del negocio

#### Evento

Representa un congreso, jornada, seminario o semana temática.

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `id` | entero | Sí | Identificador único del evento. | `1` |
| `nombre` | texto | Sí | Nombre comercial o académico del evento. | `Semana de la Ingeniería` |
| `fechaInicio` | fecha ISO | Sí | Primer día del evento (`AAAA-MM-DD`). | `2026-12-08` |
| `fechaFin` | fecha ISO | Sí | Último día del evento (`AAAA-MM-DD`). | `2026-12-10` |

**Datos derivados:** estado (`Próximo`, `En curso`, `Finalizado`) y si admite inscripciones (`activo`). No se almacenan; se calculan con `estado(e)`.

#### Ponente

Representa a la persona que dicta una o más charlas.

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `id` | entero | Sí | Identificador único del ponente. | `1` |
| `nombre` | texto | Sí | Nombre completo. | `Lucía Vargas` |
| `institucion` | texto | Sí | Universidad, laboratorio, instituto o centro al que pertenece. | `Universidad Mayor de San Andrés` |

#### Charla

Representa una sesión concreta dentro de un evento.

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `id` | entero | Sí | Identificador único de la charla. | `1` |
| `eventoId` | entero | Sí | Referencia al evento (`Evento.id`). | `1` |
| `ponenteId` | entero | Sí | Referencia al ponente (`Ponente.id`). | `1` |
| `titulo` | texto | Sí | Título de la charla. | `Introducción a la inteligencia artificial` |
| `descripcion` | texto | Sí | Resumen breve para el asistente. | `Conceptos clave y casos reales, sin fórmulas.` |
| `sala` | texto | Sí | Lugar donde se dicta. | `Auditorio` |
| `horaInicio` | hora `HH:MM` | Sí | Hora de inicio. | `09:00` |
| `cupo` | entero | Sí | Capacidad máxima de la sala para esa charla. | `60` |
| `inscritos` | entero | Sí | Inscritos base de demostración (personas ya registradas fuera del portal). | `41` |

**Datos derivados:** ocupados totales, cupos libres, porcentaje de ocupación y si la charla está abierta. Se calculan con `ocupados()`, `libres()`, `pct` y `abierta()`.

#### Inscripción

Representa la reserva de un asistente en una charla. Es la única entidad que el usuario crea desde el portal.

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `id` | entero | Sí | Identificador local de la inscripción. | `1` |
| `charlaId` | entero | Sí | Referencia a la charla (`Charla.id`). | `1` |
| `nombre` | texto | Sí | Nombre completo del asistente. | `Ana Torrez` |
| `correo` | texto | Sí | Correo normalizado en minúsculas. | `ana@demo.com` |
| `codigo` | texto | Sí | Código único de inscripción. | `INS-1-001` |
| `fecha` | fecha ISO | Sí | Fecha en que se realizó la inscripción. | `2026-12-03` |

#### Certificado

Representa un certificado de asistencia ya emitido. En el portal es información de solo lectura y de demostración.

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `codigo` | texto | Sí | Código único del certificado (clave de búsqueda). | `CERT-DEMO0001` |
| `asistente` | texto | Sí | Nombre del asistente certificado. | `Ana Torrez` |
| `correo` | texto | Sí | Correo asociado al certificado. | `ana@demo.com` |
| `charlaId` | entero | Sí | Referencia a la charla certificada. | `5` |
| `emision` | fecha ISO | Sí | Fecha de emisión. | `2026-10-27` |

#### Perfil recordado

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `nombre` | texto | Sí | Nombre que se reutiliza para prellenar el formulario. | `Ana Torrez` |
| `correo` | texto | Sí | Correo que se reutiliza para prellenar el formulario. | `ana@demo.com` |

#### Favorito

| Atributo | Tipo | Obligatorio | Descripción | Ejemplo |
|---|---|---|---|---|
| `charlaId` | entero | Sí | Identificador de la charla guardada. Se almacena como elemento de un arreglo. | `3` |

#### Preferencia de tema

| Valor | Descripción |
|---|---|
| `dark` | Tema oscuro (predeterminado del portal). |
| `light` | Tema claro. |

### 3.1.2. Relaciones entre entidades

```mermaid
erDiagram
    EVENTO ||--o{ CHARLA : contiene
    PONENTE ||--o{ CHARLA : dicta
    CHARLA ||--o{ INSCRIPCION : recibe
    CHARLA ||--o{ CERTIFICADO : acredita
    EVENTO {
        int id PK
        string nombre
        date fechaInicio
        date fechaFin
    }
    PONENTE {
        int id PK
        string nombre
        string institucion
    }
    CHARLA {
        int id PK
        int eventoId FK
        int ponenteId FK
        string titulo
        string descripcion
        string sala
        string horaInicio
        int cupo
        int inscritos
    }
    INSCRIPCION {
        int id PK
        int charlaId FK
        string nombre
        string correo
        string codigo
        date fecha
    }
    CERTIFICADO {
        string codigo PK
        string asistente
        string correo
        int charlaId FK
        date emision
    }
```

| Relación | Cardinalidad | Lectura |
|---|---|---|
| Evento → Charla | 1 a muchos | Un evento tiene varias charlas; una charla pertenece a un evento. |
| Ponente → Charla | 1 a muchos | Un ponente puede dictar varias charlas; una charla tiene un ponente. |
| Charla → Inscripción | 1 a muchos | Una charla recibe muchas inscripciones; una inscripción pertenece a una charla. |
| Charla → Certificado | 1 a muchos | Una charla puede acreditar varios certificados; un certificado corresponde a una charla. |

> **Nota:** el portal no implementa una base de datos relacional. Las relaciones se resuelven en memoria con las funciones `evento(id)`, `ponente(id)` y `charla(id)`, que buscan dentro de los arreglos. Los identificadores (`eventoId`, `ponenteId`, `charlaId`) cumplen el papel de claves foráneas.

### 3.1.3. Estructuras de datos en JavaScript

#### Constantes del catálogo

El catálogo se declara al inicio del script con `const`, en arreglos de objetos. Esto permite recorrerlo con métodos como `filter`, `find`, `map`, `reduce` y `sort` sin consultar un servidor.

```js
const EVENTOS = [
  { id: 1, nombre: "Semana de la Ingeniería", fechaInicio: desde(5), fechaFin: desde(7) },
  { id: 2, nombre: "Jornada de Datos y Software", fechaInicio: desde(21), fechaFin: desde(22) },
  { id: 3, nombre: "Congreso de Innovación 2026", fechaInicio: desde(-40), fechaFin: desde(-38) }
];

const PONENTES = [
  { id: 1, nombre: "Lucía Vargas", institucion: "Universidad Mayor de San Andrés" },
  { id: 2, nombre: "Marco Quispe", institucion: "Laboratorio de Software" },
  { id: 3, nombre: "Carla Mamani", institucion: "Instituto de Datos" },
  { id: 4, nombre: "Diego Rojas", institucion: "Centro de Ciberseguridad" }
];

const CHARLAS = [
  { id: 1, eventoId: 1, ponenteId: 1, titulo: "Introducción a la inteligencia artificial",
    descripcion: "Conceptos clave y casos reales, sin fórmulas.",
    sala: "Auditorio", horaInicio: "09:00", cupo: 60, inscritos: 41 },
  // ...
];

const CERTS = [
  { codigo: "CERT-DEMO0001", asistente: "Ana Torrez", correo: "ana@demo.com",
    charlaId: 5, emision: desde(-37) }
];
```

#### Funciones de acceso al catálogo

| Función | Firma | Propósito |
|---|---|---|
| `evento` | `evento(id)` | Devuelve el evento cuyo `id` coincide. |
| `ponente` | `ponente(id)` | Devuelve el ponente cuyo `id` coincide. |
| `charla` | `charla(id)` | Devuelve la charla cuyo `id` coincide. |

Las tres usan `Array.prototype.find`. Si no encuentran coincidencia, devuelven `undefined`; por eso el código valida la existencia antes de acceder a propiedades.

#### Capa de almacenamiento `Store`

El portal no escribe directamente en `localStorage` en cada función. Usa un objeto `Store` con tres operaciones:

```js
const mem = {};

const Store = {
  leer(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      if (v != null) return v;
    } catch {}
    return k in mem ? mem[k] : d;
  },
  escribir(k, v) {
    mem[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    return true;
  },
  borrar(k) {
    delete mem[k];
    try { localStorage.removeItem(k); } catch {}
  }
};
```

**Ventajas del diseño:**

- **Serialización centralizada:** todo se guarda como JSON; el resto del código trabaja con arreglos y objetos.
- **Respaldo en memoria:** si `localStorage` está bloqueado o lleno, `mem` conserva los datos durante la sesión actual.
- **Lectura tolerante a errores:** un JSON corrupto no rompe la aplicación; se devuelve el valor por defecto.
- **Borrado controlado:** `borrar()` elimina tanto de `localStorage` como de la memoria.

**Limitación:** el respaldo en memoria se pierde al recargar la página. El portal no muestra un aviso explícito cuando `localStorage` falla; el usuario solo nota que sus datos desaparecen. Es una mejora recomendada para producción.

#### Claves de almacenamiento

| Clave | Tipo de valor | Contenido | Ejemplo |
|---|---|---|---|
| `eventia_u_ins_v2` | arreglo de objetos | Inscripciones locales del usuario. | `[{ "id": 1, "charlaId": 1, ... }]` |
| `eventia_u_fav_v2` | arreglo de enteros | Identificadores de charlas favoritas. | `[1, 3]` |
| `eventia_u_perfil_v2` | objeto | Nombre y correo recordados. | `{ "nombre": "Ana Torrez", "correo": "ana@demo.com" }` |
| `eventia_tema` | texto | Tema visual seleccionado. | `"light"` |

**Ejemplo de JSON guardado en `localStorage`:**

```json
{
  "eventia_u_ins_v2": [
    {
      "id": 1,
      "charlaId": 1,
      "nombre": "Ana Torrez",
      "correo": "ana@demo.com",
      "codigo": "INS-1-001",
      "fecha": "2026-12-03"
    }
  ],
  "eventia_u_fav_v2": [2, 3],
  "eventia_u_perfil_v2": {
    "nombre": "Ana Torrez",
    "correo": "ana@demo.com"
  },
  "eventia_tema": "light"
}
```

#### Estado de la interfaz

Además de los datos persistidos, el portal mantiene un objeto de estado efímero:

```js
let st = { q: "", ev: 0, solo: false, pre: 0, pend: 0, comp: 0 };
```

| Propiedad | Tipo | Uso |
|---|---|---|
| `q` | texto | Término de búsqueda del programa. |
| `ev` | entero | Evento seleccionado en los chips (`0` = todos). |
| `solo` | booleano | Filtro “Solo con cupo”. |
| `pre` | entero | Charla preseleccionada al entrar a inscripción. |
| `pend` | entero | Inscripción pendiente de confirmación de cancelación. |
| `comp` | entero | Inscripción cuyo comprobante se está mostrando. |

Este estado **no** se guarda en `localStorage`: se pierde al recargar. Solo los datos del usuario (inscripciones, favoritos, perfil y tema) se conservan.

### 3.1.4. Reglas de validación y lógica de cálculo en el cliente

#### Validaciones del formulario de inscripción

| Campo | Regla | Mensaje | Implementación |
|---|---|---|---|
| Charla | Debe seleccionarse una charla válida y abierta. | “Selecciona una charla.” | `if (!id) er.charla = ...` y `inscribir()` valida `abierta(c)`. |
| Nombre | Mínimo 3 caracteres después de quitar espacios externos. | “Escribe tu nombre completo (mínimo 3 letras).” | `n.trim().length < 3`. |
| Correo | Formato `texto@dominio.ext`, sin espacios, con al menos 2 caracteres después del punto. | “Escribe un correo válido, por ejemplo nombre@dominio.com.” | `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`. |
| Duplicado | El mismo correo no puede repetir la misma charla. | “Ese correo ya está inscrito en esta charla.” | `l.some(i => i.charlaId === id && i.correo === correo)`. |
| Cupo | Debe haber al menos un cupo libre. | “Esa charla ya no admite inscripciones.” | `abierta(c)` y `libres(c) > 0`. |

La validación se ejecuta en el evento `submit` del formulario, con `preventDefault()` para evitar la recarga. Los errores se muestran en párrafos con `role="alert"`, se marca el campo con `aria-invalid="true"` y se enfoca el primer campo con error. El formulario usa `novalidate` para que la validación personalizada sea la que controle la experiencia, sin depender solo de los mensajes del navegador.

#### Funciones de cálculo

| Función | Fórmula / lógica | Propósito |
|---|---|---|
| `estado(e)` | Compara `hoy()` con `fechaInicio` y `fechaFin`. | Determina Próximo / En curso / Finalizado. |
| `ocupados(c)` | `c.inscritos + inscripciones locales de esa charla`. | Total de personas registradas. |
| `libres(c)` | `max(0, c.cupo - ocupados(c))`. | Cupos disponibles, sin valores negativos. |
| `abierta(c)` | `estado(evento).activo && libres(c) > 0`. | Decide si se muestra “Inscribirme” o un botón deshabilitado. |
| `pct` | `round(min(ocupados, cupo) / cupo * 100)`. | Porcentaje de la barra de ocupación. |
| `porFecha(a, b)` | Compara `fechaInicio + horaInicio` como texto. | Ordena las charlas cronológicamente. |
| `norm(t)` | `normalize("NFD")`, quita diacríticos y pasa a minúsculas. | Búsqueda tolerante a acentos y mayúsculas. |
| `correoOk(s)` | Expresión regular de correo. | Validación de formato. |

#### Algoritmo de estado del evento

```js
function estado(e) {
  const h = hoy();
  if (h < e.fechaInicio) return { t: "Próximo", on: false, activo: true };
  if (h > e.fechaFin)    return { t: "Finalizado", on: false, activo: false };
  return { t: "En curso", on: true, activo: true };
}
```

- `hoy()` construye la fecha local en formato `AAAA-MM-DD` usando `getFullYear`, `getMonth` y `getDate`, no `toISOString()`. Esto evita el desfase de un día que ocurre cuando se convierte a UTC.
- La comparación de cadenas ISO funciona porque el formato es lexicográficamente ordenable.
- Un evento que empieza y termina el mismo día se considera “En curso” durante ese día.

#### Algoritmo de disponibilidad

```js
const misIns = () => Store.leer(K.ins, []);
const ocupados = c => c.inscritos + misIns().filter(i => i.charlaId === c.id).length;
const libres = c => Math.max(0, c.cupo - ocupados(c));
const abierta = c => estado(evento(c.eventoId)).activo && libres(c) > 0;
```

**Observación:** `c.inscritos` es un valor base de demostración. Las inscripciones locales se suman encima. Si se cancelara una inscripción local, el cupo se libera; los inscritos base no cambian porque representan personas registradas fuera del portal.

#### Algoritmo de inscripción

```js
function inscribir(charlaId, nombre, correo) {
  const c = charla(charlaId);
  correo = String(correo).trim().toLowerCase();

  if (!c || !abierta(c)) {
    return { ok: false, error: "Esa charla ya no admite inscripciones." };
  }

  const l = misIns();
  if (l.some(i => i.charlaId === charlaId && i.correo === correo)) {
    return { ok: false, error: "Ese correo ya está inscrito en esta charla." };
  }

  const id = l.reduce((m, i) => Math.max(m, i.id), 0) + 1;
  const ins = {
    id,
    charlaId,
    nombre: String(nombre).trim(),
    correo,
    codigo: "INS-" + charlaId + "-" + String(id).padStart(3, "0"),
    fecha: hoy()
  };

  l.push(ins);
  Store.escribir(K.ins, l);
  return { ok: true, ins };
}
```

**Paso a paso:**

1. Busca la charla. Si no existe o no está abierta, rechaza la operación.
2. Normaliza el correo (minúsculas y sin espacios externos).
3. Lee las inscripciones locales y busca un duplicado para la misma charla.
4. Calcula el siguiente identificador local.
5. Construye el objeto de inscripción con el código y la fecha.
6. Agrega el objeto al arreglo y lo persiste.
7. Devuelve `{ ok: true, ins }` para que la vista muestre el código.

#### Algoritmo de verificación de certificados

```js
// Por código
const cod = $("#fCodigo").value.trim().toUpperCase();
const c = CERTS.find(x => x.codigo === cod);

// Por correo
const cor = $("#fCor").value.trim().toLowerCase();
const l = CERTS.filter(x => x.correo === cor);
```

La verificación por código exige coincidencia exacta después de normalizar a mayúsculas. La verificación por correo exige coincidencia exacta después de normalizar a minúsculas. Si no hay resultados, se muestra un mensaje de error; si hay varios, se listan todos separados por saltos de línea.

#### Cálculos de la página de inicio

```js
const v = EVENTOS.filter(e => estado(e).activo);
const ch = CHARLAS.filter(c => v.includes(evento(c.eventoId)));
const k = [
  [v.length, "Eventos vigentes"],
  [ch.length, "Charlas"],
  [ch.reduce((s, c) => s + libres(c), 0), "Cupos libres"],
  [PONENTES.length, "Ponentes"]
];
```

- **Eventos vigentes:** eventos Próximo o En curso.
- **Charlas:** charlas pertenecientes a esos eventos.
- **Cupos libres:** suma de cupos disponibles de esas charlas.
- **Ponentes:** total del catálogo (no se filtra por evento).

Los números se animan con `requestAnimationFrame` durante 1200 ms y una función de easing cúbica. Es un detalle visual, no un cálculo distinto.

#### Cálculo de la barra de ocupación

```js
const o = Math.min(ocupados(c), c.cupo);
const pct = Math.round(o / c.cupo * 100);
```

- Se limita `o` al cupo para que la barra no supere el 100 % si el catálogo tiene datos inconsistentes.
- La clase `hi` se aplica cuando `pct >= 80`, lo que cambia el color de la barra a un degradado de advertencia.
- La barra usa una variable CSS `--w` para el ancho, lo que evita concatenar estilos complejos en el HTML.

---

## 3.2. Diseño de arquitectura frontend (HTML, CSS y JavaScript)

### 3.2.1. Decisión arquitectónica: aplicación de una sola página y un solo archivo

El portal se implementó como una **SPA (Single Page Application)** contenida en un único archivo HTML. Las “páginas” no son documentos separados: son vistas generadas por JavaScript dentro de `<main id="v">`, y la navegación se controla con el fragmento de la URL (`location.hash`).

**¿Por qué un solo archivo?**

| Ventaja | Explicación |
|---|---|
| Portabilidad | Se copia, se envía o se publica sin dependencias locales ni compilación. |
| Simplicidad de despliegue | No hay rutas de servidor ni configuración de build. |
| Coherencia | HTML, CSS y JS están en un mismo lugar; no se rompe una ruta relativa. |
| Demostración académica | Facilita la revisión y la ejecución en cualquier computadora. |
| Sin backend | No requiere API, base de datos ni proceso de servidor. |

**Desventajas y cuándo cambiar:**

- El archivo crece y mezcla responsabilidades; para un equipo grande conviene separar en `datos.js`, `logica.js`, `vistas.js` y `estilos.css`.
- El contenido no está en el HTML inicial, lo que afecta el SEO y la accesibilidad sin JavaScript.
- No hay caché selectiva por archivo; cualquier cambio invalida todo el documento.

Para el alcance de una semana y tres integrantes, la simplicidad del archivo único pesa más que la separación estricta de archivos.

> **Trazabilidad de la generación.** El archivo único parte de la misma lógica y del mismo catálogo que la versión multipágina del portal (`Web/js/datos.js` y `Web/js/app.js`) y toma como referencia las hojas de estilo `Web/css/app.css`, `Web/styles.css` y `Web/usuario/usuario.css`. La consolidación permitió eliminar dependencias entre archivos y agregar mejoras de experiencia: tema claro/oscuro, animaciones de entrada, contadores, favoritos y una portada más completa. La versión multipágina queda como referencia, pero el documento se centra en el archivo autónomo, que es el que funciona sin depender de rutas o scripts externos.

### 3.2.2. Capas de la aplicación

| Capa | Responsabilidad | Evidencia en el código |
|---|---|---|
| **Presentación** | Estructura HTML, estilos y plantillas de las vistas. | `pintarTop()`, `V`, `tarjeta()`, `ph()`, CSS embebido. |
| **Dominio / reglas de negocio** | Estado del evento, cupos, duplicados, validaciones, códigos. | `estado()`, `ocupados()`, `libres()`, `abierta()`, `inscribir()`, `correoOk()`. |
| **Persistencia** | Lectura y escritura en `localStorage` con respaldo en memoria. | `Store`, claves `K`, `mem`. |
| **Enrutamiento** | Decidir qué vista mostrar según el hash. | `NAV`, `vista()`, `go()`, `render()`. |
| **Interacción** | Escuchar clics, entradas y cambios; delegar eventos. | `document.addEventListener("click", ...)`, `input`, `change`, `hashchange`. |
| **Estado efímero** | Conservar búsqueda, filtros y confirmaciones mientras la página está abierta. | Objeto `st`. |

### 3.2.3. Flujo de renderizado

```text
Usuario abre el archivo
        │
        ▼
Se ejecuta el script (strict mode)
        │
        ▼
Se declaran catálogo, Store, funciones y vistas
        │
        ▼
render()
  ├─ vista() lee location.hash
  ├─ pintarTop(v) dibuja header y navegación
  ├─ V[v]() genera el HTML de la vista
  ├─ init(v) conecta los eventos de esa vista
  ├─ reveal() activa animaciones de entrada
  ├─ contar() anima KPIs (solo inicio)
  └─ window.scrollTo(0, 0)
        │
        ▼
Usuario interactúa
  ├─ clic en enlaces/atajos → cambia el hash → hashchange → render()
  ├─ clic en favorito → alternarFav() → repinta la vista actual
  ├─ clic en chip → filtra → pintarLista()
  ├─ envío de formulario → valida → inscribir() → mensaje y código
  └─ cambio de tema → data-theme + localStorage
```

### 3.2.4. Enrutamiento por hash

| Ruta | Vista | Descripción |
|---|---|---|
| `#inicio` | `V.inicio()` | Portada, indicadores, próximas charlas, proceso, ponentes y contacto. |
| `#programa` | `V.programa()` | Listado completo con búsqueda y filtros. |
| `#inscripcion` | `V.inscripcion()` | Formulario de reserva. |
| `#mis-inscripciones` | `V["mis-inscripciones"]()` | Inscripciones locales y favoritos. |
| `#certificados` | `V.certificados()` | Verificación por código y por correo. |

La función `vista()` valida el hash:

```js
const vista = () => {
  const h = location.hash.slice(1);
  return NAV.some(n => n[0] === h) || h === "inscripcion" ? h : "inicio";
};
```

Si el hash no corresponde a una vista conocida (por ejemplo, `#loquesea`), el portal muestra Inicio. La vista `inscripcion` no aparece en el menú principal, pero es accesible desde los botones “Inscribirme” de las tarjetas y del hero.

**Ventajas del hash routing:**

- No requiere configuración de servidor para reescribir URLs.
- Funciona incluso al abrir el archivo con `file://`.
- Permite compartir un enlace directo a una vista (`...#programa`).

**Limitación:** el hash no se interpreta como una ruta real por los motores de búsqueda y no genera páginas indexables independientes.

### 3.2.5. Renderizado y delegación de eventos

El portal combina dos estrategias:

1. **Renderizado por vista:** cada función de `V` devuelve una cadena HTML que se asigna a `#v` con `innerHTML`. Después, `init(v)` conecta los eventos propios de esa vista (formularios, selector de charla, etc.).
2. **Delegación global:** un único listener en `document` atiende los clics sobre elementos con atributos `data-*` (`data-go`, `data-ins`, `data-fav`, `data-ev`, `data-comp`, `data-can`) y el botón de tema. Así, los elementos creados dinámicamente funcionan sin volver a registrar listeners.

```js
document.addEventListener("click", ev => {
  const t = ev.target, b = n => t.closest("[" + n + "]");

  if (b("data-go")) { go(b("data-go").dataset.go); return; }
  if (b("data-ins")) { st.pre = Number(b("data-ins").dataset.ins); go("inscripcion"); /* ... */ return; }
  if (b("data-fav")) { alternarFav(Number(b("data-fav").dataset.fav)); /* repintar */ return; }
  if (b("data-ev"))  { st.ev = Number(b("data-ev").dataset.ev); /* ... */ return; }
  if (b("data-comp")) { /* mostrar/ocultar comprobante */ return; }
  if (b("data-can"))  { /* confirmar y cancelar */ return; }
  if (t.closest("#tema")) { /* alternar tema */ }
});
```

**Cuidado con la delegación:** el listener global se ejecuta para todos los clics, incluidos los de formularios. Cada rama debe hacer `return` después de manejar su caso para no encadenar acciones no deseadas.

### 3.2.6. Organización del archivo

```text
Eventia — Portal de usuario.html
├── <head>
│   ├── metadatos (charset, viewport, título, viewport-fit)
│   ├── Google Fonts (Archivo)
│   └── <style> ... </style>   ← tokens, layout, componentes, temas, animaciones
├── <body>
│   ├── <header id="top"></header>   ← se llena con pintarTop()
│   ├── <main id="v"></main>         ← se llena con la vista activa
│   ├── <footer> ... </footer>       ← aviso de almacenamiento local
│   └── <script> ... </script>       ← catálogo, Store, lógica, vistas, eventos
```

**Ventaja de mantener el catálogo al inicio del script:** cualquier persona que necesite actualizar eventos, ponentes, charlas o certificados encuentra los datos en un bloque identificable, sin recorrer toda la lógica.

### 3.2.7. Dependencias y entorno

| Dependencia | Tipo | Uso | Riesgo |
|---|---|---|---|
| Google Fonts (Archivo) | Externa, opcional | Tipografía de la interfaz. | Sin internet se usa `system-ui`/`sans-serif`. |
| `localStorage` | API del navegador | Persistencia de datos del usuario. | Puede estar bloqueado o llenarse. |
| `IntersectionObserver` | API del navegador | Animaciones de entrada. | Navegadores muy antiguos no lo soportan; si la API falla, los elementos `.rv` pueden quedar con `opacity: 0`. Conviene agregar un fallback que muestre el contenido. |
| `requestAnimationFrame` | API del navegador | Animación de contadores. | Ampliamente soportada. |
| Sin frameworks | — | No hay React, Vue ni Bootstrap. | El código es más extenso, pero no hay dependencias que actualizar. |

**No hay proceso de compilación:** no se necesita Node, npm ni un bundler. El archivo se abre directamente o se sirve como estático.

## 3.3. Diseño de interfaces y pantallas

### 3.3.1. Principios de diseño aplicados

| Principio | Aplicación concreta |
|---|---|
| **Jerarquía visual** | Títulos grandes con degradado, subtítulos en gris, tarjetas con borde y acciones destacadas en naranja. |
| **Consistencia** | Una sola paleta, una sola tipografía, botones y tarjetas reutilizables en todas las vistas. |
| **Retroalimentación** | Mensajes de éxito/error, contador de resultados, estados vacíos, botones deshabilitados y confirmación de cancelación. |
| **Prevención de errores** | Validación antes de enviar, cupo visible, botón deshabilitado cuando no hay cupo, duplicados bloqueados. |
| **Reconocimiento antes que recuerdo** | El resumen de la charla muestra ponente, sala, hora, fecha y cupos antes de confirmar. |
| **Diseño responsivo** | Grids `auto-fit`, tipografía con `clamp()`, header que se reacomoda y contenido a ancho máximo. |
| **Accesibilidad** | Etiquetas, `aria-current`, `aria-pressed`, `aria-live`, `role="alert"`, foco visible en campos. |
| **Estética coherente** | Tema oscuro con acentos naranja, tarjetas redondeadas, sombras suaves y animaciones discretas. |

### 3.3.2. Sistema visual

#### Paleta (tema oscuro)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#0e1113` | Fondo principal. |
| `--bg2` | `#161a1d` | Fondo secundario, barras y bloques alternos. |
| `--card` | `#1b2024` | Tarjetas y superficies elevadas. |
| `--line` | `#2a3036` | Bordes y separadores. |
| `--tx` | `#f1ede7` | Texto principal. |
| `--mu` | `#a7adb4` | Texto secundario. |
| `--em` | `#ff7a2f` | Acento naranja claro. |
| `--em2` | `#e8601c` | Acento naranja principal (botones). |
| `--ok` | `#5fd38d` | Mensajes de éxito. |
| `--bad` | `#ff8a7a` | Mensajes de error. |

#### Tema claro

El tema claro redefine las mismas variables:

| Token | Valor claro |
|---|---|
| `--bg` | `#f6f2ec` |
| `--bg2` | `#ece6dd` |
| `--card` | `#fff` |
| `--line` | `#ddd5ca` |
| `--tx` | `#16191c` |
| `--mu` | `#555c63` |
| `--em` | `#b8420a` |
| `--ok` | `#14783d` |
| `--bad` | `#b3261e` |

El cambio se aplica con `data-theme="light"` en `<html>`. La preferencia se guarda en `eventia_tema` y se restaura al cargar.

#### Tipografía y espaciado

- **Fuente:** Archivo (400, 500, 600, 700, 800) con respaldo `system-ui, sans-serif`.
- **Tamaño base:** 16 px, interlineado 1.55.
- **Títulos:** `clamp()` para escalar entre móvil y escritorio; el `h1` del hero llega a 5 rem.
- **Contenedores:** ancho máximo de 1200 px y padding lateral fluido con `clamp(1rem, 5vw, 3rem)`.
- **Radios:** 12 px en botones e inputs, 18–20 px en tarjetas y KPIs.
- **Sombras:** suaves y localizadas; el botón principal usa una sombra naranja difusa.

### 3.3.3. Wireframes de las pantallas

> Los wireframes son esquemas de baja fidelidad. No representan el diseño final, sino la jerarquía y la ubicación de los elementos.

#### Vista 1: Inicio

```text
┌──────────────────────────────────────────────────────────────┐
│ [● Eventia]      Inicio  Programa  Mis inscripciones  Cert. [◐] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│              TUS EVENTOS, SIN CAOS.                          │
│           Tus datos, con claridad.                           │
│      Descripción breve de la propuesta de valor               │
│                                                              │
│           [ Ver programa ]   [ Inscribirme ]                  │
│                                                              │
│    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│    │ 2       │  │ 4       │  │ 69      │  │ 4       │        │
│    │ Eventos │  │ Charlas │  │ Cupos   │  │ Ponentes│        │
│    └─────────┘  └─────────┘  └─────────┘  └─────────┘        │
├──────────────────────────────────────────────────────────────┤
│  ✦ Semana de la Ingeniería ✦ Jornada de Datos ✦ ...          │  ← marquesina
├──────────────────────────────────────────────────────────────┤
│  QUIÉNES SOMOS              ┌────────┐ ┌────────┐ ┌────────┐  │
│  Texto + misión + visión    │ Eventos│ │Ponentes│ │Certif. │  │
├──────────────────────────────────────────────────────────────┤
│  PRÓXIMAS CHARLAS                                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │ [Próximo] ★  │ │ [Próximo] ★  │ │ [Próximo] ★  │          │
│  │ Título       │ │ Título       │ │ Título       │          │
│  │ Ponente      │ │ Ponente      │ │ Ponente      │          │
│  │ Evento/fecha │ │ Evento/fecha │ │ Evento/fecha │          │
│  │ Sala/hora    │ │ Sala/hora    │ │ Sala/hora    │          │
│  │ 41/60 ▓▓▓░   │ │ 25/25 ▓▓▓▓   │ │ 8/30 ▓░░░    │          │
│  │ [Inscribirme]│ │ [Sin cupos]  │ │ [Inscribirme]│          │
│  └──────────────┘ └──────────────┘ └──────────────┘          │
├──────────────────────────────────────────────────────────────┤
│  CÓMO FUNCIONA:  ① Explora   ② Inscríbete   ③ Certifícate    │
├──────────────────────────────────────────────────────────────┤
│  NUESTROS PONENTES:  [Avatar] Nombre / Institución ...        │
├──────────────────────────────────────────────────────────────┤
│  HABLA CON EVENTIA: correo · teléfono · dirección · horario   │
│                    [ Reservar mi lugar ]                      │
└──────────────────────────────────────────────────────────────┘
```

#### Vista 2: Programa

```text
┌──────────────────────────────────────────────────────────────┐
│ Header común                                                  │
├──────────────────────────────────────────────────────────────┤
│  PROGRAMA                                                     │
│  Todas las charlas con ponente, sala, horario y cupo.         │
├──────────────────────────────────────────────────────────────┤
│  [ Buscar por título, ponente o sala... ]  [ ] Solo con cupo  │
│                                            12 charlas         │
│  ( Todos ) ( Semana de la Ingeniería ) ( Jornada de Datos )   │
├──────────────────────────────────────────────────────────────┤
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │ Tarjeta      │ │ Tarjeta      │ │ Tarjeta      │          │
│  │ de charla    │ │ de charla    │ │ de charla    │          │
│  └──────────────┘ └──────────────┘ └──────────────┘          │
│  ┌──────────────┐ ...                                         │
│  └──────────────┘                                             │
└──────────────────────────────────────────────────────────────┘
```

#### Vista 3: Inscripción

```text
┌──────────────────────────────────────────────────────────────┐
│ Header común                                                  │
├──────────────────────────────────────────────────────────────┤
│  INSCRIPCIÓN                                                  │
│  Reserva tu lugar en una charla.                              │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐  │
│  │ RESUMEN DE LA CHARLA                                   │  │
│  │ Título · Ponente · Sala · Hora · Fecha · cupos libres  │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │ Charla        [ Selecciona una charla        ▼ ]       │  │
│  │               error debajo                             │  │
│  │ Nombre        [ ______________________________ ]        │  │
│  │               error debajo                             │  │
│  │ Correo        [ ______________________________ ]        │  │
│  │               error debajo                             │  │
│  │ [x] Recordar mis datos en este navegador               │  │
│  │ [ Reservar mi lugar ]                                  │  │
│  │ Mensaje de éxito o error                               │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

#### Vista 4: Mis inscripciones

```text
┌──────────────────────────────────────────────────────────────┐
│ Header común                                                  │
├──────────────────────────────────────────────────────────────┤
│  MIS INSCRIPCIONES                                            │
│  Tus reservas y las charlas que guardaste.                    │
├──────────────────────────────────────────────────────────────┤
│  INSCRIPCIONES                                                │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Título de la charla                                    │  │
│  │ Nombre · correo · fecha                                │  │
│  │ [INS-1-001]  [Comprobante]  [Cancelar]                 │  │
│  │ ┌────────────────────────────────────────────────────┐ │  │
│  │ │ EVENTIA · COMPROBANTE DE INSCRIPCIÓN               │ │  │
│  │ │ Código: ...                                        │ │  │
│  │ └────────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│  CHARLAS GUARDADAS                                            │
│  ┌──────────────┐ ┌──────────────┐                           │
│  │ Tarjeta ★    │ │ Tarjeta ★    │                           │
│  └──────────────┘ └──────────────┘                           │
└──────────────────────────────────────────────────────────────┘
```

#### Vista 5: Certificados

```text
┌──────────────────────────────────────────────────────────────┐
│ Header común                                                  │
├──────────────────────────────────────────────────────────────┤
│  CERTIFICADOS                                                 │
│  Verifica un código o busca los certificados de tu correo.    │
│  Para probar: CERT-DEMO0001 o ana@demo.com.                    │
├──────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐  ┌──────────────────────────┐  │
│  │ POR CÓDIGO               │  │ POR CORREO               │  │
│  │ [ CERT-XXXXXXXX ] [Ver]  │  │ [ tu@correo.com ] [Buscar]│  │
│  │ Mensaje de resultado     │  │ Mensaje de resultado     │  │
│  └──────────────────────────┘  └──────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### 3.3.4. Comportamiento responsivo

| Rango | Comportamiento |
|---|---|
| **Móvil (< 640 px)** | El header se divide en dos filas; la navegación baja debajo de la marca. Las tarjetas y KPIs se apilan en una columna. Los botones ocupan el ancho disponible cuando es necesario. |
| **Tableta (640–992 px)** | Los grids pasan a dos columnas; el hero reduce el tamaño del título; las tarjetas mantienen aire. |
| **Escritorio (> 992 px)** | Los grids muestran tres o más columnas; el contenido se centra con ancho máximo de 1200 px; el header permanece en una fila. |

El portal **no usa media queries**: la adaptación se logra con `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`, `clamp()` para tipografía y espaciados, `flex-wrap` en el header y `max-width` en los contenedores. Por eso los rangos de la tabla son aproximados: el cambio de columnas ocurre de forma fluida según el ancho disponible, no en un punto de quiebre exacto.

### 3.3.5. Estados de la interfaz

| Estado | Qué ve el usuario | Dónde |
|---|---|---|
| **Carga inicial** | Header y contenido aparecen juntos; no hay spinner porque los datos son locales. | Todas las vistas |
| **Vacío (sin inscripciones)** | “Aún no tienes inscripciones. Explora el programa.” | Mis inscripciones |
| **Vacío (sin favoritos)** | “Guarda charlas con la estrella para verlas aquí.” | Mis inscripciones |
| **Vacío (filtros sin resultados)** | “No hay charlas con esos filtros.” | Programa |
| **Charla llena** | Botón deshabilitado “Sin cupos”. | Tarjetas |
| **Evento finalizado** | Botón deshabilitado “Evento finalizado”. | Tarjetas |
| **Error de validación** | Mensaje rojo debajo del campo y borde/aria inválido. | Inscripción |
| **Éxito de inscripción** | “Inscripción confirmada. Tu código es …”. | Inscripción |
| **Duplicado** | “Ese correo ya está inscrito en esta charla.” | Inscripción |
| **Certificado encontrado** | “Certificado válido: …”. | Certificados |
| **Certificado no encontrado** | “No encontramos ese código…”. | Certificados |
| **Cancelación pendiente** | El botón cambia a “¿Confirmar?”. | Mis inscripciones |

---

# 4. Implementación y documentación operativa

## 4.1. Maquetación y estructura HTML (`Eventia — Portal de usuario.html`)

> **Equivalencia con la estructura solicitada.** La estructura del proyecto pedía documentar `index.html`. En esta solución el rol de página de entrada lo cumple el archivo único `Eventia — Portal de usuario.html`, que contiene el documento HTML completo y genera las vistas internas con JavaScript. No existe un `index.html` separado para este portal.

### 4.1.1. Estructura general del documento

El archivo tiene una estructura mínima de tres landmarks y un script:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Eventia | Portal de usuario</title>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>/* ... */</style>
</head>
<body>
  <header id="top"></header>
  <main id="v"></main>
  <footer>
    <b>Eventia</b>
    <small>Portal de usuario sin servidor: tus datos se guardan en este navegador.</small>
  </footer>
  <script>/* ... */</script>
</body>
</html>
```

| Elemento | Función |
|---|---|
| `<html lang="es">` | Declara el idioma para lectores de pantalla y motores de búsqueda. |
| `<meta charset="UTF-8">` | Permite tildes, eñes y símbolos sin corrupción. |
| `<meta name="viewport" ...>` | Hace que el ancho del layout coincida con el del dispositivo. `viewport-fit=cover` prepara el soporte de áreas seguras en móviles con notch. |
| `<title>` | Título de la pestaña: “Eventia \| Portal de usuario”. |
| Google Fonts | Carga la familia Archivo. |
| `<style>` | Todo el CSS del portal, embebido. |
| `<header id="top">` | Contenedor vacío que JavaScript llena con marca, navegación y botón de tema. |
| `<main id="v">` | Contenedor vacío donde se renderiza la vista activa. |
| `<footer>` | Aviso de almacenamiento local y marca. |
| `<script>` | Catálogo, lógica, vistas y eventos. |

> **Decisión deliberada:** el HTML inicial no contiene el contenido de las vistas. Esto reduce la duplicación y permite que una sola función genere cada pantalla. El costo es que sin JavaScript no se ve el portal; para un sitio institucional con SEO crítico convendría renderizar el contenido principal en HTML y usar JavaScript solo para la interacción.

### 4.1.2. Estructura semántica generada por las vistas

Aunque el HTML inicial sea mínimo, las plantillas generan etiquetas semánticas:

| Etiqueta | Uso |
|---|---|
| `<section>` | Cada bloque de contenido: hero, programa, inscripción, certificados, etc. |
| `<article>` | Cada tarjeta de charla. |
| `<h1>`, `<h2>`, `<h3>`, `<h4>` | Jerarquía de títulos. |
| `<nav>` | Navegación principal del header. |
| `<form>` | Formularios de inscripción y verificación. |
| `<label>` | Etiquetas asociadas a los campos. |
| `<input>`, `<select>`, `<button>` | Controles de entrada y acción. |
| `<ul>`, `<li>` | Lista de inscripciones. |
| `<pre>` | Comprobante de inscripción. |
| `<output>` | Contador de resultados del programa. |
| `<footer>` | Pie de página. |

### 4.1.3. Contenedores y puntos de anclaje

| Selector / ID | Tipo | Uso |
|---|---|---|
| `#top` | header | Header dinámico. |
| `#v` | main | Vista activa. |
| `#sobre` | section | Ancla “Quiénes somos” en Inicio. |
| `#q` | input | Búsqueda del programa. |
| `#solo` | checkbox | Filtro “Solo con cupo”. |
| `#cuenta` | output | Número de resultados. |
| `#lista` | div | Grid de tarjetas del programa. |
| `#resumen` | div | Resumen de la charla seleccionada. |
| `#formIns` | form | Formulario de inscripción. |
| `#fCharla` | select | Selección de charla. |
| `#fNombre` | input | Nombre del asistente. |
| `#fCorreo` | input | Correo del asistente. |
| `#fRec` | checkbox | Recordar perfil. |
| `#eCharla`, `#eNombre`, `#eCorreo` | p | Errores por campo. |
| `#msg` | p | Mensaje general de la inscripción. |
| `#ins` | ul | Lista de inscripciones locales. |
| `#favs` | div | Grid de charlas favoritas. |
| `#formCod` | form | Verificación por código. |
| `#fCodigo` | input | Código del certificado. |
| `#msgCod` | p | Resultado de la verificación por código. |
| `#formCor` | form | Búsqueda por correo. |
| `#fCor` | input | Correo para buscar certificados. |
| `#msgCor` | p | Resultado de la búsqueda por correo. |

### 4.1.4. Atributos de accesibilidad y validación

| Atributo | Dónde | Para qué |
|---|---|---|
| `aria-label` | Navegación, buscador, botón de tema, botón de favorito, campos de certificados. | Da un nombre accesible cuando no hay texto visible suficiente. |
| `aria-current="page"` | Enlace activo de la navegación. | Indica la vista actual. |
| `aria-pressed` | Botones de favorito y chips de evento. | Comunica si un botón de alternancia está activo. |
| `aria-live="polite"` | `#cuenta`, `#msg`, `#msgCod`, `#msgCor`. | Anuncia cambios sin interrumpir. |
| `role="alert"` | Errores por campo. | Lectura prioritaria del error. |
| `role="status"` | Mensajes de inscripción y certificados. | Estado no urgente. |
| `aria-invalid` | Campos con error. | Marca el campo como inválido. |
| `aria-hidden="true"` | Marquesina decorativa. | Evita que el lector lea contenido repetido. |
| `novalidate` | Formularios. | Permite controlar la validación con JavaScript. |
| `maxlength` | Nombre (100) y correo (120). | Limita entradas excesivas. |
| `autocomplete="name"` / `"email"` | Campos de inscripción. | Facilita el autocompletado. |
| `type="search"` | Buscador. | Semántica y comportamiento de búsqueda. |
| `type="email"` | Correo. | Teclado adecuado en móvil. |

### 4.1.5. Formularios y mensajes

**Formulario de inscripción:**

- `novalidate` para que la validación personalizada controle los mensajes.
- Cada campo tiene su `<label for="...">`.
- Cada campo tiene un párrafo de error asociado visualmente y con `role="alert"`.
- El botón de envío no se deshabilita durante el proceso porque la operación es síncrona y local; si se agrega persistencia remota, conviene deshabilitarlo y mostrar “Guardando…”.
- El checkbox de recordar perfil es opcional y no bloquea el envío.

**Formularios de certificados:**

- Son formularios independientes (`#formCod` y `#formCor`) con validación propia.
- El resultado se muestra en un párrafo con `role="status"`.
- El código se normaliza a mayúsculas; el correo, a minúsculas.

### 4.1.6. Pie de página

El pie es estático y cumple dos funciones:

1. **Marca:** recuerda el nombre de la empresa.
2. **Transparencia:** informa que el portal no tiene servidor y que los datos se guardan en el navegador.

Es un elemento de confianza: el usuario sabe desde el inicio que no está creando una cuenta en la nube.

## 4.2. Estilos y diseño visual responsivo con CSS

> **Equivalencia con la estructura solicitada.** La estructura pedía documentar `styles.css`. En este portal el CSS está embebido en el bloque `<style>` del archivo único; cumple el mismo rol que una hoja externa, pero se entrega junto con el HTML para que el portal sea autónomo. La versión multipágina del repositorio sí usa `Web/css/app.css`, `Web/styles.css` y `Web/usuario/usuario.css`.

### 4.2.1. Organización del CSS

El CSS está embebido en `<style>` y se organiza en este orden:

1. **Variables y tema** (`:root`, `[data-theme="light"]`).
2. **Reset y base** (`*`, `body`, `a`, `button`).
3. **Layout** (`header`, `main`, `.wrap`, `.hero`, `.ph`).
4. **Componentes** (`.btn`, `.card`, `.kpi`, `.tag`, `.bar`, `.chips`, `.in`, `.form`, `.li`, `pre`).
5. **Utilidades** (`.row`, `.split`, `.grid`, `.vacio`, `.ok`, `.bad`).
6. **Animaciones** (`.rv`, `@keyframes`).
7. **Responsive** (unidades fluidas, `clamp()`, `auto-fit`, `minmax()` y `flex-wrap`; sin media queries).

### 4.2.2. Variables CSS y tema

```css
:root {
  --bg: #0e1113;
  --bg2: #161a1d;
  --card: #1b2024;
  --line: #2a3036;
  --tx: #f1ede7;
  --mu: #a7adb4;
  --em: #ff7a2f;
  --em2: #e8601c;
  --ok: #5fd38d;
  --bad: #ff8a7a;
  color-scheme: dark;
  box-sizing: border-box;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

:root[data-theme="light"] {
  --bg: #f6f2ec;
  --bg2: #ece6dd;
  --card: #fff;
  --line: #ddd5ca;
  --tx: #16191c;
  --mu: #555c63;
  --em: #b8420a;
  --ok: #14783d;
  --bad: #b3261e;
  color-scheme: light;
}
```

**Ventajas de las variables:**

- Cambiar el tema es cambiar un atributo, no reescribir reglas.
- Los componentes usan `var(--...)`, así que heredan el tema automáticamente.
- `color-scheme` adapta controles nativos (scrollbars, campos) al tema.

**Áreas seguras:** `env(safe-area-inset-top/bottom)` y `viewport-fit=cover` evitan que el header o el pie queden debajo del notch o de la barra gestual en móviles.

### 4.2.3. Componentes principales

| Componente | Clases | Comportamiento |
|---|---|---|
| Botón | `.btn`, `.btn.em`, `.btn.sm` | Borde, fondo, hover con elevación, variante naranja y tamaño pequeño. |
| Botón de tema | `.tg` | Circular de 40 × 40 px; alterna tema. |
| Marca | `.brand` | Nombre con punto naranja pulsante. |
| Navegación | `nav`, `nav a` | Píldoras; estado activo con fondo y borde inferior. |
| Hero | `.hero` | Fondo con dos círculos difuminados animados; contenido centrado. |
| KPI | `.kpis`, `.kpi` | Grid autoajustable; número grande en naranja. |
| Marquesina | `.mq` | Cinta infinita con eventos y frases; decorativa. |
| Tarjeta | `.card` | Superficie con borde, radio 20 px y elevación al hover. |
| Etiqueta de estado | `.tag`, `.tag.on` | Próximo/Finalizado en gris; En curso en naranja. |
| Favorito | `.fav` | Estrella de 40 × 40 px; `aria-pressed` refleja el estado. |
| Barra de ocupación | `.bar`, `.bar i`, `.bar.hi` | Ancho con variable `--w`; naranja normal, rojo si ≥ 80 %. |
| Encabezado de página | `.ph` | Título y subtítulo de vistas internas. |
| Buscador | `.tb`, `.in` | Campo con foco naranja; layout flexible. |
| Chips | `.chips`, `.chip` | Filtros de evento; estado activo con `aria-pressed="true"`. |
| Formulario | `.form`, `.err`, `.ok`, `.bad` | Grid de campos, errores y mensajes. |
| Lista de inscripciones | `.li` | Fila flexible con separador inferior. |
| Comprobante | `pre` | Bloque de texto preformateado, fondo secundario y ancho completo. |
| Layout dividido | `.split` | Dos columnas autoajustables para certificados. |
| Estado vacío | `.vacio` | Texto gris para listas sin contenido. |

### 4.2.4. Layout y responsividad

- **Header sticky:** `position: sticky` con `backdrop-filter: blur(12px)` y fondo semitransparente. En móvil, `flex-wrap: wrap` permite que la navegación baje.
- **Contenedores:** `.wrap` usa `max-width: 1200px` y `padding` fluido con `clamp()`.
- **Grids:** `repeat(auto-fit, minmax(260px, 1fr))` para tarjetas, KPIs y ponentes. No se necesitan media queries para cada grid.
- **Hero:** `h1` con `clamp(2.4rem, 1.2rem + 5vw, 5rem)`; se adapta sin saltos bruscos.
- **Formularios:** ancho máximo de 560 px para evitar líneas de texto demasiado largas.
- **Tablas:** el portal no usa tablas HTML; las listas y tarjetas son naturalmente responsivas.
- **Botones:** padding suficiente para tocar en móvil; el favorito y el tema tienen 40 × 40 px como mínimo.

### 4.2.5. Animaciones y movimiento

| Animación | Dónde | Propósito |
|---|---|---|
| `pulse` | Punto de la marca | Dar vida a la identidad sin distraer. |
| `float` | Círculos del hero | Profundidad visual. |
| `shine` | Texto con degradado | Sensación de movimiento en el título. |
| `mq` | Marquesina | Mostrar eventos y frases de forma continua. |
| `.rv` + `IntersectionObserver` | Tarjetas y secciones | Aparición suave al hacer scroll. |
| Contadores | KPIs de inicio | Animar el número de 0 al valor final. |

**Buenas prácticas aplicadas:**

- Las animaciones usan `transform` y `opacity` (más baratas para el navegador) salvo el degradado del texto.
- `IntersectionObserver` deja de observar un elemento después de animarlo (`unobserve`), evitando trabajo innecesario.
- La marquesina es `aria-hidden="true"` porque es decorativa y repite información.

**Mejora pendiente:** no se incluyó `@media (prefers-reduced-motion: reduce)` para desactivar animaciones a quienes lo prefieren. Es una mejora de accesibilidad recomendada.

### 4.2.6. Estilos de estado y feedback

- `.err` en rojo para errores por campo.
- `.ok` en verde para éxito.
- `.bad` en rojo para error general.
- `.vacio` en gris para listas vacías.
- `.btn:disabled` reduce la opacidad y quita la elevación; comunica que la acción no está disponible.
- `.bar.hi` cambia a un degradado rojo cuando la ocupación es alta.
- `.tag.on` resalta el estado “En curso”.

### 4.2.7. Limitaciones del CSS

- No hay estilos de impresión (`@media print`); si se imprime la página, el header sticky y los fondos oscuros pueden consumir tinta. Para un comprobante imprimible convendría una hoja de impresión específica.
- No hay soporte explícito para `prefers-color-scheme`; el tema inicial es oscuro hasta que el usuario lo cambie o exista una preferencia guardada.
- La tipografía depende de Google Fonts; sin conexión se usa la fuente del sistema.
- El uso intensivo de `color-mix()` y `backdrop-filter` requiere navegadores modernos; en navegadores antiguos el header puede perder el desenfoque, pero el contenido sigue legible.
- No se declara una estrategia de contraste verificada con WCAG; se recomienda una auditoría formal.

## 4.3. Interactividad y lógica del lado del cliente con JavaScript

> **Equivalencia con la estructura solicitada.** La estructura pedía documentar `script.js`. En este portal el JavaScript está embebido en el bloque `<script>` del archivo único; cumple el mismo rol que un archivo externo. La versión multipágina del repositorio separa la lógica en `Web/js/datos.js` y `Web/js/app.js`.

### 4.3.1. Orden de ejecución

El script se ejecuta al final del `<body>`, cuando el DOM ya existe. Usa `"use strict"` para evitar variables globales accidentales y errores silenciosos. El orden es:

1. Utilidades generales: `$`, `esc`, `iso`, `hoy`, `desde`, `fl`.
2. Claves de almacenamiento `K`.
3. Catálogo: `EVENTOS`, `PONENTES`, `CHARLAS`, `CERTS`.
4. Capa de persistencia: `mem`, `Store`.
5. Funciones de negocio: `evento`, `ponente`, `charla`, `norm`, `estado`, `misIns`, `ocupados`, `libres`, `abierta`, `porFecha`, `correoOk`, `inscribir`, `favs`, `esFav`, `alternarFav`.
6. Estado de interfaz `st`, navegación `NAV`, `vista`, `go`.
7. Plantillas: `tarjeta`, `ph`, objeto `V`.
8. Funciones de render: `pintarLista`, `pintarIns`, `aviso`, `detalle`, `init`, `reveal`, `contar`, `pintarTop`, `render`.
9. Listeners globales: clic, input, change, hashchange.
10. Carga de tema y primera llamada a `render()`.

### 4.3.2. Utilidades

| Función | Firma | Qué hace |
|---|---|---|
| `$` | `$(selector, raíz = document)` | Atajo de `querySelector`. |
| `esc` | `esc(valor)` | Escapa `&`, `<`, `>`, `"`, `'` para insertar texto en HTML sin inyección. |
| `iso` | `iso(fecha)` | Convierte un `Date` local a `AAAA-MM-DD`. |
| `hoy` | `hoy()` | Devuelve la fecha actual en ISO local. |
| `desde` | `desde(n)` | Devuelve la fecha de hoy más `n` días (puede ser negativa). |
| `fl` | `fl("AAAA-MM-DD")` | Formatea una fecha ISO a texto legible en español: “8 dic 2026”. |
| `norm` | `norm(texto)` | Quita acentos, pasa a minúsculas y normaliza para buscar. |

**Sobre `esc()`:** es la defensa principal contra inyección de HTML. Se aplica a títulos, descripciones, nombres, correos, instituciones, salas y códigos antes de interpolarlos en las plantillas. Los valores numéricos y las constantes controladas no se escapan porque no provienen del usuario.

**Sobre las fechas:** `iso()` usa los getters locales (`getFullYear`, `getMonth`, `getDate`) en lugar de `toISOString()`. Así se evita que una fecha local se convierta al día anterior o siguiente por el huso horario UTC. `fl()` construye un `Date` con año, mes y día locales para formatear sin desfase.

### 4.3.3. Vistas y plantillas

| Vista | Método | Contenido |
|---|---|---|
| Inicio | `V.inicio()` | Hero, KPIs, marquesina, “Quiénes somos”, próximas charlas, “Cómo funciona”, ponentes y contacto. |
| Programa | `V.programa()` | Encabezado, buscador, checkbox, chips y grid de tarjetas. |
| Inscripción | `V.inscripcion()` | Resumen de charla, formulario, errores y mensaje. |
| Mis inscripciones | `V["mis-inscripciones"]()` | Lista de inscripciones y grid de favoritos. |
| Certificados | `V.certificados()` | Dos formularios y dos áreas de resultado. |

La función `tarjeta(c)` es la plantilla más reutilizada: se usa en Inicio, Programa, Mis inscripciones y favoritos. Recibe una charla y construye:

- Etiqueta de estado del evento.
- Botón de favorito con `aria-pressed`.
- Título y descripción escapados.
- Ponente e institución.
- Evento y fecha legible.
- Sala y hora.
- Ocupación y barra.
- Acción: “Inscribirme” si está abierta; “Sin cupos” o “Evento finalizado” si no.

```js
function tarjeta(c) {
  const e = evento(c.eventoId);
  const p = ponente(c.ponenteId);
  const s = estado(e);
  const o = Math.min(ocupados(c), c.cupo);
  const pct = Math.round(o / c.cupo * 100);
  const f = esFav(c.id);

  const acc = abierta(c)
    ? `<button class="btn em sm" data-ins="${c.id}">Inscribirme</button>`
    : `<button class="btn sm" disabled>${s.activo ? "Sin cupos" : "Evento finalizado"}</button>`;

  return `<article class="card rv">
    <div class="top">
      <span class="tag ${s.on ? "on" : ""}">${s.t}</span>
      <button class="fav" data-fav="${c.id}" aria-pressed="${f}"
        aria-label="${f ? "Quitar de guardadas" : "Guardar charla"}">${f ? "★" : "☆"}</button>
    </div>
    <h4>${esc(c.titulo)}</h4>
    <p>${esc(c.descripcion)}</p>
    <p><b>${esc(p.nombre)}</b> · ${esc(p.institucion)}</p>
    <p>${esc(e.nombre)} · ${fl(e.fechaInicio)}</p>
    <p>${esc(c.sala)} · ${esc(c.horaInicio)}</p>
    <p>${o} / ${c.cupo} inscritos</p>
    <div class="bar ${pct >= 80 ? "hi" : ""}" style="--w:${pct}%"><i></i></div>
    ${acc}
  </article>`;
}
```

**Punto de defensa:** la tarjeta es una función pura de presentación: recibe datos y devuelve HTML. No modifica el estado ni guarda nada. Eso facilita reutilizarla en varias vistas y razonar sobre su comportamiento.

### 4.3.4. Render de la lista y de las inscripciones

**`pintarLista()`** aplica los filtros del programa y vuelve a dibujar el grid:

```js
function pintarLista() {
  const l = CHARLAS
    .filter(c =>
      (!st.ev || c.eventoId === st.ev) &&
      (!st.solo || abierta(c)) &&
      norm(c.titulo + " " + ponente(c.ponenteId).nombre + " " + c.sala).includes(norm(st.q))
    )
    .sort(porFecha);

  $("#lista").innerHTML = l.map(tarjeta).join("") ||
    '<p class="vacio">No hay charlas con esos filtros.</p>';

  $("#cuenta").textContent = l.length + (l.length === 1 ? " charla" : " charlas");
  reveal();
}
```

- **Filtro por evento:** si `st.ev` es `0`, no filtra.
- **Filtro por cupo:** si `st.solo` es verdadero, exige `abierta(c)`.
- **Búsqueda:** concatena título, ponente y sala; normaliza y compara con el término normalizado.
- **Orden:** `porFecha` ordena por fecha del evento y hora de la charla.
- **Estado vacío:** si no hay resultados, muestra un mensaje en lugar de un grid vacío.
- **Contador:** “1 charla” o “N charlas”, anunciado por `aria-live`.

**`pintarIns()`** dibuja las inscripciones locales y los favoritos:

```js
function pintarIns() {
  const l = misIns();

  $("#ins").innerHTML = l.length
    ? l.map(i => {
        const c = charla(i.charlaId);
        const el = evento(c.eventoId);
        return `<li class="li">
          <div>
            <strong>${esc(c.titulo)}</strong>
            <small>${esc(i.nombre)} · ${esc(i.correo)} · ${fl(el.fechaInicio)}</small>
          </div>
          <div class="row">
            <span class="tag on">${esc(i.codigo)}</span>
            <button class="btn sm" data-comp="${i.id}">Comprobante</button>
            <button class="btn sm" data-can="${i.id}">${st.pend === i.id ? "¿Confirmar?" : "Cancelar"}</button>
          </div>
          ${st.comp === i.id ? `<pre>EVENTIA · COMPROBANTE DE INSCRIPCIÓN
Código: ${esc(i.codigo)}
Asistente: ${esc(i.nombre)} (${esc(i.correo)})
Charla: ${esc(c.titulo)}
Evento: ${esc(el.nombre)}
Fecha: ${el.fechaInicio} ${esc(c.horaInicio)}
Sala: ${esc(c.sala)}</pre>` : ""}
        </li>`;
      }).join("")
    : '<li class="vacio">Aún no tienes inscripciones. Explora el programa.</li>';

  $("#favs").innerHTML = favs().map(charla).filter(Boolean).map(tarjeta).join("") ||
    '<p class="vacio">Guarda charlas con la estrella para verlas aquí.</p>';

  reveal();
}
```

**Detalles importantes:**

- `favs().map(charla).filter(Boolean)` convierte identificadores en charlas y descarta las que ya no existen en el catálogo. Es una defensa simple contra datos huérfanos.
- `st.pend` permite la confirmación en dos pasos sin usar `confirm()`: el primer clic cambia el texto; el segundo elimina.
- `st.comp` permite mostrar u ocultar el comprobante sin abrir una nueva ventana.
- El comprobante se construye con `esc()` en los campos que provienen del usuario.

### 4.3.5. Eventos y ciclo de interacción

| Evento | Selector / condición | Acción |
|---|---|---|
| `click` | `[data-go]` | Cambia el hash a la vista indicada. |
| `click` | `[data-ins]` | Guarda la charla preseleccionada y navega a inscripción. |
| `click` | `[data-fav]` | Alterna el favorito y repinta la vista actual. |
| `click` | `[data-ev]` | Cambia el filtro de evento y actualiza `aria-pressed`. |
| `click` | `[data-comp]` | Muestra u oculta el comprobante de una inscripción. |
| `click` | `[data-can]` | Primer clic: pide confirmación; segundo: cancela. |
| `click` | `#tema` | Alterna `data-theme` y guarda la preferencia. |
| `input` | `#q` | Actualiza `st.q` y repinta la lista en cada tecla. |
| `change` | `#solo` | Actualiza `st.solo` y repinta. |
| `change` | `#fCharla` | Actualiza el resumen de la charla seleccionada. |
| `submit` | `#formIns` | Valida, inscribe y muestra el código. |
| `submit` | `#formCod` | Busca el certificado por código. |
| `submit` | `#formCor` | Busca certificados por correo. |
| `hashchange` | `window` | Vuelve a renderizar la vista. |

**Flujo de inscripción paso a paso:**

1. El usuario llega a `#inscripcion` desde el hero, una tarjeta o el menú.
2. Si viene de una tarjeta, `st.pre` contiene el `id` de la charla y el `<select>` la preselecciona.
3. Al cambiar la charla, `res()` actualiza el resumen con ponente, sala, hora, fecha y cupos libres.
4. Al enviar, se validan charla, nombre y correo.
5. Si hay errores, se muestran por campo, se marca `aria-invalid` y se corta el envío.
6. Si no hay errores, `inscribir()` vuelve a validar la disponibilidad y el duplicado.
7. Si la operación falla, se muestra el error devuelto.
8. Si tiene éxito, se guarda o borra el perfil según el checkbox, se muestra el código y se actualiza el resumen.
9. El usuario puede ir a “Mis inscripciones” para ver el comprobante o cancelar.

**Flujo de cancelación:**

1. El usuario pulsa “Cancelar”.
2. El botón cambia a “¿Confirmar?” y se guarda `st.pend = id`.
3. La confirmación permanece activa hasta que se pulse de nuevo el mismo botón. Si se pulsa el botón de otra inscripción, la confirmación se traslada a esa; no hay temporizador ni reinicio automático.
4. Si vuelve a pulsar el mismo botón, se elimina la inscripción local y se repinta la lista.
5. No se usa `confirm()` del navegador; la confirmación es parte de la interfaz y se puede probar con teclado.

### 4.3.6. Persistencia y recuperación

**Escritura:**

- `inscribir()` guarda el arreglo completo de inscripciones en `eventia_u_ins_v2`.
- `alternarFav()` guarda el arreglo de identificadores en `eventia_u_fav_v2`.
- El checkbox de perfil guarda `{ nombre, correo }` en `eventia_u_perfil_v2` o borra la clave.
- El botón de tema guarda `"light"` o `"dark"` en `eventia_tema`.

**Lectura:**

- `misIns()` lee `eventia_u_ins_v2` y devuelve `[]` si no existe o está corrupto.
- `favs()` lee `eventia_u_fav_v2` y devuelve `[]` si no existe.
- `Store.leer(K.perfil, null)` devuelve `null` si no hay perfil.
- Al cargar, el script lee `eventia_tema` y aplica el tema.

**Recuperación:**

- Si `localStorage` lanza una excepción (modo privado, cuota llena, política del navegador), `Store.escribir()` sigue guardando en `mem` y devuelve `true`.
- Si el JSON está corrupto, `Store.leer()` captura el error y devuelve el valor por defecto.
- Al recargar, los datos que solo estaban en `mem` se pierden. El portal no avisa de esta situación; es una mejora pendiente.

### 4.3.7. Seguridad del lado del cliente

| Riesgo | Mitigación aplicada | Límite |
|---|---|---|
| Inyección de HTML | `esc()` en todos los campos que provienen del usuario o del catálogo. | No es un saneador completo de HTML; si se insertara HTML deliberadamente, habría que usar una librería específica. |
| XSS por datos guardados | Los datos de `localStorage` se escapan antes de renderizar. | Cualquier script en el mismo origen puede leer `localStorage`; no hay aislamiento real. |
| Suplantación | No hay autenticación; cualquiera puede usar cualquier correo. | El portal es público por diseño. |
| Manipulación de certificados | La validez se calcula en el cliente. | Un usuario puede modificar el archivo o el almacenamiento; no es una verificación oficial. |
| Exposición de datos | No se envían datos a servidores. | Los datos quedan visibles en las herramientas de desarrollo del navegador. |
| Dependencia de CDN | Solo se carga una fuente. | Un CDN comprometido podría servir CSS malicioso; para producción conviene alojar la fuente localmente. |

**Recomendaciones para producción:**

- No almacenar datos sensibles (documentos, contraseñas, datos de pago) en `localStorage`.
- Servir el sitio con HTTPS.
- Agregar una política de seguridad de contenido (CSP) y evitar scripts inline.
- Validar y firmar los certificados en un backend si se requiere validez legal.
- Separar el catálogo del código y firmarlo o versionarlo.

### 4.3.8. Rendimiento

| Aspecto | Implementación | Observación |
|---|---|---|
| Carga | Un solo archivo, sin frameworks, sin imágenes en el portal. | La fuente externa es la principal petición de red. |
| Render | `innerHTML` con plantillas de cadena. | Suficiente para 5 charlas; para cientos conviene virtualizar o paginar. |
| Búsqueda | Filtro en cada tecla sobre 5 elementos. | No hay debounce; con catálogos grandes conviene agregarlo. |
| Persistencia | Lectura de `localStorage` en `ocupados()` por cada tarjeta. | Para catálogos grandes conviene cachear las inscripciones en memoria. |
| Animaciones | `transform`, `opacity`, `requestAnimationFrame`, `IntersectionObserver`. | Buenas prácticas de bajo costo. |
| Memoria | Arreglos pequeños; sin listeners por tarjeta. | La delegación global evita fugas por listeners repetidos. |

### 4.3.9. Mantenibilidad y evolución

**Fortalezas:**

- Catálogo separado al inicio del script.
- Funciones de negocio pequeñas y con nombres claros.
- Plantilla de tarjeta reutilizable.
- Capa `Store` centraliza la persistencia.
- Sin dependencias de frameworks que actualizar.

**Deudas técnicas:**

- Todo el código vive en un archivo; conviene dividirlo si el proyecto crece.
- No hay pruebas automatizadas.
- No hay validación de esquema del catálogo (por ejemplo, que `eventoId` exista).
- No hay manejo explícito de errores de `localStorage` en la interfaz.
- La búsqueda no usa `debounce`.
- No hay soporte de internacionalización; los textos están en español.
- No hay exportación/importación de datos del usuario.

## 4.4. Documentación de manuales de uso y operación

### 4.4.1. Manual de usuario

#### Requisitos para usar el portal

- Un navegador moderno: Chrome, Edge, Firefox o Safari en versión reciente.
- JavaScript habilitado.
- Conexión a internet solo para cargar la tipografía; el resto funciona sin conexión.
- No se requiere cuenta, instalación ni permisos especiales.

#### Cómo abrir el portal

| Escenario | Pasos |
|---|---|
| **Archivo local** | Descargar o ubicar `Eventia — Portal de usuario.html` y abrirlo con doble clic o arrastrarlo al navegador. |
| **Sitio publicado** | Entrar a la URL del portal (por ejemplo, GitHub Pages) y esperar la carga. |
| **Servidor local** | Ejecutar `npx serve Web/usuario` o similar y abrir la URL que indique la herramienta. |

> **Recomendación:** si se va a publicar, renombrar el archivo a `portal.html` o `index.html` para evitar espacios, guiones largos y URL codificadas.

#### Recorrido por la interfaz

**Header (siempre visible):**

- **Marca “Eventia”**: vuelve al inicio.
- **Inicio**: portada con la propuesta de valor y los indicadores.
- **Programa**: listado completo de charlas.
- **Mis inscripciones**: reservas locales y favoritos.
- **Certificados**: verificación por código o correo.
- **Botón circular ◐**: alterna tema claro/oscuro.

**Inicio:**

- **Hero:** botones “Ver programa” e “Inscribirme”.
- **Indicadores:** eventos vigentes, charlas, cupos libres y ponentes.
- **Próximas charlas:** las tres charlas abiertas más cercanas.
- **Cómo funciona:** explica los tres pasos (explorar, inscribirse, certificarse).
- **Ponentes:** nombres e instituciones.
- **Contacto:** datos de ejemplo y botón “Reservar mi lugar”.

#### Tarea 1: consultar el programa

1. Pulsar **Programa** en el header.
2. Leer las tarjetas: estado, título, descripción, ponente, evento, fecha, sala, hora y ocupación.
3. Usar el buscador para filtrar por título, ponente o sala.
4. Usar los chips para filtrar por evento.
5. Marcar **“Solo con cupo”** para ocultar las charlas llenas o de eventos finalizados.
6. Leer el contador a la derecha: “N charlas”.

**Resultado esperado:** el grid se actualiza sin recargar la página y muestra solo las charlas que cumplen los filtros. Si no hay coincidencias, aparece “No hay charlas con esos filtros.”

#### Tarea 2: inscribirse a una charla

1. En una tarjeta con botón **“Inscribirme”**, pulsar el botón.
2. El portal abre la vista **Inscripción** con la charla preseleccionada.
3. Revisar el resumen: título, ponente, sala, hora, fecha y cupos libres.
4. Escribir el **nombre completo** (mínimo 3 caracteres).
5. Escribir el **correo electrónico** (formato válido).
6. Opcional: marcar **“Recordar mis datos en este navegador”**.
7. Pulsar **“Reservar mi lugar”**.

**Resultado esperado:** aparece “Inscripción confirmada. Tu código es **INS-…**”. La inscripción se guarda en el navegador y el cupo se actualiza en la tarjeta.

**Si hay errores:**

| Mensaje | Causa | Solución |
|---|---|---|
| “Selecciona una charla.” | No se eligió una charla. | Elegir una opción del desplegable. |
| “Escribe tu nombre completo (mínimo 3 letras).” | Nombre vacío o demasiado corto. | Escribir nombre y apellido. |
| “Escribe un correo válido…” | Formato incorrecto. | Usar `nombre@dominio.com`. |
| “Ese correo ya está inscrito en esta charla.” | Ya existe una inscripción con ese correo para esa charla. | Usar otro correo o revisar “Mis inscripciones”. |
| “Esa charla ya no admite inscripciones.” | La charla se llenó o el evento finalizó. | Elegir otra charla. |

#### Tarea 3: consultar y cancelar inscripciones

1. Pulsar **Mis inscripciones**.
2. Revisar la lista: título, nombre, correo, fecha, código y acciones.
3. Pulsar **“Comprobante”** para mostrar el texto completo.
4. Pulsar **“Cancelar”** una vez: el botón cambia a **“¿Confirmar?”**.
5. Pulsar de nuevo para confirmar la cancelación.

**Resultado esperado:** la inscripción desaparece de la lista y el cupo local se libera. Si se pulsa el botón de otra inscripción antes de confirmar, la confirmación se traslada a esa y la primera no se cancela.

#### Tarea 4: guardar favoritos

1. En cualquier tarjeta, pulsar la estrella **☆**.
2. La estrella cambia a **★** y la charla se guarda.
3. Ir a **Mis inscripciones** para ver las charlas guardadas.
4. Pulsar de nuevo la estrella para quitarla.

**Resultado esperado:** los favoritos persisten al recargar y se muestran en la sección “Charlas guardadas”.

#### Tarea 5: verificar un certificado

**Por código:**

1. Pulsar **Certificados**.
2. En “Por código”, escribir `CERT-DEMO0001`.
3. Pulsar **“Verificar”**.
4. Leer el resultado: nombre, charla, evento, código y fecha de emisión.

**Por correo:**

1. En “Por correo”, escribir `ana@demo.com`.
2. Pulsar **“Buscar”**.
3. Leer todos los certificados asociados.

**Resultado esperado:** si el código o el correo existen, se muestra “Certificado válido” con el detalle. Si no, se muestra un mensaje de error.

> **Importante:** los certificados son de demostración. La verificación es local y no constituye una validación oficial.

#### Tarea 6: cambiar el tema

1. Pulsar el botón **◐** en el header.
2. El fondo, las tarjetas y los textos cambian a tema claro.
3. Volver a pulsar para regresar al tema oscuro.
4. Recargar la página: el tema elegido se conserva.

**Resultado esperado:** el cambio es inmediato y persiste en `localStorage` bajo la clave `eventia_tema`.

#### Preguntas frecuentes del usuario

| Pregunta | Respuesta |
|---|---|
| ¿Necesito crear una cuenta? | No. El portal no tiene registro ni contraseña. |
| ¿Mis datos se envían a un servidor? | No. Se guardan en el navegador de este dispositivo. |
| ¿Puedo ver mis inscripciones en otro dispositivo? | No. Cada navegador guarda sus propios datos. |
| ¿Qué pasa si borro el historial o los datos del navegador? | Se pierden las inscripciones, favoritos y perfil guardados. Conserva tu código. |
| ¿Puedo inscribirme a varias charlas? | Sí, siempre que cada una tenga cupo y no repitas el mismo correo en la misma charla. |
| ¿Puedo cancelar? | Sí, desde “Mis inscripciones”, con confirmación en dos pasos. |
| ¿El certificado es oficial? | No. Es una demostración académica; la validez oficial requiere un sistema con backend. |
| ¿Por qué no veo mi certificado? | Porque el correo o el código no están en el catálogo de demostración. |
| ¿Por qué el cupo no baja al cancelar? | Porque el cupo base incluye inscritos externos; solo se libera tu inscripción local. |
| ¿La página funciona sin internet? | Sí, excepto la tipografía, que tiene respaldo del sistema. |

### 4.4.2. Manual técnico y de operación

#### Actualizar el catálogo

El catálogo está en las constantes `EVENTOS`, `PONENTES`, `CHARLAS` y `CERTS`, al inicio del `<script>`.

**Eventos:**

```js
const EVENTOS = [
  { id: 1, nombre: "Semana de la Ingeniería", fechaInicio: "2026-12-08", fechaFin: "2026-12-10" },
  { id: 2, nombre: "Jornada de Datos y Software", fechaInicio: "2026-12-24", fechaFin: "2026-12-25" }
];
```

- `id` debe ser único.
- `fechaInicio` y `fechaFin` deben usar `AAAA-MM-DD`.
- `fechaFin` no debería ser anterior a `fechaInicio`.
- Para la demo se puede usar `desde(n)`; para producción conviene fijar fechas reales.

**Ponentes:**

```js
const PONENTES = [
  { id: 1, nombre: "Lucía Vargas", institucion: "Universidad Mayor de San Andrés" }
];
```

**Charlas:**

```js
const CHARLAS = [
  {
    id: 1,
    eventoId: 1,
    ponenteId: 1,
    titulo: "Introducción a la inteligencia artificial",
    descripcion: "Conceptos clave y casos reales, sin fórmulas.",
    sala: "Auditorio",
    horaInicio: "09:00",
    cupo: 60,
    inscritos: 41
  }
];
```

**Reglas de integridad del catálogo:**

| Regla | Verificación |
|---|---|
| `eventoId` debe existir en `EVENTOS`. | Buscar el `id` antes de guardar. |
| `ponenteId` debe existir en `PONENTES`. | Buscar el `id` antes de guardar. |
| `cupo` debe ser mayor que cero. | Validar manualmente. |
| `inscritos` debe estar entre 0 y `cupo`. | Si es mayor, la barra se limita al 100 %, pero el dato sigue siendo inconsistente. |
| `horaInicio` debe usar `HH:MM` de 24 horas. | Mantener el formato para que el orden funcione. |
| `id` de charla debe ser único. | No repetir. |

**Certificados:**

```js
const CERTS = [
  {
    codigo: "CERT-DEMO0001",
    asistente: "Ana Torrez",
    correo: "ana@demo.com",
    charlaId: 5,
    emision: "2026-10-27"
  }
];
```

- `codigo` debe ser único y legible.
- `correo` debe estar en minúsculas para que la búsqueda funcione.
- `charlaId` debe existir para que el detalle se muestre correctamente.

#### Reiniciar los datos locales

**Opción A: desde la interfaz del navegador**

1. Abrir las herramientas de desarrollo (F12).
2. Ir a **Application** o **Almacenamiento**.
3. Seleccionar **Local Storage** para el origen del portal.
4. Eliminar las claves:
   - `eventia_u_ins_v2`
   - `eventia_u_fav_v2`
   - `eventia_u_perfil_v2`
   - `eventia_tema`
5. Recargar la página.

**Opción B: desde la consola**

```js
localStorage.removeItem("eventia_u_ins_v2");
localStorage.removeItem("eventia_u_fav_v2");
localStorage.removeItem("eventia_u_perfil_v2");
localStorage.removeItem("eventia_tema");
location.reload();
```

**Opción C: borrar todos los datos del sitio** desde la configuración del navegador. Esto afecta a todas las claves del origen, no solo a las de Eventia.

#### Respaldo y restauración manual

El portal no tiene una función de exportación. Para conservar datos de demostración:

1. Abrir la consola del navegador.
2. Ejecutar:

```js
copy(JSON.stringify({
  ins: JSON.parse(localStorage.getItem("eventia_u_ins_v2") || "[]"),
  fav: JSON.parse(localStorage.getItem("eventia_u_fav_v2") || "[]"),
  perfil: JSON.parse(localStorage.getItem("eventia_u_perfil_v2") || "null"),
  tema: localStorage.getItem("eventia_tema")
}, null, 2));
```

3. Pegar el resultado en un archivo de texto.
4. Para restaurar, usar `localStorage.setItem(...)` con el JSON correspondiente.

> **Mejora recomendada:** agregar botones de “Exportar datos” e “Importar datos” en la interfaz para que el usuario no dependa de la consola.

#### Publicación

| Opción | Pasos | Consideraciones |
|---|---|---|
| **GitHub Pages** | Subir el archivo a la rama de publicación (por ejemplo, `gh-pages`) o a la carpeta configurada. | Evitar espacios y caracteres especiales en el nombre. Verificar que la ruta de la fuente sea accesible. |
| **Netlify / Vercel** | Arrastrar la carpeta o conectar el repositorio; no requiere build. | Configurar el directorio de publicación en `Web/usuario` o donde esté el archivo. |
| **Servidor web simple** | Copiar el archivo a la carpeta pública del servidor. | Asegurar que el servidor entregue `.html` con `text/html; charset=utf-8`. |
| **Uso local** | Abrir el archivo con doble clic. | `localStorage` funciona por origen; en `file://` el comportamiento puede variar entre navegadores. |

#### Checklist antes de publicar

- [ ] Los eventos tienen fechas coherentes y al menos uno está vigente.
- [ ] Cada charla tiene `eventoId` y `ponenteId` existentes.
- [ ] Los cupos son mayores que cero y los inscritos base no superan el cupo.
- [ ] Los certificados de demostración tienen correos en minúsculas y `charlaId` válido.
- [ ] El nombre del archivo no tiene espacios ni guiones largos (recomendado).
- [ ] Se probó en móvil y escritorio.
- [ ] Se probó el flujo de inscripción con un correo nuevo y con uno duplicado.
- [ ] Se probó el flujo de cupo lleno y evento finalizado.
- [ ] Se probó la verificación de certificados por código y por correo.
- [ ] Se probó el cambio de tema y la persistencia al recargar.
- [ ] Se revisó la consola del navegador sin errores.
- [ ] Se actualizó la documentación si cambió el catálogo o las reglas.

### 4.4.3. Casos de prueba manuales

| ID | Escenario | Pasos | Resultado esperado |
|---|---|---|---|
| CP-01 | Carga inicial | Abrir el archivo. | Se muestra Inicio con header, hero, KPIs y tarjetas; sin errores en consola. |
| CP-02 | Navegación | Pulsar cada enlace del header. | Cambia la vista sin recargar; el enlace activo tiene `aria-current="page"`. |
| CP-03 | Hash inválido | Abrir `#loquesea`. | Se muestra Inicio. |
| CP-04 | Búsqueda por título | En Programa, escribir “inteligencia”. | Se muestra solo la charla correspondiente. |
| CP-05 | Búsqueda con acentos | Escribir “inteligencia” y “Inteligéncia”. | Ambos términos encuentran el mismo resultado. |
| CP-06 | Filtro por evento | Pulsar el chip de un evento. | Solo se muestran charlas de ese evento y el chip queda activo. |
| CP-07 | Filtro solo con cupo | Marcar “Solo con cupo”. | Se ocultan las charlas llenas o finalizadas. |
| CP-08 | Inscripción válida | Elegir charla, nombre y correo válidos; enviar. | Se muestra código `INS-...`; la inscripción aparece en Mis inscripciones. |
| CP-09 | Nombre corto | Escribir “Al” y enviar. | Error “Escribe tu nombre completo…”; no se crea la inscripción. |
| CP-10 | Correo inválido | Escribir “ana” y enviar. | Error de correo válido; no se crea la inscripción. |
| CP-11 | Sin charla | Enviar sin seleccionar. | Error “Selecciona una charla.” |
| CP-12 | Duplicado | Inscribirse dos veces con el mismo correo y charla. | Segundo intento rechazado con mensaje de duplicado. |
| CP-13 | Cupo lleno | Intentar inscribirse en una charla con `libres = 0`. | Botón “Sin cupos” deshabilitado; si se fuerza, `inscribir()` rechaza. |
| CP-14 | Evento finalizado | Intentar inscribirse en una charla de evento finalizado. | Botón “Evento finalizado” deshabilitado. |
| CP-15 | Comprobante | Pulsar “Comprobante” en una inscripción. | Se muestra el texto con código, nombre, correo, charla, evento, fecha y sala. |
| CP-16 | Cancelación | Pulsar “Cancelar” dos veces. | La inscripción desaparece; el cupo local se libera. |
| CP-17 | Cancelación trasladada | Pulsar “Cancelar” una vez en una inscripción y luego “Cancelar” en otra. | La primera no se cancela; la confirmación pasa a la segunda. |
| CP-18 | Favoritos | Pulsar la estrella y recargar. | La charla sigue marcada y aparece en “Charlas guardadas”. |
| CP-19 | Perfil recordado | Inscribirse con “Recordar mis datos” marcado; volver a inscripción. | Nombre y correo aparecen prellenados. |
| CP-20 | Perfil no recordado | Inscribirse sin marcar la opción. | El formulario queda vacío en la siguiente visita. |
| CP-21 | Certificado por código | Buscar `CERT-DEMO0001`. | Se muestra el detalle del certificado. |
| CP-22 | Certificado inexistente | Buscar `CERT-XXXX`. | Mensaje “No encontramos ese código…”. |
| CP-23 | Certificado por correo | Buscar `ana@demo.com`. | Se muestra el certificado asociado. |
| CP-24 | Correo sin certificados | Buscar `nadie@demo.com`. | Mensaje “No hay certificados emitidos para ese correo.” |
| CP-25 | Tema | Alternar tema y recargar. | El tema elegido se conserva. |
| CP-26 | Persistencia | Inscribirse, recargar y abrir Mis inscripciones. | La inscripción sigue visible. |
| CP-27 | Almacenamiento bloqueado | Probar en modo privado con almacenamiento restringido. | La app sigue funcionando en memoria; los datos se pierden al recargar. |
| CP-28 | Responsividad | Probar a 320 px, 768 px y 1440 px. | No hay scroll horizontal; el contenido se apila y sigue siendo legible. |
| CP-29 | Teclado | Recorrer con Tab los enlaces, campos y botones. | El foco es visible y las acciones se pueden activar con Enter/Espacio. |
| CP-30 | Consola limpia | Abrir todas las vistas. | No hay errores de JavaScript. |

### 4.4.4. Criterios de aceptación

El portal se considera aceptado cuando:

1. Se abre en un navegador moderno sin instalar dependencias.
2. Las cinco vistas son accesibles desde la navegación o desde los botones.
3. El programa se puede buscar y filtrar por evento y disponibilidad.
4. Una inscripción válida genera un código y se conserva al recargar.
5. Un correo duplicado en la misma charla se rechaza.
6. Una charla llena o un evento finalizado no permite inscribirse.
7. La cancelación requiere confirmación y elimina la inscripción local.
8. Los favoritos y el tema persisten.
9. La verificación de certificados funciona por código y por correo con los datos de demostración.
10. La interfaz es legible y operable en móvil y escritorio.
11. Los mensajes de error y éxito son claros y accesibles.
12. La consola no muestra errores durante los flujos principales.

### 4.4.5. Problemas conocidos y mejoras sugeridas

| Problema / mejora | Impacto | Propuesta |
|---|---|---|
| Datos solo en el navegador | Pérdida al borrar datos o cambiar de dispositivo. | Agregar backend o exportación/importación de JSON. |
| Sin autenticación | Cualquiera puede usar cualquier correo. | Agregar verificación por correo o inicio de sesión. |
| Certificados de demostración | No tienen validez oficial. | Integrar emisión y firma en un servidor. |
| Catálogo estático | Requiere editar código para actualizar. | Mover el catálogo a un JSON o a un CMS/API. |
| Sin `prefers-reduced-motion` | Usuarios sensibles al movimiento no pueden desactivar animaciones. | Agregar media query y un control de preferencia. |
| Sin estilos de impresión | El comprobante no se imprime de forma óptima. | Agregar `@media print` y un botón “Imprimir comprobante”. |
| Sin exportación de datos | El respaldo depende de la consola. | Botones “Exportar” e “Importar”. |
| Sin `debounce` en búsqueda | Recalcula en cada tecla. | Aplicar `debounce` si el catálogo crece. |
| Sin pruebas automatizadas | Regresiones manuales. | Agregar pruebas con Playwright o Vitest. |
| Sin auditoría | No se sabe quién cambió qué. | Registrar eventos en un backend. |
| Fechas de demo relativas | El catálogo cambia según el día. | Fijar fechas reales para producción. |
| Dependencia de Google Fonts | Sin internet cambia la tipografía. | Alojar la fuente localmente. |

---

# 5. Apéndices y anexos

## Apéndice 1. Transcripción de entrevista con el cliente / dueño del negocio

### Ficha de la entrevista

| Campo | Detalle |
|---|---|
| **Caso** | Eventia — organización de eventos académicos y técnicos |
| **Empresa** | Eventia |
| **Entrevistado** | Lic. Rodrigo Salazar, Propietario y Director General |
| **Perfil** | Dueño y responsable operativo; sin formación técnica en software |
| **Entrevistadores** | Equipo de desarrollo (3 integrantes) |
| **Fecha** | 24 de noviembre de 2026 |
| **Duración** | 60 minutos |
| **Modalidad** | Presencial, oficina de Eventia |
| **Objetivo** | Levantar el problema, las reglas del negocio, los datos y las prioridades para una solución web sin backend |

> **Nota metodológica.** Esta es una transcripción editada de la entrevista de levantamiento. Se eliminaron muletillas y repeticiones para facilitar la lectura, pero se conservaron las ideas, las reglas y el tono del cliente. Los datos personales y de contacto se presentan como ejemplo académico. La entrevista se realizó en el marco de un caso simulado de PyME; el cliente no aportó soluciones técnicas, solo describió su operación y sus necesidades. La regla de advertencia por respuestas genéricas no fue necesaria: el equipo respondió con ejemplos concretos del negocio.

---

**Dueño:** Hola, gracias por atender mi solicitud. Soy el dueño de la empresa y necesitamos ayuda urgente para organizar nuestro negocio. Antes de empezar, ¿cuántas personas participarán en este proyecto (1, 2, 3 o máximo 4)?

**Equipo:** Somos tres personas. Podemos cubrir el levantamiento, el diseño y la implementación en una semana.

**Dueño:** Perfecto. Les cuento: la empresa se llama **Eventia**. Organizamos congresos, jornadas y seminarios para universidades, institutos y empresas. No somos una productora grande; somos un equipo pequeño y hacemos todo nosotros.

**Equipo:** ¿Cuántos eventos manejan al año?

**Dueño:** Entre tres y cinco eventos grandes, y varios talleres pequeños. Cada evento tiene su programa, sus ponentes, sus salas y su cupo. Ahora mismo tenemos tres eventos en marcha: la Semana de la Ingeniería, la Jornada de Datos y Software, y el Congreso de Innovación, que ya pasó.

**Equipo:** ¿Cómo publican hoy el programa?

**Dueño:** Lo armamos en Word o en una presentación, lo pasamos a PDF y lo mandamos por WhatsApp o por correo. También lo publicamos como imagen en redes. El problema es que, si cambia un horario o una sala, tenemos que volver a mandar el archivo y avisar uno por uno. Siempre hay alguien con la versión vieja.

**Equipo:** ¿Y cómo se inscriben los asistentes?

**Dueño:** Nos escriben. Unos por WhatsApp, otros por correo, otros por Instagram. Nosotros copiamos el nombre y el correo en una hoja de Excel. Es un trabajo manual y, cuando hay muchos, se nos pasan cosas.

**Equipo:** ¿Qué tipo de errores aparecen?

**Dueño:** Se repiten inscripciones, se nos duplican correos, a veces confirmamos a más gente de la que entra en la sala y tenemos que pedir disculpas. También nos pasa que alguien dice “yo me inscribí” y no lo encontramos en la hoja. No tenemos una forma rápida de demostrarle que sí o que no.

**Equipo:** ¿Cómo controlan el cupo?

**Dueño:** Por sala. Por ejemplo, el auditorio tiene 60, un laboratorio tiene 25, una sala tiene 30. Lo anotamos en la hoja, pero no se actualiza solo. Si alguien cancela, a veces no lo descontamos. Es un desorden.

**Equipo:** ¿Y los certificados?

**Dueño:** Es otra historia. Cuando termina el evento, revisamos quién asistió y armamos los certificados uno por uno. Si alguien pide una copia, tenemos que buscar en correos, en listas y en archivos. Nos gustaría que la persona pudiera verificar su certificado con un código, como hacen otras instituciones.

**Equipo:** Entendemos. ¿Qué es lo que más les duele hoy?

**Dueño:** La desorganización. No es solo el tiempo; es la imagen. Si una persona se inscribe y no le confirmamos, piensa que no nos importa. Si le decimos que hay cupo y luego no hay, quedamos mal. Queremos que el asistente sienta que todo está claro.

**Equipo:** ¿Qué debería poder hacer una persona desde la web?

**Dueño:** Primero, ver el programa completo: qué charlas hay, quién las da, a qué hora, en qué sala y si quedan cupos. Segundo, inscribirse sin escribirnos. Tercero, recibir algo que le sirva para demostrar que se inscribió. Y cuarto, buscar su certificado cuando termine el evento.

**Equipo:** ¿La inscripción tendría algún costo?

**Dueño:** No. En estos eventos la inscripción es gratuita. Solo necesitamos saber cuántas personas vienen para preparar la sala y los materiales. No queremos cobrar por la web ni manejar tarjetas.

**Equipo:** ¿Necesitan que el asistente cree una cuenta con contraseña?

**Dueño:** No, para nada. Mientras más pasos, más gente se cae. Con el nombre y el correo nos basta. Eso sí, no queremos que la misma persona se inscriba cinco veces a la misma charla.

**Equipo:** ¿Una persona puede inscribirse a varias charlas?

**Dueño:** Sí, claro. Puede ir a una charla en la mañana y a otra en la tarde. Lo que no queremos es que use el mismo correo dos veces para la misma charla. Ahí ya es un error.

**Equipo:** ¿Qué pasa si la sala se llena?

**Dueño:** No se puede inscribir más. Antes de confirmar, la persona tiene que ver que ya no hay cupo. Si igual se inscribe, nos genera un problema con la universidad y con el ponente.

**Equipo:** ¿Y si el evento ya pasó?

**Dueño:** Tampoco debería dejar inscribirse. Ya no tiene sentido. Debería decir “evento finalizado” o algo así, para que la gente no se confunda.

**Equipo:** ¿Cómo distinguen un evento próximo de uno en curso?

**Dueño:** Por las fechas. Si todavía no empieza, es próximo. Si está pasando, está en curso. Si ya terminó, finalizado. Queremos que eso se vea claro en la tarjeta o en la lista.

**Equipo:** ¿Qué datos de cada charla son indispensables?

**Dueño:** El título, una descripción corta, el ponente, la institución del ponente, el evento al que pertenece, la fecha, la hora, la sala y el cupo. Y sería bueno ver cuántos se han inscrito, para que la persona sepa qué tan llena está.

**Equipo:** ¿Nos puede dar un ejemplo real de su programa?

**Dueño:** Sí. En la Semana de la Ingeniería tenemos “Introducción a la inteligencia artificial”, con Lucía Vargas, de la Universidad Mayor de San Andrés, en el Auditorio a las 09:00, para 60 personas. También “C++ moderno para sistemas”, con Marco Quispe, en el Lab 3 a las 11:00, para 25. En la Jornada de Datos está “Modelado de bases de datos con SQL Server”, con Carla Mamani, y “Seguridad web para principiantes”, con Diego Rojas. Y el Congreso de Innovación tuvo “Tendencias en innovación tecnológica”, con Lucía Vargas, que ya está lleno y ya pasó.

**Equipo:** ¿Los cupos que nos da son los reales?

**Dueño:** Son los de la sala. Algunos ya tienen gente inscrita de antes; por ejemplo, la charla de inteligencia artificial ya tiene 41 personas. Las otras van variando. Para la demostración podemos usar esos números.

**Equipo:** ¿Cómo quieren que se vea la inscripción?

**Dueño:** Sencilla. Que elija la charla, escriba su nombre y su correo, y listo. No queremos un formulario larguísimo. Si se equivoca, que le diga qué campo está mal. Y si ya se inscribió, que le avise, no que le borre lo anterior.

**Equipo:** ¿Le sirve que el sistema recuerde sus datos para la próxima?

**Dueño:** Sí, pero solo si la persona quiere. No queremos obligar a nadie. Si marca “recordar”, que se guarden; si no, que no se guarden. Y que se pueda borrar.

**Equipo:** ¿Qué debería recibir la persona al inscribirse?

**Dueño:** Un código. Algo corto, que pueda anotar o mostrar en el celular. Y un comprobante con su nombre, la charla, la fecha, la hora y la sala. No necesitamos un PDF elegante; con un texto claro nos sirve.

**Equipo:** ¿Ese código debería servir para algo más?

**Dueño:** Para buscar la inscripción después. Si la persona llega al evento y dice “no encuentro mi inscripción”, con el código la ubicamos rápido. También nos sirve para ordenar.

**Equipo:** ¿Y para los certificados?

**Dueño:** Queremos que la persona pueda poner su código de certificado o su correo y ver si el certificado es válido. Si no aparece, que le diga que no se encontró. No queremos que invente certificados; solo que confirme los que ya emitimos.

**Equipo:** ¿Quién emite los certificados?

**Dueño:** Nosotros, después del evento. La web solo serviría para consultarlos. La emisión la seguimos haciendo nosotros por ahora.

**Equipo:** ¿Les interesa que el asistente pueda guardar charlas favoritas?

**Dueño:** Sí, eso es un plus. A veces la gente ve el programa y dice “esta me interesa, pero decido después”. Si puede marcarla, no tiene que buscar de nuevo. No es lo más importante, pero suma.

**Equipo:** ¿Y un tema claro y oscuro?

**Dueño:** No lo había pensado, pero está bien. Hay gente que prefiere leer en claro. Mientras no complique el uso, adelante.

**Equipo:** ¿Necesitan que la web envíe correos automáticos?

**Dueño:** Sería ideal, pero entiendo que eso requiere un servidor y un servicio de correo. Por ahora no. Con que la persona vea su código en pantalla y pueda guardarlo, estamos bien.

**Equipo:** ¿Necesitan una base de datos?

**Dueño:** Yo no sé de eso. Lo que necesito es que la información no se pierda y que no tengamos que estar copiando a mano. Si me dicen que se guarda en el navegador, está bien, pero explíquenme qué significa para el usuario.

**Equipo:** Significa que los datos quedan en el dispositivo de cada persona, no en un servidor central. Si la persona borra los datos del navegador o cambia de celular, no verá sus inscripciones. Por eso le damos un código y un comprobante.

**Dueño:** Entiendo. Entonces hay que avisarle claro. No quiero que la gente piense que tiene una cuenta en la nube y después se lleve una sorpresa. Si es solo en su navegador, que lo diga.

**Equipo:** Sí, lo vamos a poner en el pie de página y en la sección de contacto. También en las preguntas frecuentes.

**Dueño:** Bien. Otra cosa: no quiero que la web se vea como un sistema complicado. Nuestros asistentes son estudiantes y profesionales, no técnicos. Tiene que ser fácil de leer en el celular.

**Equipo:** ¿La usan más en celular o en computadora?

**Dueño:** En celular, sobre todo para ver el programa y confirmar. En computadora la usan los organizadores, pero el portal es para el asistente. Tiene que funcionar bien en los dos.

**Equipo:** ¿Qué pasa si el internet está lento?

**Dueño:** La página debería cargar rápido. No queremos Videos ni cosas pesadas. Una foto del evento está bien, pero el programa es lo importante.

**Equipo:** ¿Tienen manual de marca?

**Dueño:** Tenemos un logo y nos gusta el naranja. El resto lo pueden proponer. No somos una empresa de diseño; confiamos en ustedes.

**Equipo:** ¿Qué prioridades tiene si el tiempo no alcanza para todo?

**Dueño:** Primero, el programa con cupos. Segundo, la inscripción con validación. Tercero, la verificación de certificados. Después, los favoritos y el tema. Si algo se queda fuera, prefiero que lo básico funcione bien.

**Equipo:** ¿Cuánto tiempo tienen para revisar y darnos retroalimentación?

**Dueño:** Esta semana puedo revisar el avance. La próxima ya tenemos el evento, así que necesitamos algo usable. No quiero una presentación; quiero algo que pueda abrir y probar.

**Equipo:** Vamos a preparar una versión de demostración con datos reales de sus eventos. ¿Le parece si usamos los nombres de los ponentes y las charlas que nos dio?

**Dueño:** Sí, úsenlos. Así lo veo con mi propio programa y no con datos inventados. Eso me ayuda a opinar.

**Equipo:** ¿Qué hacemos con los datos de los asistentes de prueba?

**Dueño:** Pueden usar datos de ejemplo. No hace falta poner correos reales de estudiantes. Para probar, usen `ana@demo.com` o algo así. Y avisen que es una demostración.

**Equipo:** ¿Quién va a actualizar el programa cuando cambie?

**Dueño:** Por ahora, yo o mi asistente. Si es un archivo, lo editamos y lo volvemos a publicar. No necesitamos un panel de administración para esta etapa. Pero necesitamos que sea claro dónde se cambia.

**Equipo:** Le vamos a entregar una guía con los datos que se editan y cómo probar.

**Dueño:** Perfecto. Otra cosa: no quiero que la página pida instalar nada. Si alguien entra desde un celular prestado, tiene que funcionar igual.

**Equipo:** Correcto. Es una página web estática; no se instala.

**Dueño:** ¿Y si la persona se inscribe y luego no puede asistir?

**Dueño:** Debería poder cancelar. Pero no quiero que se borre por accidente. Que le pregunte “¿está seguro?”. Y que el cupo vuelva a estar disponible.

**Equipo:** ¿Con una confirmación simple alcanza?

**Dueño:** Sí, con que le pregunte una vez más. No necesitamos que llame ni que escriba.

**Equipo:** ¿Qué pasa con los cupos que ya tenían personas inscritas antes de la web?

**Dueño:** Esos se quedan. La web debería sumar a los nuevos, no reemplazar la lista. Si la charla ya tiene 41, que muestre 41 y que los nuevos se sumen hasta 60.

**Equipo:** ¿Y si alguien se inscribe con un correo y luego con otro?

**Dueño:** Ahí no podemos hacer mucho. No tenemos forma de saber si es la misma persona. Con el correo repetido en la misma charla nos alcanza.

**Equipo:** ¿Le interesa que la persona vea su nombre en el comprobante?

**Dueño:** Sí, y el correo también. Así sabe que es su inscripción y no la de otro.

**Equipo:** ¿Los certificados deberían mostrar el nombre y la charla?

**Dueño:** Sí. Nombre, charla, evento y fecha. Y el código. Con eso la persona puede demostrar que estuvo.

**Equipo:** ¿Un certificado puede existir sin que la persona se haya inscrito por la web?

**Dueño:** Sí. Muchos asistentes vienen de antes o se inscriben en la puerta. El certificado se emite por asistencia, no por la inscripción web. Por eso la verificación es separada.

**Equipo:** Entonces el portal no debe asumir que toda inscripción genera certificado.

**Dueño:** Exacto. Son dos cosas distintas. La inscripción es para reservar; el certificado es para acreditar que estuvo.

**Equipo:** ¿Qué pasa si alguien busca un certificado con un correo que tiene dos?

**Dueño:** Que se muestren los dos. No queremos que se pierda ninguno.

**Equipo:** ¿El código de certificado puede ser público?

**Dueño:** Sí, es como una clave de verificación. Mientras no permita editar nada, no hay problema.

**Equipo:** ¿Quiere que el portal muestre cuántos cupos quedan o solo “disponible/lleno”?

**Dueño:** Mejor el número. “Quedan 19 cupos” es más claro que “disponible”. Y si está lleno, que diga “sin cupos”.

**Equipo:** ¿Y una barra de ocupación?

**Dueño:** Sí, algo visual ayuda. Si está casi lleno, que se note. Pero que no asuste; solo que informe.

**Equipo:** ¿Le parece bien que la página tenga una sección “Quiénes somos”?

**Dueño:** Sí, pero breve. La gente quiere ver el programa, no leer un discurso. Con la misión y la visión alcanza.

**Equipo:** ¿Nos puede dictar la misión y la visión?

**Dueño:** La misión es organizar eventos académicos y técnicos que conecten conocimiento, personas y oportunidades, con una gestión transparente y cercana. La visión es ser la plataforma de referencia en la región para congresos y jornadas técnicas, reconocida por su rigor, calidez y uso eficiente de la tecnología. Pueden ajustar la redacción, pero esa es la idea.

**Equipo:** ¿Qué datos de contacto ponemos?

**Dueño:** Pueden usar los de ejemplo: `contacto@eventia.example`, un teléfono ficticio y la dirección de la oficina. No pongan datos reales de estudiantes. Y aclaren que el correo es de demostración.

**Equipo:** ¿Cómo mediríamos el éxito?

**Dueño:** Si una persona puede ver el programa, inscribirse y encontrar su certificado sin escribirnos, ya es un éxito. Y si nosotros dejamos de copiar nombres a mano, mejor.

**Equipo:** ¿Aceptaría que la primera versión no tenga pago ni correos automáticos?

**Dueño:** Sí, siempre que esté claro en la página. No quiero prometer algo que no hace. Prefiero que diga “tus datos se guardan en este navegador” a que la gente crea que tiene una cuenta.

**Equipo:** ¿Algo más que debamos saber?

**Dueño:** Que sea rápida y que no se caiga. Y que se vea seria. No quiero una página que parezca un trabajo de clase; quiero algo que pueda mostrar a una universidad.

**Equipo:** Entendido. Le vamos a mostrar una versión con sus eventos, sus ponentes y sus charlas. ¿La revisamos el jueves?

**Dueño:** El jueves está bien. Manden el enlace y yo la pruebo desde el celular. Si algo no se entiende, se lo digo sin vueltas.

**Equipo:** Gracias por el tiempo. Vamos a documentar estas reglas y a priorizar el programa, la inscripción y los certificados.

**Dueño:** Gracias a ustedes. Y por favor, no me pongan siglas ni palabras raras en la página. Que lo entienda mi mamá.

---

### Acuerdos de la entrevista

| Tema | Acuerdo |
|---|---|
| Alcance de la primera versión | Programa, inscripción, mis inscripciones, favoritos y verificación de certificados. |
| Fuera de alcance | Pagos, correos automáticos, autenticación, emisión de certificados y panel administrativo. |
| Datos | Catálogo de demostración con los eventos, ponentes y charlas mencionados; certificado de ejemplo. |
| Persistencia | `localStorage` con aviso visible de que los datos quedan en el navegador. |
| Reglas críticas | Cupo por charla, un correo por charla, no inscribir en eventos finalizados. |
| Prioridad | Programa y cupos > inscripción > certificados > favoritos y tema. |
| Entrega | Prototipo funcional en una semana, revisión intermedia el jueves. |
| Aceptación | Flujo completo probado en celular y escritorio, sin errores en consola. |

## Apéndice 2. Estructura de datos de prueba / catálogo inicial

El siguiente JSON reproduce el catálogo incluido en el portal. En el código, las fechas se generan con `desde(n)` para que la demostración siempre tenga eventos cercanos a la fecha actual; aquí se muestran fechas concretas tomadas como referencia el **3 de diciembre de 2026**.

### 2.1. Catálogo base

```json
{
  "eventos": [
    {
      "id": 1,
      "nombre": "Semana de la Ingeniería",
      "fechaInicio": "2026-12-08",
      "fechaFin": "2026-12-10"
    },
    {
      "id": 2,
      "nombre": "Jornada de Datos y Software",
      "fechaInicio": "2026-12-24",
      "fechaFin": "2026-12-25"
    },
    {
      "id": 3,
      "nombre": "Congreso de Innovación 2026",
      "fechaInicio": "2026-10-24",
      "fechaFin": "2026-10-26"
    }
  ],
  "ponentes": [
    {
      "id": 1,
      "nombre": "Lucía Vargas",
      "institucion": "Universidad Mayor de San Andrés"
    },
    {
      "id": 2,
      "nombre": "Marco Quispe",
      "institucion": "Laboratorio de Software"
    },
    {
      "id": 3,
      "nombre": "Carla Mamani",
      "institucion": "Instituto de Datos"
    },
    {
      "id": 4,
      "nombre": "Diego Rojas",
      "institucion": "Centro de Ciberseguridad"
    }
  ],
  "charlas": [
    {
      "id": 1,
      "eventoId": 1,
      "ponenteId": 1,
      "titulo": "Introducción a la inteligencia artificial",
      "descripcion": "Conceptos clave y casos reales, sin fórmulas.",
      "sala": "Auditorio",
      "horaInicio": "09:00",
      "cupo": 60,
      "inscritos": 41
    },
    {
      "id": 2,
      "eventoId": 1,
      "ponenteId": 2,
      "titulo": "C++ moderno para sistemas",
      "descripcion": "Buenas prácticas del estándar actual.",
      "sala": "Lab 3",
      "horaInicio": "11:00",
      "cupo": 25,
      "inscritos": 25
    },
    {
      "id": 3,
      "eventoId": 2,
      "ponenteId": 3,
      "titulo": "Modelado de bases de datos con SQL Server",
      "descripcion": "Del diagrama entidad-relación a las tablas.",
      "sala": "Lab 1",
      "horaInicio": "10:00",
      "cupo": 30,
      "inscritos": 8
    },
    {
      "id": 4,
      "eventoId": 2,
      "ponenteId": 4,
      "titulo": "Seguridad web para principiantes",
      "descripcion": "Los errores más comunes y cómo evitarlos.",
      "sala": "Sala 2",
      "horaInicio": "15:30",
      "cupo": 40,
      "inscritos": 12
    },
    {
      "id": 5,
      "eventoId": 3,
      "ponenteId": 1,
      "titulo": "Tendencias en innovación tecnológica",
      "descripcion": "Panorama de la industria para los próximos años.",
      "sala": "Auditorio",
      "horaInicio": "09:30",
      "cupo": 80,
      "inscritos": 80
    }
  ],
  "certificados": [
    {
      "codigo": "CERT-DEMO0001",
      "asistente": "Ana Torrez",
      "correo": "ana@demo.com",
      "charlaId": 5,
      "emision": "2026-10-27"
    }
  ]
}
```

### 2.2. Datos locales de ejemplo

Estos datos no están precargados en el portal: se crean cuando el usuario se inscribe, guarda un favorito o marca “Recordar mis datos”. Se muestran aquí para documentar la estructura que se guarda en `localStorage`.

```json
{
  "eventia_u_ins_v2": [
    {
      "id": 1,
      "charlaId": 1,
      "nombre": "Ana Torrez",
      "correo": "ana@demo.com",
      "codigo": "INS-1-001",
      "fecha": "2026-12-03"
    }
  ],
  "eventia_u_fav_v2": [2, 3],
  "eventia_u_perfil_v2": {
    "nombre": "Ana Torrez",
    "correo": "ana@demo.com"
  },
  "eventia_tema": "light"
}
```

### 2.3. Resumen del catálogo de demostración

| Evento | Fechas (referencia) | Estado al 3/12/2026 | Charlas | Cupo total | Inscritos base | Cupos libres base |
|---|---|---|---:|---:|---:|---:|
| Semana de la Ingeniería | 8–10 dic 2026 | Próximo | 2 | 85 | 66 | 19 |
| Jornada de Datos y Software | 24–25 dic 2026 | Próximo | 2 | 70 | 20 | 50 |
| Congreso de Innovación 2026 | 24–26 oct 2026 | Finalizado | 1 | 80 | 80 | 0 |
| **Total** | — | — | **5** | **235** | **166** | **69** |

### 2.4. Datos de prueba para los flujos

| Flujo | Dato de prueba | Resultado esperado |
|---|---|---|
| Inscripción válida | Charla 1 + `ana@demo.com` | Código `INS-1-001` (o el siguiente secuencial). |
| Duplicado | Repetir charla 1 + `ana@demo.com` | Rechazo por correo ya inscrito. |
| Cupo lleno | Charla 2 (25/25) | Botón “Sin cupos”; rechazo si se fuerza. |
| Evento finalizado | Charla 5 (evento 3) | Botón “Evento finalizado”; rechazo. |
| Certificado válido | `CERT-DEMO0001` | Detalle de Ana Torrez y la charla 5. |
| Certificado por correo | `ana@demo.com` | Un certificado. |
| Certificado inválido | `CERT-XXXX` | Mensaje de no encontrado. |

> **Nota:** los identificadores de inscripción son locales. Si se borran los datos del navegador, el secuencial vuelve a empezar en 1. El código no es una clave global; es una referencia de la inscripción en ese navegador.

---

## Apéndice 3. Glosario o diccionario de datos del negocio

### 3.1. Glosario del negocio

| Término | Definición |
|---|---|
| **Eventia** | Pequeña empresa que organiza congresos, jornadas, seminarios y talleres académicos/técnicos. |
| **Evento** | Actividad general con nombre, fecha de inicio y fecha de fin. Agrupa varias charlas. |
| **Charla** | Sesión concreta dentro de un evento, con título, ponente, sala, horario y cupo. |
| **Ponente** | Persona que dicta una o más charlas; pertenece a una institución. |
| **Cupo** | Número máximo de asistentes que caben en una charla. |
| **Inscrito base** | Persona ya registrada antes del portal, usada para simular la ocupación inicial. |
| **Inscripción** | Reserva de un asistente en una charla, identificada por un código. |
| **Asistente** | Persona que se inscribe o asiste a una charla. |
| **Comprobante** | Texto con los datos de la inscripción que el asistente puede mostrar o guardar. |
| **Certificado** | Documento que acredita la asistencia a una charla; se verifica por código o correo. |
| **Código de inscripción** | Identificador legible con formato `INS-{charla}-{secuencial}`. |
| **Código de certificado** | Identificador legible con formato `CERT-...`. |
| **Favorito** | Charla que el usuario marca para consultarla después. |
| **Perfil** | Nombre y correo que el usuario decide recordar en el navegador. |
| **Estado del evento** | Próximo, En curso o Finalizado, calculado según la fecha actual. |
| **Cupo libre** | Diferencia entre el cupo y los inscritos totales; nunca es negativa. |
| **Ocupación** | Porcentaje de cupo utilizado; se muestra con una barra. |
| **Aforo** | Capacidad física de la sala; se refleja en el cupo de la charla. |
| **Demostración** | Versión académica con datos de ejemplo y certificados no oficiales. |

### 3.2. Glosario técnico

| Término | Definición |
|---|---|
| **HTML** | Lenguaje de marcado que estructura el contenido de la página. |
| **CSS** | Lenguaje de estilos que define la presentación visual. |
| **JavaScript** | Lenguaje de programación que ejecuta la lógica en el navegador. |
| **DOM** | Representación en memoria del documento HTML; JavaScript lo lee y modifica. |
| **SPA** | Aplicación de una sola página que cambia de vista sin recargar el documento. |
| **Hash routing** | Navegación basada en el fragmento de la URL (`#vista`). |
| **`localStorage`** | Almacenamiento clave-valor del navegador, persistente hasta que se borra. |
| **`sessionStorage`** | Almacenamiento similar, pero limitado a la sesión de la pestaña. |
| **JSON** | Formato de texto para representar objetos y arreglos. |
| **Serializar** | Convertir un objeto en texto JSON para guardarlo. |
| **Parsear** | Convertir texto JSON en un objeto de JavaScript. |
| **Evento (DOM)** | Acción del usuario o del navegador que puede ser escuchada (clic, input, submit). |
| **Delegación de eventos** | Técnica de escuchar en un contenedor y detectar el origen del evento. |
| **Función pura** | Función que recibe datos y devuelve un resultado sin modificar el estado externo. |
| **Expresión regular** | Patrón de texto usado para validar formatos, como el correo. |
| **Responsive** | Diseño que se adapta al tamaño de pantalla. |
| **ARIA** | Atributos que mejoran la accesibilidad de componentes dinámicos. |
| **`aria-live`** | Indica que un cambio de contenido debe anunciarse al lector de pantalla. |
| **`IntersectionObserver`** | API que detecta cuándo un elemento entra en el área visible. |
| **`requestAnimationFrame`** | API para ejecutar animaciones de forma sincronizada con el navegador. |
| **CDN** | Red de entrega de contenido; en este caso, Google Fonts. |
| **XSS** | Inyección de scripts maliciosos a través de contenido no confiable. |
| **Escapado** | Convertir caracteres especiales en entidades seguras para HTML. |

### 3.3. Diccionario de datos: Evento

| Campo | Tipo | Longitud / formato | Obligatorio | Clave | Regla |
|---|---|---|---|---|---|
| `id` | entero | > 0 | Sí | PK | Único. |
| `nombre` | texto | 1–120 | Sí | — | No vacío. |
| `fechaInicio` | fecha | `AAAA-MM-DD` | Sí | — | Debe ser válida. |
| `fechaFin` | fecha | `AAAA-MM-DD` | Sí | — | Debe ser ≥ `fechaInicio`. |

### 3.4. Diccionario de datos: Ponente

| Campo | Tipo | Longitud | Obligatorio | Clave | Regla |
|---|---|---|---|---|---|
| `id` | entero | > 0 | Sí | PK | Único. |
| `nombre` | texto | 1–100 | Sí | — | No vacío. |
| `institucion` | texto | 1–150 | Sí | — | No vacío. |

### 3.5. Diccionario de datos: Charla

| Campo | Tipo | Longitud / formato | Obligatorio | Clave | Regla |
|---|---|---|---|---|---|
| `id` | entero | > 0 | Sí | PK | Único. |
| `eventoId` | entero | > 0 | Sí | FK → Evento | Debe existir. |
| `ponenteId` | entero | > 0 | Sí | FK → Ponente | Debe existir. |
| `titulo` | texto | 1–150 | Sí | — | No vacío. |
| `descripcion` | texto | 1–300 | Sí | — | No vacío. |
| `sala` | texto | 1–80 | Sí | — | No vacío. |
| `horaInicio` | hora | `HH:MM` | Sí | — | Formato de 24 horas. |
| `cupo` | entero | > 0 | Sí | — | Capacidad de la sala. |
| `inscritos` | entero | 0..cupo | Sí | — | Inscritos base de demostración. |

### 3.6. Diccionario de datos: Inscripción

| Campo | Tipo | Longitud / formato | Obligatorio | Clave | Regla |
|---|---|---|---|---|---|
| `id` | entero | > 0 | Sí | PK local | Secuencial por navegador. |
| `charlaId` | entero | > 0 | Sí | FK → Charla | Debe existir y estar abierta. |
| `nombre` | texto | 3–100 | Sí | — | `trim()` ≥ 3. |
| `correo` | texto | 5–120 | Sí | — | Formato válido; minúsculas. |
| `codigo` | texto | `INS-{id}-{NNN}` | Sí | — | Generado por el sistema. |
| `fecha` | fecha | `AAAA-MM-DD` | Sí | — | Fecha local de creación. |

**Restricción de unicidad:** `(charlaId, correo)` no puede repetirse.

### 3.7. Diccionario de datos: Certificado

| Campo | Tipo | Longitud / formato | Obligatorio | Clave | Regla |
|---|---|---|---|---|---|
| `codigo` | texto | `CERT-XXXXXXXX` | Sí | PK | Único; se compara en mayúsculas. |
| `asistente` | texto | 1–100 | Sí | — | No vacío. |
| `correo` | texto | 5–120 | Sí | — | Minúsculas; se compara exacto. |
| `charlaId` | entero | > 0 | Sí | FK → Charla | Debe existir. |
| `emision` | fecha | `AAAA-MM-DD` | Sí | — | Fecha de emisión. |

### 3.8. Diccionario de almacenamiento

| Clave | Estructura | Ejemplo | Se borra al limpiar el navegador |
|---|---|---|---|
| `eventia_u_ins_v2` | `Inscripcion[]` | `[{"id":1,...}]` | Sí |
| `eventia_u_fav_v2` | `number[]` | `[1,3]` | Sí |
| `eventia_u_perfil_v2` | `{ nombre, correo }` | `{"nombre":"Ana","correo":"ana@demo.com"}` | Sí |
| `eventia_tema` | `"dark" \| "light"` | `"light"` | Sí |

### 3.9. Diccionario de funciones principales

| Función | Entrada | Salida | Efecto secundario |
|---|---|---|---|
| `esc(t)` | Texto o valor | Texto escapado | Ninguno. |
| `iso(d)` | `Date` | `AAAA-MM-DD` | Ninguno. |
| `hoy()` | — | Fecha actual ISO | Ninguno. |
| `desde(n)` | Entero de días | Fecha ISO desplazada | Ninguno. |
| `fl(v)` | Fecha ISO | Texto legible | Ninguno. |
| `Store.leer(k, d)` | Clave y valor por defecto | Valor o `d` | Ninguno. |
| `Store.escribir(k, v)` | Clave y valor | `true` | Escribe en `localStorage` y `mem`. |
| `Store.borrar(k)` | Clave | — | Elimina de `localStorage` y `mem`. |
| `estado(e)` | Evento | `{ t, on, activo }` | Ninguno. |
| `misIns()` | — | `Inscripcion[]` | Ninguno. |
| `ocupados(c)` | Charla | Entero | Ninguno. |
| `libres(c)` | Charla | Entero ≥ 0 | Ninguno. |
| `abierta(c)` | Charla | Booleano | Ninguno. |
| `inscribir(id, nombre, correo)` | Datos | `{ ok, ins }` o `{ ok, error }` | Guarda la inscripción. |
| `alternarFav(id)` | Charla | — | Guarda o quita el favorito. |
| `pintarLista()` | — | — | Renderiza el programa. |
| `pintarIns()` | — | — | Renderiza inscripciones y favoritos. |
| `render()` | — | — | Renderiza la vista activa. |

### 3.10. Diccionario de mensajes

| Mensaje | Contexto | Tipo |
|---|---|---|
| “Selecciona una charla.” | Inscripción sin charla. | Error |
| “Escribe tu nombre completo (mínimo 3 letras).” | Nombre inválido. | Error |
| “Escribe un correo válido, por ejemplo nombre@dominio.com.” | Correo inválido. | Error |
| “Ese correo ya está inscrito en esta charla.” | Duplicado. | Error |
| “Esa charla ya no admite inscripciones.” | Cupo lleno o evento finalizado. | Error |
| “Revisa los campos marcados.” | Errores de validación. | Error |
| “Inscripción confirmada. Tu código es …” | Inscripción exitosa. | Éxito |
| “No encontramos ese código. Revisa que esté completo.” | Certificado inexistente. | Error |
| “No hay certificados emitidos para ese correo.” | Correo sin certificados. | Error |
| “Certificado válido: …” | Certificado encontrado. | Éxito |
| “No hay charlas con esos filtros.” | Programa sin resultados. | Informativo |
| “Aún no tienes inscripciones. Explora el programa.” | Lista vacía. | Informativo |
| “Guarda charlas con la estrella para verlas aquí.” | Favoritos vacíos. | Informativo |

---

## Anexo 1. Fotografía del sitio físico o entorno del caso de estudio

### 1.1. Identidad visual del proyecto

<img src="../Web/img/logo.png" alt="Logo de Eventia" width="220">

**Figura 1.** Logo de Eventia incluido en el repositorio (`Web/img/logo.png`). Se usa como referencia de marca para la carátula y los documentos del proyecto.

### 1.2. Registro fotográfico del entorno

> **Instrucción para el equipo:** insertar en este anexo las fotografías del sitio físico o del entorno de trabajo de Eventia. Se recomienda que las imágenes sean propias, estén enfocadas y tengan buena iluminación. Cada fotografía debe llevar un pie de figura con fecha, lugar y descripción. Si no se cuenta con fotografías del local, se pueden usar capturas del portal y del proceso de trabajo, siempre que se indique que son evidencias del entorno digital.

| N.º | Fotografía sugerida | Lugar | Qué debe mostrar | Pie de figura propuesto |
|---|---|---|---|---|
| 1 | Fachada o acceso | Oficina de Eventia | Letrero, entrada o recepción. | “Acceso a las oficinas de Eventia, La Paz, 2026.” |
| 2 | Espacio de trabajo | Oficina | Escritorio, computadora y documentos del programa. | “Espacio de coordinación de eventos y atención a asistentes.” |
| 3 | Sala del evento | Auditorio | Butacas, escenario, proyector y aforo. | “Auditorio utilizado para las charlas de la Semana de la Ingeniería.” |
| 4 | Registro de asistentes | Recepción del evento | Mesa de registro, listas y credenciales. | “Registro presencial de asistentes antes de una charla.” |
| 5 | Entrega de certificados | Oficina o evento | Certificados impresos o digitales. | “Entrega de certificados de participación.” |
| 6 | Captura del portal | Pantalla | Vista de programa o inscripción. | “Portal de usuario de Eventia en funcionamiento.” |

### 1.3. Ficha técnica de las fotografías

| Campo | Detalle |
|---|---|
| Autor | [Nombre del fotógrafo o del equipo] |
| Fecha | [Fecha de la captura] |
| Lugar | [Dirección o ambiente] |
| Equipo | [Cámara o teléfono] |
| Autorización | [Sí/No, según consentimiento de las personas retratadas] |
| Formato | [JPG/PNG, resolución] |

> **Nota ética:** si aparecen personas en las fotografías, se debe contar con su autorización o difuminar sus rostros. No se deben publicar datos personales de asistentes reales.

---

## Anexo 2. Documentos o registros de los procesos estudiados

### 2.1. Formato de ficha de inscripción (antes del portal)

| Campo | Valor |
|---|---|
| Evento | ______________________________ |
| Charla | ______________________________ |
| Fecha y hora | ______________________________ |
| Sala | ______________________________ |
| Nombre completo | ______________________________ |
| Correo electrónico | ______________________________ |
| Institución | ______________________________ |
| ¿Cómo se enteró? | [ ] Redes  [ ] Correo  [ ] Recomendación  [ ] Otro |
| Observaciones | ______________________________ |
| Recibido por | ______________________________ |
| Fecha de registro | ______________________________ |

**Problemas del formato manual:** letra ilegible, correos incompletos, campos vacíos, duplicados, pérdida de la hoja y dificultad para contar cupos en tiempo real.

### 2.2. Lista de asistencia (modelo)

**Evento:** Semana de la Ingeniería  
**Charla:** Introducción a la inteligencia artificial  
**Fecha:** 8 de diciembre de 2026  
**Sala:** Auditorio  
**Ponente:** Lucía Vargas  
**Cupo:** 60

| N.º | Nombre completo | Correo | Código de inscripción | Firma |
|---:|---|---|---|---|
| 1 | Ana Torrez | ana@demo.com | INS-1-001 | |
| 2 | Luis Quispe | luis@demo.com | INS-1-002 | |
| 3 | María Mamani | maria@demo.com | INS-1-003 | |
| 4 | Jorge Rojas | jorge@demo.com | INS-1-004 | |
| 5 | Carla Vargas | carla@demo.com | INS-1-005 | |

**Totales:** inscritos ______ · asistentes ______ · ausentes ______ · cupos libres ______

### 2.3. Modelo de certificado (texto de verificación)

```text
EVENTIA
CERTIFICADO DE PARTICIPACIÓN

Se certifica que:
ANA TORREZ

participó en la charla:
“Tendencias en innovación tecnológica”

en el marco del evento:
“Congreso de Innovación 2026”

Fecha de emisión: 27 de octubre de 2026
Código de verificación: CERT-DEMO0001

Este certificado puede verificarse en el Portal de Usuario de Eventia
ingresando el código o el correo registrado.

Documento de demostración académica. No constituye una certificación oficial.
```

### 2.4. Reporte de ocupación (modelo)

**Fecha de corte:** 3 de diciembre de 2026

| Evento | Charla | Cupo | Inscritos base | Inscripciones locales | Total | Libres | Ocupación |
|---|---|---:|---:|---:|---:|---:|---:|
| Semana de la Ingeniería | Introducción a la IA | 60 | 41 | 1 | 42 | 18 | 70 % |
| Semana de la Ingeniería | C++ moderno | 25 | 25 | 0 | 25 | 0 | 100 % |
| Jornada de Datos | Modelado de BD | 30 | 8 | 0 | 8 | 22 | 27 % |
| Jornada de Datos | Seguridad web | 40 | 12 | 0 | 12 | 28 | 30 % |
| Congreso de Innovación | Tendencias | 80 | 80 | 0 | 80 | 0 | 100 % |

**Lectura del reporte:**

- La charla de C++ está llena: no admite nuevas inscripciones.
- El Congreso de Innovación está finalizado: no admite inscripciones aunque tuviera cupo.
- La Jornada de Datos tiene disponibilidad amplia.
- La Semana de la Ingeniería tiene una ocupación alta en IA y total en C++.

### 2.5. Acta de entrega y aceptación (modelo)

| Campo | Detalle |
|---|---|
| Proyecto | Eventia — Portal de Usuario |
| Entregable | Archivo `Eventia — Portal de usuario.html` + documentación |
| Fecha de entrega | ______________________________ |
| Recibido por | ______________________________ |
| Cargo | ______________________________ |
| Observaciones | ______________________________ |
| Aceptado | [ ] Sí  [ ] No  [ ] Con observaciones |
| Firma | ______________________________ |

**Criterios verificados en la entrega:**

- [ ] El portal abre en el navegador sin instalación.
- [ ] El programa se puede consultar, buscar y filtrar.
- [ ] La inscripción válida genera un código y un comprobante.
- [ ] Los duplicados, el cupo lleno y los eventos finalizados se rechazan.
- [ ] Las inscripciones, los favoritos y el tema persisten al recargar.
- [ ] Los certificados se verifican por código y por correo.
- [ ] La interfaz es usable en móvil y escritorio.
- [ ] La documentación describe el alcance, las reglas y el mantenimiento.

---

## Cierre del documento

El Portal de Usuario de Eventia demuestra que una solución web sin backend puede resolver un flujo de negocio completo y verificable: publicar un programa, controlar cupos, inscribir asistentes, emitir un comprobante y verificar certificados. Su fortaleza está en la claridad del alcance, la separación entre catálogo y datos del usuario, la validación de reglas en el cliente y la transparencia sobre sus límites.

La ausencia de servidor no elimina la responsabilidad de diseñar bien: obliga a decidir qué se guarda, dónde se guarda, qué se valida y qué se comunica al usuario. Este documento deja esas decisiones explícitas para que el portal pueda mantenerse, defenderse y evolucionar hacia una versión con backend cuando el negocio lo requiera.

---

**Fin del documento.**

