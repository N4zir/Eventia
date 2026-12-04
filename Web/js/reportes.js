// Módulo de reportes: catálogo de tres reportes de nivel básico e intermedio.
// Funciona de dos formas:
//   1. Página catálogo (reportes.html) con navegación y filtros.
//   2. Página individual (reportes/<id>.html) mediante <body data-reporte="<id>">.
// El modo demostración se activa si la API /reportes no está disponible y
// calcula los mismos indicadores con los endpoints CRUD existentes.

const REPORTES = {
    inscripciones: {
        id: "inscripciones",
        nivel: "Básico",
        titulo: "Inscripciones registradas",
        finalidad: "Revisar las inscripciones por evento, fecha y estado de asistencia.",
        descripcion: "Detalle de cada inscripción con su evento, charla y fecha.",
        icono: "bi-ticket-perforated",
        columnas: [
            { clave: "asistente", titulo: "Asistente", tipo: "texto" },
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "charla", titulo: "Charla", tipo: "texto" },
            { clave: "fecha", titulo: "Fecha", tipo: "texto" },
            { clave: "asistio", titulo: "Asistió", tipo: "texto" }
        ]
    },
    eventos: {
        id: "eventos",
        nivel: "Intermedio",
        titulo: "Resumen por evento",
        finalidad: "Ver la participación global de cada evento y su porcentaje de asistencia.",
        descripcion: "Totales de charlas, inscripciones y asistencias por evento.",
        icono: "bi-calendar2-check",
        columnas: [
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "inicio", titulo: "Inicio", tipo: "texto" },
            { clave: "fin", titulo: "Fin", tipo: "texto" },
            { clave: "charlas", titulo: "Charlas", tipo: "numero" },
            { clave: "inscritos", titulo: "Inscritos", tipo: "numero" },
            { clave: "asistentes", titulo: "Asistentes", tipo: "numero" },
            { clave: "asistencia", titulo: "Asistencia %", tipo: "porcentaje" }
        ]
    },
    certificados: {
        id: "certificados",
        nivel: "Intermedio",
        titulo: "Certificados emitidos",
        finalidad: "Consultar los certificados emitidos con su asistente, evento y fecha.",
        descripcion: "Listado de certificados con código y fecha de emisión.",
        icono: "bi-patch-check",
        columnas: [
            { clave: "asistente", titulo: "Asistente", tipo: "texto" },
            { clave: "correo", titulo: "Correo", tipo: "texto" },
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "charla", titulo: "Charla", tipo: "texto" },
            { clave: "codigo", titulo: "Código", tipo: "texto" },
            { clave: "fechaEmision", titulo: "Fecha emisión", tipo: "texto" }
        ]
    }
};

const REPORTES_CON_FECHAS = new Set(["inscripciones", "eventos", "certificados"]);

let reporteActivo = "inscripciones";
let ultimoReporte = null;
let catalogoDisponible = false;
let sesionActual = null;
let datosBase = null;
let autoExpandir = false;

window.ReportesActuales = {
    obtener: () => ultimoReporte,
    id: () => reporteActivo
};

// ------------------------------ Inicio ------------------------------

const ES_PAGINA_DETALLE = Boolean(document.body.dataset.reporte);
const ES_PAGINA_CATALOGO = Boolean(document.getElementById("reportesNav"));

if (ES_PAGINA_DETALLE && REPORTES[document.body.dataset.reporte]) {
    reporteActivo = document.body.dataset.reporte;
}

sesionActual = montarLayout("reportes", "Buscar en el reporte...");
if (sesionActual && (ES_PAGINA_DETALLE || ES_PAGINA_CATALOGO)) {
    if (ES_PAGINA_CATALOGO) construirNavegacion();
    conectarBotones();
    renderFiltros();
    iniciar();
}

async function iniciar() {
    catalogoDisponible = await cargarCatalogo();
    actualizarOrigen();
    await generarReporte();
}

