# Kit para usar `web1.pdf` con Gemini

## 1. Qué es realmente `web1.pdf`

`web1.pdf` **no es una plantilla de documento ni una especificación técnica**. Es un **prompt de simulación** para que Gemini actúe como el dueño de una PyME, 100 % no técnico, durante una entrevista de levantamiento de información de una hora.

El PDF define estas reglas:

- Preguntar primero cuántas personas participan (1, 2, 3 o máximo 4).
- Adaptar el alcance según el tamaño del equipo.
- Inventar un caso y una empresa con nombre comercial propio.
- Mantener un perfil no técnico y no proponer soluciones.
- Usar un plazo de una semana.
- Aplicar una advertencia si detecta respuestas genéricas o copiadas de IA.
- Empezar con una frase exacta.

Por eso, si le das `web1.pdf` a Gemini y le pides “genera el documento”, lo más probable es que **empiece a actuar como el cliente** y te haga la pregunta inicial, en lugar de escribir el documento. Para usar sus parámetros correctamente hay que separar dos momentos:

1. **Entrevista:** Gemini actúa como el dueño.
2. **Documento:** Gemini deja de actuar y redacta con base en la transcripción y el portal.

---

## 2. Respuesta corta: ¿qué archivos darle?

| Orden | Archivo | Para qué sirve | ¿Obligatorio? |
|---:|---|---|---|
| 1 | `web1.pdf` (o `docs/web1_prompt_extraido.txt` si el chat no acepta PDF) | Define el personaje, las reglas de la entrevista y el perfil no técnico. | Sí, para la entrevista. |
| 2 | `Web/usuario/Eventia — Portal de usuario.html` | Es la fuente de verdad de lo que realmente se implementó: vistas, funciones, claves de `localStorage`, reglas y datos. | Sí, para el documento. |
| 3 | La estructura del documento (el mensaje del usuario o un archivo `Estructura_Documento_Proyecto.md`) | Indica las secciones exactas que debe cubrir el entregable. | Sí. |
| 4 | `docs/Documento_Proyecto_Eventia_Portal_Usuario.md` | Documento ya generado; sirve para que Gemini lo revise, complete o adapte, en lugar de empezar de cero. | Opcional. |
| 5 | `Web/img/logo.png` | Imagen para la carátula o el anexo de identidad visual. | Opcional. |
| 6 | Fotografías propias del local, auditorio o proceso | Evidencia del anexo 1. Deben ser reales y con autorización. | Opcional / según la consigna. |

### Archivos que conviene **no** subir en la misma conversación

| Archivo | Por qué |
|---|---|
| `DEFENSA_FRONTEND.md` | Describe un panel administrativo con API REST y backend. Si Gemini lo lee, puede mezclar arquitecturas y romper la coherencia “sin backend”. |
| `ACTIVIDAD_AUTONOMA.md` | Habla del proyecto completo, incluido el panel con API. Útil como contexto general, pero no para este documento. |
| `*.cpp`, `*.h`, `Api*.cpp`, `*Database.cpp` | Son el backend en C++ y SQL Server. No pertenecen al portal sin backend. |
| `Web/login.html`, `Web/dashboard.html`, `Web/eventos.html`, etc. | Son el panel administrativo, no el portal de usuario. |
| `Web/js/datos.js` y `Web/js/app.js` | Son la versión multipágina del portal. Son coherentes, pero pueden confundir si el entregable es el archivo único. Úsalos solo si quieres explicar de dónde se generó la página. |
| `Web/css/app.css`, `Web/styles.css`, `Web/usuario/usuario.css` | Mismo caso: son de la versión multipágina. El archivo único ya contiene su propio CSS. |

> **Regla de oro:** para este documento, la única fuente técnica que debe pesar es `Eventia — Portal de usuario.html`. Todo lo demás es contexto y puede contaminar el alcance.

---

## 3. Ruta recomendada: tres chats separados

### Chat 1 — Simulación de la entrevista

**Objetivo:** obtener la transcripción y las reglas del negocio.

**Archivos:** solo `web1.pdf` (o el texto extraído).

**Prompt para pegar:**