function construirNavegacion() {
    const contenedor = document.getElementById("reportesNav");
    if (!contenedor) return;

    contenedor.innerHTML = Object.values(REPORTES).map(r => `
        <article class="reporte-card ${r.id === reporteActivo ? "active" : ""}">
            <button type="button" class="reporte-card-main" data-reporte="${r.id}"
                    aria-pressed="${r.id === reporteActivo}">
                <span class="reporte-card-icon"><i class="bi ${r.icono}"></i></span>
                <span class="reporte-card-texto">
                    <span class="reporte-card-nivel">${esc(r.nivel)}</span>
                    <span class="reporte-card-titulo">${esc(r.titulo)}</span>
                    <span class="reporte-card-desc">${esc(r.descripcion)}</span>
                </span>
            </button>
            <a class="reporte-card-link" href="reportes/${r.id}.html">
                Abrir página <i class="bi bi-box-arrow-up-right"></i>
            </a>
        </article>`).join("");

    document.querySelectorAll(".reporte-card-main").forEach(btn => {
        btn.addEventListener("click", () => {
            reporteActivo = btn.dataset.reporte;
            construirNavegacion();
            renderFiltros();
            generarYExpandir();
        });
    });
}

function conectarBotones() {
    const al = (id, evento) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(evento.tipo || "click", evento.fn);
    };

    al("btnGenerar", { fn: generarYExpandir });
    al("btnLimpiar", {
        fn: () => {
            const desde = document.getElementById("filtroDesde");
            const hasta = document.getElementById("filtroHasta");
            if (desde) desde.value = "";
            if (hasta) hasta.value = "";
            renderFiltros();
            generarYExpandir();
        }
    });
    al("formFiltros", {
        tipo: "submit",
        fn: e => {
            e.preventDefault();
            generarYExpandir();
        }
    });
    al("btnXlsx", { fn: exportarXlsx });
    al("btnCsv", { fn: exportarCsv });
    al("btnJson", { fn: exportarJson });
    al("btnPdf", { fn: exportarPdf });
}

function actualizarOrigen() {
    const badge = document.getElementById("origenDatos");
    if (!badge) return;
    if (catalogoDisponible) {
        badge.className = "reportes-origen";
        badge.innerHTML = '<i class="bi bi-diagram-3"></i> Datos: API /reportes';
    } else {
        badge.className = "reportes-origen demo";
        badge.innerHTML = '<i class="bi bi-exclamation-circle"></i> Datos: endpoints existentes (demo)';
    }
}

// ------------------------------ Catálogo y filtros ------------------------------

async function cargarCatalogo() {
    try {
        const lista = await api("/reportes/catalogo");
        if (!Array.isArray(lista)) return false;
        lista.forEach(info => {
            const destino = REPORTES[info.id];
            if (!destino) return;
            if (info.titulo) destino.titulo = info.titulo;
            if (info.finalidad) destino.finalidad = info.finalidad;
            if (info.descripcion) destino.descripcion = info.descripcion;
        });
        return true;
    } catch {
        return false;
    }
}

async function cargarDatosBase() {
    if (datosBase) return datosBase;
    const rutas = ["/eventos", "/charlas", "/ponentes", "/asistentes", "/inscripciones", "/certificados"];
    const res = await Promise.allSettled(rutas.map(cargarLista));
    const lista = r => (r.status === "fulfilled" && Array.isArray(r.value)) ? r.value : [];
    datosBase = {
        eventos: lista(res[0]),
        charlas: lista(res[1]),
        ponentes: lista(res[2]),
        asistentes: lista(res[3]),
        inscripciones: lista(res[4]),
        certificados: lista(res[5])
    };
    return datosBase;
}

function renderFiltros() {
    const extra = document.getElementById("filtrosExtra");
    const usaFechas = REPORTES_CON_FECHAS.has(reporteActivo);

    document.querySelectorAll(".filtro-fecha").forEach(el => el.classList.toggle("d-none", !usaFechas));
    if (!extra) return;

    let html = `
        <div class="reportes-campo">
            <label class="form-label" for="filtroEvento">Evento</label>
            <select class="form-select" id="filtroEvento"><option value="">Todos</option></select>
        </div>`;

    if (reporteActivo === "inscripciones") {
        html += `
            <div class="reportes-check">
                <input class="form-check-input" type="checkbox" id="filtroAsistieron">
                <label for="filtroAsistieron">Solo asistieron</label>
            </div>`;
    }

    extra.innerHTML = html;

    const descripcion = document.getElementById("reporteDescripcion");
    if (descripcion) descripcion.textContent = REPORTES[reporteActivo].descripcion;
    llenarFiltroEventos();
}

async function llenarFiltroEventos() {
    const select = document.getElementById("filtroEvento");
    if (!select) return;
    try {
        const base = await cargarDatosBase();
        llenarSelect("filtroEvento", base.eventos, e => e.id, e => e.nombre, "Todos los eventos");
    } catch {
        // El reporte sigue funcionando sin el filtro de evento.
    }
}