```text
Vas a seguir al pie de la letra el documento web1.pdf que adjunto.

Contexto para esta ejecución:
- El equipo tiene 3 integrantes.
- Quiero mantener el caso de la empresa Eventia, dedicada a la organización de
  eventos académicos y técnicos (congresos, jornadas y seminarios).
- Mantén el nombre comercial "Eventia" y el rubro de eventos.
- No inventes otra empresa ni otro rubro.
- Hazme la entrevista de levantamiento de una hora, en español.
- Empieza con la frase exacta que indica el documento.
- No me des soluciones técnicas ni estructuras: responde como el dueño.
- Haz una pregunta a la vez y espera mi respuesta.
- Al final, entrega un resumen de reglas de negocio, datos, prioridades y
  restricciones, en lenguaje no técnico.

Cuando termines la entrevista, no escribas el documento del proyecto: solo
cierra con el resumen y pídeme la transcripción.
```

**Importante:** el PDF original pide inventar un caso aleatorio y no repetir empresa. Aquí lo estás sobrescribiendo a propósito para conservar Eventia. Si no lo haces, Gemini inventará otra empresa y el documento no coincidirá con el portal.

**Al terminar:** copia la transcripción completa y guárdala como `docs/transcripcion_entrevista.md`.

### Chat 2 — Generación del documento

**Objetivo:** redactar el documento siguiendo la estructura solicitada.

**Archivos:**

1. `Web/usuario/Eventia — Portal de usuario.html`
2. `docs/transcripcion_entrevista.md` (o el resumen de la entrevista)
3. La estructura del documento (texto o archivo)
4. Opcional: `docs/Documento_Proyecto_Eventia_Portal_Usuario.md` como referencia

**No subas `web1.pdf` en este chat** salvo que le aclares explícitamente que ya no debe actuar como el cliente. Si lo subes, Gemini puede volver al personaje.

**Prompt para pegar:**

```text
Actúa como redactor técnico de un documento de proyecto académico.

Archivos adjuntos:
1. El archivo "Eventia — Portal de usuario.html" es la solución real
   implementada. Es una aplicación web SIN backend: HTML, CSS y JavaScript
   embebidos, con localStorage.
2. La transcripción de la entrevista con el cliente.
3. La estructura del documento que debes completar.

Reglas:
- No inventes funciones, archivos, endpoints, bases de datos ni un backend.
- Todo lo que afirmes sobre la implementación debe poder verificarse en el
  HTML adjunto.
- Usa español claro y profesional.
- Mantén la coherencia: el portal es 100 % del lado del cliente.
- Describe las limitaciones con honestidad: datos en el navegador, sin
  autenticación, sin correos, sin pagos, certificados de demostración.
- No inventes fotografías. En el anexo 1 deja instrucciones y espacios para
  insertarlas.
- No inventes cifras que no estén en el catálogo del HTML.
- Si algo no está claro, márcalo como [VERIFICAR] en lugar de inventarlo.
- Completa todas las secciones de la estructura, incluyendo los apéndices y
  anexos.
- Incluye tablas de requerimientos, reglas de negocio, diccionario de datos,
  casos de prueba y manual de usuario.
- Al final, agrega una lista de verificación de coherencia entre el documento
  y el código.

Entrega el documento completo en Markdown.
```

### Chat 3 — Revisión y auditoría (opcional)

**Objetivo:** detectar invenciones o contradicciones.

**Prompt para pegar:**

```text
Revisa el documento adjunto contra el HTML del portal.

Busca:
1. Funciones, claves de localStorage o reglas que no existan en el código.
2. Afirmaciones de backend, API, base de datos o autenticación que no
   correspondan.
3. Cifras, fechas o cupos que no coincidan con el catálogo.
4. Secciones de la estructura que falten o estén incompletas.
5. Placeholders o texto genérico que deba completarse.

Devuelve una tabla con: ubicación, problema, evidencia en el código y
corrección sugerida. No reescribas todo el documento; solo señala y corrige
lo necesario.
```

---

## 4. Si quieres hacerlo todo en un solo chat

Es posible, pero debes controlar el cambio de rol. Usa este orden:

1. Pega `web1.pdf` y pide la entrevista.
2. Responde como el equipo.
3. Cuando termine, escribe:

```text
Fin de la simulación. A partir de este momento dejas de ser el dueño de
Eventia y actúas como redactor técnico. No vuelvas a usar el personaje.
Ahora te adjunto el portal implementado y la estructura del documento.
```

4. Adjunta el HTML y la estructura.
5. Pide el documento con las reglas del Chat 2.

Si Gemini vuelve a responder como el dueño, recuérdale: “Ya terminó la simulación; ahora redacta el documento”.

---

## 5. Cómo darle la estructura del documento

Puedes pegar el mensaje original del usuario o crear un archivo `Estructura_Documento_Proyecto.md` con este contenido:

```text
Carátula
1. Introducción
   1.1 Contexto y propósito
   1.2 Alcance y limitaciones de una aplicación sin backend
2. Análisis del caso y problemática
   2.1 Planteamiento del problema
   2.2 Problemática y requerimientos funcionales/operativos
   2.3 Objetivo principal y específicos
   2.4 Reglas de negocio
3. Diseño de la solución web y organización de datos
   3.1 Modelado de información y estructura de datos en cliente
       3.1.1 Entidades y atributos
       3.1.2 Estructuras de datos en JavaScript y almacenamiento local
       3.1.3 Reglas de validación y lógica de cálculo
   3.2 Diseño de arquitectura frontend (HTML, CSS y JavaScript)
   3.3 Diseño de interfaces y pantallas (wireframes / maquetación visual)
4. Implementación y documentación operativa
   4.1 Maquetación y estructura HTML (index.html)
   4.2 Estilos y diseño visual responsivo con CSS (styles.css)
   4.3 Interactividad y lógica del lado del cliente con JavaScript (script.js)
   4.4 Manuales de uso y operación
5. Apéndices y anexos
   Apéndice 1: Transcripción de la entrevista
   Apéndice 2: Estructura de datos de prueba / catálogo inicial
   Apéndice 3: Glosario o diccionario de datos
   Anexo 1: Fotografía del sitio físico o entorno
   Anexo 2: Documentos o registros de los procesos
```

**Nota:** si el proyecto usa un archivo único, indícale a Gemini que `index.html`, `styles.css` y `script.js` están embebidos en `Eventia — Portal de usuario.html`. De lo contrario, puede inventar archivos separados que no existen.

---

## 6. Advertencias importantes

1. **`web1.pdf` es un rol, no una especificación.** Si lo usas como contexto del documento, aclara que ya no debe actuar como el cliente.
2. **El PDF pide un caso aleatorio.** Si quieres conservar Eventia, debes sobrescribir esa regla explícitamente.
3. **El PDF prohíbe la asistencia técnica.** No le pidas al “dueño” que diseñe la arquitectura; eso corresponde al chat de redacción.
4. **El PDF tiene una advertencia anti-IA.** Si das respuestas genéricas, el personaje puede activarla. Responde con detalles concretos de Eventia.
5. **No mezcles el panel administrativo con el portal.** El panel usa API y base de datos; el portal es sin backend. Si subes ambos, el documento puede contradecirse.
6. **No inventes fotos.** El anexo 1 debe llevar fotos reales o capturas propias; si no las tienes, deja el espacio y las instrucciones.
7. **Verifica los datos.** Las fechas del catálogo son relativas a la fecha de apertura del portal (`desde(n)`); en el documento se muestran como ejemplo con fecha de corte del 3 de diciembre de 2026.
8. **Privacidad.** No subas correos, nombres o datos reales de asistentes. El portal ya usa datos de demostración.

---

## 7. Checklist de archivos antes de subir

- [ ] `web1.pdf` o `docs/web1_prompt_extraido.txt`.
- [ ] `Web/usuario/Eventia — Portal de usuario.html`.
- [ ] `docs/transcripcion_entrevista.md` (después del Chat 1).
- [ ] La estructura del documento.
- [ ] `docs/Documento_Proyecto_Eventia_Portal_Usuario.md` (solo si quieres revisión).
- [ ] `Web/img/logo.png` (opcional).
- [ ] Fotos propias (opcional, para el anexo 1).
- [ ] **No** subir backend, panel administrativo ni documentos que hablen de API, salvo que quieras contexto general y lo aclares.

---

## 8. Qué pedirle a Gemini que verifique al final

| Verificación | Pregunta |
|---|---|
| Alcance | ¿El documento afirma en algún momento que el portal tiene backend, API o base de datos? |
| Funciones | ¿Las funciones mencionadas existen en el HTML? |
| Almacenamiento | ¿Las claves de `localStorage` son exactamente `eventia_u_ins_v2`, `eventia_u_fav_v2`, `eventia_u_perfil_v2` y `eventia_tema`? |
| Reglas | ¿Se respetan cupo, duplicados, evento finalizado y código `INS-...`? |
| Datos | ¿Los eventos, ponentes, charlas y el certificado coinciden con el catálogo? |
| Secciones | ¿Están todas las secciones de la estructura, incluidos apéndices y anexos? |
| Placeholders | ¿Quedan textos como “[Nombre del docente]” o “[VERIFICAR]” que deban completarse? |
| Fotos | ¿El documento inventa imágenes o pide insertarlas? |