function leerFiltros() {
    const valor = id => (document.getElementById(id) || {}).value || "";
    const filtros = {
        desde: "",
        hasta: "",
        eventoId: 0,
        ponenteId: 0,
        soloAsistieron: false
    };

    if (REPORTES_CON_FECHAS.has(reporteActivo)) {
        filtros.desde = valor("filtroDesde");
        filtros.hasta = valor("filtroHasta");
    }

    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
        mostrarAlerta("La fecha 'desde' no puede ser posterior a 'hasta'.", "warning");
        return null;
    }

    if (document.getElementById("filtroEvento"))
        filtros.eventoId = Number(valor("filtroEvento")) || 0;
    if (document.getElementById("filtroAsistieron"))
        filtros.soloAsistieron = document.getElementById("filtroAsistieron").checked;
    return filtros;
}

function queryFiltros(f) {
    const partes = [];
    const añadir = (clave, valor) => {
        if (valor !== "" && valor !== 0 && valor !== false)
            partes.push(encodeURIComponent(clave) + "=" + encodeURIComponent(valor));
    };
    añadir("desde", f.desde);
    añadir("hasta", f.hasta);
    añadir("eventoId", f.eventoId);
    añadir("ponenteId", f.ponenteId);
    añadir("soloAsistieron", f.soloAsistieron ? "true" : "");
    return partes.join("&");
}

// ------------------------------ Generación ------------------------------

async function generarYExpandir() {
    autoExpandir = true;
    try {
        await generarReporte();
    } finally {
        autoExpandir = false;
    }
}

async function generarReporte() {
    const filtros = leerFiltros();
    if (!filtros) return;
    const alerta = document.getElementById("alerta");
    if (alerta) alerta.innerHTML = "";

    if (catalogoDisponible) {
        try {
            const r = await api(`/reportes/${reporteActivo}?${queryFiltros(filtros)}`);
            ultimoReporte = normalizar(r);
            pintarReporte();
            return;
        } catch (e) {
            catalogoDisponible = false;
            actualizarOrigen();
            mostrarAlerta(`La API de reportes no respondió (${e.message}). Se usan los endpoints existentes.`, "warning");
        }
    }

    try {
        const base = await cargarDatosBase();
        ultimoReporte = construirDemo(reporteActivo, filtros, base);
        pintarReporte();
    } catch (e) {
        mostrarAlerta(`No se pudo generar el reporte: ${e.message}`, "danger");
    }
}

function normalizar(r) {
    return {
        reporte: r.reporte || reporteActivo,
        titulo: r.titulo || REPORTES[reporteActivo].titulo,
        finalidad: r.finalidad || REPORTES[reporteActivo].finalidad,
        generadoEn: r.generadoEn || new Date().toISOString(),
        columnas: Array.isArray(r.columnas) && r.columnas.length ? r.columnas : REPORTES[reporteActivo].columnas,
        filas: Array.isArray(r.filas) ? r.filas : [],
        resumen: Array.isArray(r.resumen) ? r.resumen : [],
        filtrosAplicados: r.filtrosAplicados || {},
        fuente: r.fuente || "api"
    };
}

// ------------------------------ Modo demostración ------------------------------

function enRango(fecha, desde, hasta) {
    const v = fechaISO(fecha);
    if (!v) return !desde && !hasta;
    return (!desde || v >= desde) && (!hasta || v <= hasta);
}

function numero(v) { return Number(v) || 0; }
function porcentaje(parte, total) { return total > 0 ? parte * 100 / total : 0; }
function mismoId(a, b) { return numero(a) === numero(b); }

function construirDemo(id, filtros, base) {
    const meta = REPORTES[id];
    const resultado = normalizar({
        reporte: id,
        titulo: meta.titulo,
        finalidad: meta.finalidad,
        columnas: meta.columnas,
        filas: [],
        resumen: [],
        filtrosAplicados: filtros,
        fuente: "demo"
    });

    let datos = { filas: [], resumen: [] };

    if (id === "inscripciones") datos = demoInscripciones(filtros, base);
    else if (id === "eventos") datos = demoEventos(filtros, base);
    else if (id === "certificados") datos = demoCertificados(filtros, base);

    resultado.filas = datos.filas;
    resultado.resumen = datos.resumen;
    return resultado;
}

function demoInscripciones(filtros, base) {
    const filas = base.inscripciones
        .filter(i => {
            const charla = base.charlas.find(c => mismoId(c.id, i.charlaId)) || {};
            const evento = base.eventos.find(e => mismoId(e.id, charla.eventoId)) || {};
            if (filtros.eventoId && !mismoId(evento.id, filtros.eventoId)) return false;
            if (!enRango(i.fecha, filtros.desde, filtros.hasta)) return false;
            if (filtros.soloAsistieron && !esVerdadero(i.asistio)) return false;
            return true;
        })
        .map(i => {
            const charla = base.charlas.find(c => mismoId(c.id, i.charlaId)) || {};
            const evento = base.eventos.find(e => mismoId(e.id, charla.eventoId)) || {};
            return {
                asistente: i.asistenteNombre || "—",
                evento: evento.nombre || charla.eventoNombre || "—",
                charla: i.charlaTitulo || charla.titulo || "—",
                fecha: fechaISO(i.fecha),
                asistio: esVerdadero(i.asistio) ? "Sí" : "No"
            };
        })
        .sort((a, b) => `${a.evento} ${a.charla} ${a.asistente}`.localeCompare(`${b.evento} ${b.charla} ${b.asistente}`));

    const asistieron = filas.filter(f => f.asistio === "Sí").length;
    return {
        filas,
        resumen: [
            { etiqueta: "Inscripciones", valor: filas.length },
            { etiqueta: "Asistieron", valor: asistieron },
            { etiqueta: "No asistieron", valor: filas.length - asistieron },
            { etiqueta: "Asistencia global", valor: porcentaje(asistieron, filas.length) }
        ]
    };
}

function demoEventos(filtros, base) {
    const filas = base.eventos
        .filter(e => !filtros.eventoId || mismoId(e.id, filtros.eventoId))
        .map(e => {
            const charlas = base.charlas.filter(c => mismoId(c.eventoId, e.id));
            const ids = new Set(charlas.map(c => numero(c.id)));
            const inscripciones = base.inscripciones.filter(i =>
                ids.has(numero(i.charlaId)) && enRango(i.fecha, filtros.desde, filtros.hasta));
            const asistentes = inscripciones.filter(i => esVerdadero(i.asistio)).length;
            return {
                evento: e.nombre || "—",
                inicio: fechaISO(e.fechaInicio),
                fin: fechaISO(e.fechaFin),
                charlas: charlas.length,
                inscritos: inscripciones.length,
                asistentes,
                asistencia: porcentaje(asistentes, inscripciones.length)
            };
        })
        .sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));

    const totalCharlas = filas.reduce((s, f) => s + f.charlas, 0);
    const totalInscritos = filas.reduce((s, f) => s + f.inscritos, 0);
    const totalAsistentes = filas.reduce((s, f) => s + f.asistentes, 0);
    return {
        filas,
        resumen: [
            { etiqueta: "Eventos", valor: filas.length },
            { etiqueta: "Charlas", valor: totalCharlas },
            { etiqueta: "Inscripciones", valor: totalInscritos },
            { etiqueta: "Asistentes", valor: totalAsistentes },
            { etiqueta: "Asistencia global", valor: porcentaje(totalAsistentes, totalInscritos) }
        ]
    };
}

function demoCertificados(filtros, base) {
    const filas = [];
    base.certificados.forEach(ce => {
        const inscripcion = base.inscripciones.find(i => mismoId(i.id, ce.inscripcionId)) || {};
        const charla = base.charlas.find(c => mismoId(c.id, inscripcion.charlaId)) || {};
        const evento = base.eventos.find(e => mismoId(e.id, charla.eventoId)) || {};
        const asistente = base.asistentes.find(a => mismoId(a.id, inscripcion.asistenteId)) || {};

        if (filtros.eventoId && !mismoId(evento.id, filtros.eventoId)) return;
        if (!enRango(ce.fechaEmision, filtros.desde, filtros.hasta)) return;

        filas.push({
            asistente: asistente.nombre || ce.asistenteNombre || "—",
            correo: asistente.correo || "",
            evento: evento.nombre || "—",
            charla: charla.titulo || ce.charlaTitulo || "—",
            codigo: ce.codigo || "—",
            fechaEmision: fechaISO(ce.fechaEmision) || "—"
        });
    });

    filas.sort((a, b) => String(b.fechaEmision).localeCompare(String(a.fechaEmision)));

    const asistentes = new Set(filas.map(f => f.asistente));
    const eventos = new Set(filas.map(f => f.evento));
    return {
        filas,
        resumen: [
            { etiqueta: "Certificados", valor: filas.length },
            { etiqueta: "Asistentes", valor: asistentes.size },
            { etiqueta: "Eventos", valor: eventos.size },
            { etiqueta: "Última emisión", valor: filas.length ? filas[0].fechaEmision : "—" }
        ]
    };
}

// ------------------------------ Pintado ------------------------------

function formatoNumero(v) {
    return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(numero(v));
}

function formatoCelda(valor, tipo) {
    if (tipo === "numero") return formatoNumero(valor);
    if (tipo === "porcentaje") return `${formatoNumero(valor)} %`;
    return valor == null || valor === "" ? "—" : String(valor);
}

function puedeVerCorreos() {
    const rol = String(sesionActual.rol || sesionActual.tipo || "").toLowerCase();
    return sesionActual.esAdmin === true || rol === "admin" || rol === "administrador" ||
        String(sesionActual.nombreUsuario || "").toLowerCase() === "admin";
}

function expandirSeccion(id) {
    const el = document.getElementById(id);
    if (el && window.bootstrap && bootstrap.Collapse) {
        bootstrap.Collapse.getOrCreateInstance(el, { toggle: false }).show();
    }
}

function pintarReporte() {
    if (!ultimoReporte) return;
    const meta = REPORTES[ultimoReporte.reporte] || REPORTES[reporteActivo];

    const titulo = document.getElementById("reporteTitulo");
    if (titulo) titulo.innerHTML = `<i class="bi ${meta.icono} panel-ico"></i>${esc(ultimoReporte.titulo)}`;
    const finalidad = document.getElementById("reporteFinalidad");
    if (finalidad) finalidad.textContent = ultimoReporte.finalidad;
    const generado = document.getElementById("reporteGenerado");
    if (generado) {
        generado.textContent =
            `Generado: ${String(ultimoReporte.generadoEn).replace("T", " ").slice(0, 19)} · ${ultimoReporte.fuente === "api" ? "API" : "Datos existentes (demo)"}`;
    }

    const resumen = document.getElementById("resumenGrid");
    if (resumen) {
        resumen.innerHTML = ultimoReporte.resumen.length
            ? ultimoReporte.resumen.map(item => {
                const esNumero = typeof item.valor === "number";
                const esPorcentaje = /%|tasa|media|global/i.test(item.etiqueta);
                const texto = esNumero
                    ? (esPorcentaje ? `${formatoNumero(item.valor)} %` : formatoNumero(item.valor))
                    : String(item.valor ?? "—");
                return `<div class="resumen-card"><p class="resumen-etiqueta">${esc(item.etiqueta)}</p>
                        <p class="resumen-valor">${esc(texto)}</p></div>`;
            }).join("")
            : '<p class="text-muted mb-0">Sin filas para los filtros seleccionados.</p>';
    }

    const columnas = ultimoReporte.columnas;
    const head = document.getElementById("reporteHead");
    if (head) {
        head.innerHTML = "<tr>" + columnas.map(c =>
            `<th class="${c.tipo === "texto" ? "" : "numero"}">${esc(c.titulo)}</th>`).join("") + "</tr>";
    }

    const verCorreos = puedeVerCorreos();
    const body = document.getElementById("reporteBody");
    if (body) {
        body.innerHTML = ultimoReporte.filas.length
            ? ultimoReporte.filas.map(fila => "<tr>" + columnas.map(c => {
                let valor = fila[c.clave];
                if (c.clave === "correo" && !verCorreos) valor = "••••@••••";
                return `<td class="${c.tipo === "texto" ? "" : "numero"}">${esc(formatoCelda(valor, c.tipo))}</td>`;
            }).join("") + "</tr>").join("")
            : `<tr><td colspan="${columnas.length}" class="text-center text-muted py-4">Sin datos para los filtros seleccionados.</td></tr>`;
    }

    const total = document.getElementById("reporteTotal");
    if (total) {
        total.textContent = ultimoReporte.filas.length
            ? `${formatoNumero(ultimoReporte.filas.length)} registros`
            : "Sin registros";
    }

    if (autoExpandir) {
        expandirSeccion("cResumen");
        expandirSeccion("cDetalle");
    }
    aplicarBusqueda();
}
