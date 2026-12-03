// Módulo de reportes: catálogo, filtros, tabla y modo demostración.
// El modo demostración se activa si la API /reportes no está disponible y
// calcula los mismos indicadores con los endpoints CRUD existentes.

const REPORTES = {
    basico: {
        id: "basico",
        nivel: "Básico",
        titulo: "Ocupación y asistencia por charla",
        finalidad: "Ajustar cupos, salas y reprogramar charlas con baja convocatoria.",
        descripcion: "Fecha de inscripción · evento y ponente.",
        icono: "bi-people",
        columnas: [
            { clave: "charla", titulo: "Charla", tipo: "texto" },
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "sala", titulo: "Sala", tipo: "texto" },
            { clave: "cupo", titulo: "Cupo", tipo: "numero" },
            { clave: "inscritos", titulo: "Inscritos", tipo: "numero" },
            { clave: "asistieron", titulo: "Asistieron", tipo: "numero" },
            { clave: "ocupacion", titulo: "Ocupación %", tipo: "porcentaje" },
            { clave: "asistencia", titulo: "Asistencia %", tipo: "porcentaje" }
        ]
    },
    intermedio: {
        id: "intermedio",
        nivel: "Intermedio",
        titulo: "Rendimiento de eventos",
        finalidad: "Decidir qué eventos repetir, mantener o suspender según asistencia y certificación.",
        descripcion: "Intersección del rango con FechaInicio / FechaFin del evento.",
        icono: "bi-calendar2-range",
        columnas: [
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "inicio", titulo: "Inicio", tipo: "texto" },
            { clave: "fin", titulo: "Fin", tipo: "texto" },
            { clave: "estado", titulo: "Estado", tipo: "texto" },
            { clave: "charlas", titulo: "Charlas", tipo: "numero" },
            { clave: "inscritos", titulo: "Inscritos", tipo: "numero" },
            { clave: "asistieron", titulo: "Asistieron", tipo: "numero" },
            { clave: "asistencia", titulo: "Asistencia %", tipo: "porcentaje" },
            { clave: "certificados", titulo: "Certificados", tipo: "numero" },
            { clave: "sugerencia", titulo: "Sugerencia", tipo: "texto" }
        ]
    },
    avanzado: {
        id: "avanzado",
        nivel: "Avanzado",
        titulo: "Trazabilidad de certificación",
        finalidad: "Auditar pendientes de emisión y certificados sin asistencia registrada.",
        descripcion: "Fecha de emisión si hay certificado; fecha de inscripción si no lo hay.",
        icono: "bi-shield-check",
        columnas: [
            { clave: "asistente", titulo: "Asistente", tipo: "texto" },
            { clave: "correo", titulo: "Correo", tipo: "texto" },
            { clave: "evento", titulo: "Evento", tipo: "texto" },
            { clave: "charla", titulo: "Charla", tipo: "texto" },
            { clave: "fechaBase", titulo: "Fecha considerada", tipo: "texto" },
            { clave: "asistencia", titulo: "Asistencia", tipo: "texto" },
            { clave: "certificado", titulo: "Certificado", tipo: "texto" },
            { clave: "fechaEmision", titulo: "Fecha emisión", tipo: "texto" },
            { clave: "estado", titulo: "Estado", tipo: "texto" }
        ]
    }
};

let reporteActivo = "basico";
let ultimoReporte = null;
let catalogoDisponible = false;
let sesionActual = null;
let datosBase = null;

window.ReportesActuales = {
    obtener: () => ultimoReporte,
    id: () => reporteActivo
};

// ------------------------------ Inicio ------------------------------

sesionActual = montarLayout("reportes", "Buscar en el reporte...");
if (sesionActual) {
    construirNavegacion();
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
    document.getElementById("reportesNav").innerHTML = Object.values(REPORTES).map(r => `
        <button type="button" class="reportes-nivel ${r.id === reporteActivo ? "active" : ""}"
                data-reporte="${r.id}" aria-pressed="${r.id === reporteActivo}">
            <i class="bi ${r.icono}"></i> ${esc(r.nivel)} · ${esc(r.titulo)}
        </button>`).join("");

    document.querySelectorAll(".reportes-nivel").forEach(btn => {
        btn.addEventListener("click", () => {
            reporteActivo = btn.dataset.reporte;
            construirNavegacion();
            renderFiltros();
            generarReporte();
        });
    });
}

function conectarBotones() {
    document.getElementById("btnGenerar").addEventListener("click", generarReporte);
    document.getElementById("btnLimpiar").addEventListener("click", () => {
        document.getElementById("filtroDesde").value = "";
        document.getElementById("filtroHasta").value = "";
        renderFiltros();
        generarReporte();
    });
    document.getElementById("formFiltros").addEventListener("submit", e => {
        e.preventDefault();
        generarReporte();
    });
    document.getElementById("btnXlsx").addEventListener("click", exportarXlsx);
    document.getElementById("btnCsv").addEventListener("click", exportarCsv);
    document.getElementById("btnJson").addEventListener("click", exportarJson);
    document.getElementById("btnPdf").addEventListener("click", exportarPdf);
}

function actualizarOrigen() {
    const badge = document.getElementById("origenDatos");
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
    const comun = `
        <div>
            <label class="form-label" for="filtroEvento">Evento</label>
            <select class="form-select" id="filtroEvento"><option value="">Todos</option></select>
        </div>`;

    if (reporteActivo === "basico") {
        extra.innerHTML = comun + `
            <div>
                <label class="form-label" for="filtroPonente">Ponente</label>
                <select class="form-select" id="filtroPonente"><option value="">Todos</option></select>
            </div>`;
    } else if (reporteActivo === "intermedio") {
        extra.innerHTML = comun + `
            <div>
                <label class="form-label" for="filtroMin">Inscripciones mínimas</label>
                <input type="number" class="form-control" id="filtroMin" min="0" step="1" value="0">
            </div>`;
    } else {
        extra.innerHTML = comun + `
            <div class="reportes-check">
                <input class="form-check-input" type="checkbox" id="filtroPendientes">
                <label for="filtroPendientes">Solo pendientes de emisión</label>
            </div>
            <div class="reportes-check">
                <input class="form-check-input" type="checkbox" id="filtroInconsistencias">
                <label for="filtroInconsistencias">Solo inconsistencias</label>
            </div>`;
    }

    document.getElementById("reporteDescripcion").textContent = REPORTES[reporteActivo].descripcion;
    llenarFiltroEventos();
    if (reporteActivo === "basico") llenarFiltroPonentes();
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

async function llenarFiltroPonentes() {
    const select = document.getElementById("filtroPonente");
    if (!select) return;
    try {
        const base = await cargarDatosBase();
        llenarSelect("filtroPonente", base.ponentes, p => p.id, p => p.nombre, "Todos los ponentes");
    } catch {
        // El reporte sigue funcionando sin el filtro de ponente.
    }
}

function leerFiltros() {
    const valor = id => (document.getElementById(id) || {}).value || "";
    const filtros = {
        desde: valor("filtroDesde"),
        hasta: valor("filtroHasta"),
        eventoId: 0,
        ponenteId: 0,
        minInscripciones: 0,
        soloPendientes: false,
        soloInconsistencias: false
    };

    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
        mostrarAlerta("La fecha 'desde' no puede ser posterior a 'hasta'.", "warning");
        return null;
    }

    if (document.getElementById("filtroEvento"))
        filtros.eventoId = Number(valor("filtroEvento")) || 0;
    if (document.getElementById("filtroPonente"))
        filtros.ponenteId = Number(valor("filtroPonente")) || 0;
    if (document.getElementById("filtroMin"))
        filtros.minInscripciones = Number(valor("filtroMin")) || 0;
    if (document.getElementById("filtroPendientes"))
        filtros.soloPendientes = document.getElementById("filtroPendientes").checked;
    if (document.getElementById("filtroInconsistencias"))
        filtros.soloInconsistencias = document.getElementById("filtroInconsistencias").checked;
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
    añadir("minInscripciones", f.minInscripciones);
    añadir("soloPendientes", f.soloPendientes ? "true" : "");
    añadir("soloInconsistencias", f.soloInconsistencias ? "true" : "");
    return partes.join("&");
}

// ------------------------------ Generación ------------------------------

async function generarReporte() {
    const filtros = leerFiltros();
    if (!filtros) return;
    document.getElementById("alerta").innerHTML = "";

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

function estadoDeEvento(e) {
    const hoy = hoyISO();
    const inicio = fechaISO(e.fechaInicio);
    const fin = fechaISO(e.fechaFin);
    if (inicio && inicio > hoy) return "Próximo";
    if (fin && fin < hoy) return "Finalizado";
    return "En curso";
}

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

    if (id === "basico") {
        const charlas = base.charlas.filter(c =>
            (!filtros.eventoId || mismoId(c.eventoId, filtros.eventoId)) &&
            (!filtros.ponenteId || mismoId(c.ponenteId, filtros.ponenteId)));

        charlas.forEach(c => {
            const ins = base.inscripciones.filter(i =>
                mismoId(i.charlaId, c.id) && enRango(i.fecha, filtros.desde, filtros.hasta));
            const cupo = numero(c.cupo);
            const inscritos = ins.length;
            const asistieron = ins.filter(i => esVerdadero(i.asistio)).length;
            resultado.filas.push({
                charla: c.titulo || "—", evento: c.eventoNombre || "—", sala: c.sala || "—",
                cupo, inscritos, asistieron,
                ocupacion: porcentaje(inscritos, cupo),
                asistencia: porcentaje(asistieron, inscritos)
            });
        });
        const totalCupo = resultado.filas.reduce((s, f) => s + f.cupo, 0);
        const totalIns = resultado.filas.reduce((s, f) => s + f.inscritos, 0);
        const totalAsis = resultado.filas.reduce((s, f) => s + f.asistieron, 0);
        resultado.resumen = [
            { etiqueta: "Charlas analizadas", valor: resultado.filas.length },
            { etiqueta: "Cupo total", valor: totalCupo },
            { etiqueta: "Inscripciones", valor: totalIns },
            { etiqueta: "Asistencias", valor: totalAsis },
            { etiqueta: "Ocupación media", valor: resultado.filas.length ? resultado.filas.reduce((s, f) => s + f.ocupacion, 0) / resultado.filas.length : 0 },
            { etiqueta: "Asistencia global", valor: porcentaje(totalAsis, totalIns) }
        ];
    }

    if (id === "intermedio") {
        const eventos = base.eventos.filter(e =>
            (!filtros.eventoId || mismoId(e.id, filtros.eventoId)) &&
            (!filtros.hasta || !fechaISO(e.fechaInicio) || fechaISO(e.fechaInicio) <= filtros.hasta) &&
            (!filtros.desde || !fechaISO(e.fechaFin) || fechaISO(e.fechaFin) >= filtros.desde));

        let totalCharlas = 0, totalIns = 0, totalAsis = 0, totalCert = 0;
        eventos.forEach(e => {
            const charlas = base.charlas.filter(c => mismoId(c.eventoId, e.id));
            const ids = new Set(charlas.map(c => numero(c.id)));
            const ins = base.inscripciones.filter(i => ids.has(numero(i.charlaId)));
            const asistieron = ins.filter(i => esVerdadero(i.asistio));
            const certificados = base.certificados.filter(c => ins.some(i => mismoId(i.id, c.inscripcionId)));
            if (filtros.minInscripciones > 0 && ins.length < filtros.minInscripciones) return;

            const pAsis = porcentaje(asistieron.length, ins.length);
            const pCert = porcentaje(certificados.length, asistieron.length);
            let sugerencia;
            if (ins.length === 0) sugerencia = "Sin demanda: revisar programación";
            else if (pAsis >= 70 && pCert >= 60) sugerencia = "Repetir formato";
            else if (pAsis >= 50) sugerencia = "Mantener con ajustes";
            else sugerencia = "Revisar difusión u horario";

            resultado.filas.push({
                evento: e.nombre || "—", inicio: fechaISO(e.fechaInicio), fin: fechaISO(e.fechaFin),
                estado: estadoDeEvento(e), charlas: charlas.length, inscritos: ins.length,
                asistieron: asistieron.length, asistencia: pAsis,
                certificados: certificados.length, sugerencia
            });
            totalCharlas += charlas.length;
            totalIns += ins.length;
            totalAsis += asistieron.length;
            totalCert += certificados.length;
        });
        resultado.resumen = [
            { etiqueta: "Eventos analizados", valor: resultado.filas.length },
            { etiqueta: "Charlas", valor: totalCharlas },
            { etiqueta: "Inscripciones", valor: totalIns },
            { etiqueta: "Asistencia global", valor: porcentaje(totalAsis, totalIns) },
            { etiqueta: "Certificados", valor: totalCert },
            { etiqueta: "Certificación sobre asistencia", valor: porcentaje(totalCert, totalAsis) }
        ];
    }

    if (id === "avanzado") {
        let emitidos = 0, pendientes = 0, sinAsistencia = 0, inconsistencias = 0;
        base.inscripciones.forEach(i => {
            const charla = base.charlas.find(c => mismoId(c.id, i.charlaId)) || {};
            const evento = base.eventos.find(e => mismoId(e.id, charla.eventoId)) || {};
            const asistente = base.asistentes.find(a => mismoId(a.id, i.asistenteId)) || {};
            const certificado = base.certificados.find(c => mismoId(c.inscripcionId, i.id)) || null;
            const fechaInscripcion = fechaISO(i.fecha);
            const fechaEmision = certificado ? fechaISO(certificado.fechaEmision) : "";
            const fechaBase = certificado ? fechaEmision : fechaInscripcion;

            if (filtros.eventoId && !mismoId(charla.eventoId, filtros.eventoId)) return;
            if (!enRango(fechaBase, filtros.desde, filtros.hasta)) return;

            const asistio = esVerdadero(i.asistio);
            const tieneCertificado = !!certificado && !!(certificado.codigo || certificado.id);
            let estado;
            if (tieneCertificado && asistio) { estado = "Certificado"; emitidos++; }
            else if (tieneCertificado && !asistio) { estado = "Inconsistente"; inconsistencias++; }
            else if (asistio) { estado = "Pendiente de emisión"; pendientes++; }
            else { estado = "Sin asistencia"; sinAsistencia++; }

            if (filtros.soloPendientes && estado !== "Pendiente de emisión") return;
            if (filtros.soloInconsistencias && estado !== "Inconsistente") return;

            resultado.filas.push({
                asistente: asistente.nombre || i.asistenteNombre || "—",
                correo: asistente.correo || "",
                evento: evento.nombre || charla.eventoNombre || "—",
                charla: charla.titulo || i.charlaTitulo || "—",
                fechaBase, asistencia: asistio ? "Sí" : "No",
                certificado: certificado ? (certificado.codigo || "Emitido") : "—",
                fechaEmision: certificado ? fechaEmision : "—",
                estado
            });
        });
        const total = resultado.filas.length;
        resultado.resumen = [
            { etiqueta: "Registros analizados", valor: total },
            { etiqueta: "Certificados emitidos", valor: emitidos },
            { etiqueta: "Pendientes de emisión", valor: pendientes },
            { etiqueta: "Sin asistencia", valor: sinAsistencia },
            { etiqueta: "Inconsistencias", valor: inconsistencias },
            { etiqueta: "Tasa de certificación", valor: porcentaje(emitidos, emitidos + pendientes + inconsistencias) }
        ];
    }

    return resultado;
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

function claseEstado(estado) {
    const s = String(estado || "").toLowerCase();
    if (s.includes("certificado") && !s.includes("pendiente")) return "reportes-estado--ok";
    if (s.includes("pendiente") || s.includes("curso")) return "reportes-estado--aviso";
    if (s.includes("inconsistente")) return "reportes-estado--error";
    return "";
}

function puedeVerCorreos() {
    const rol = String(sesionActual.rol || sesionActual.tipo || "").toLowerCase();
    return sesionActual.esAdmin === true || rol === "admin" || rol === "administrador" ||
        String(sesionActual.nombreUsuario || "").toLowerCase() === "admin";
}

function pintarReporte() {
    if (!ultimoReporte) return;
    const meta = REPORTES[ultimoReporte.reporte] || REPORTES[reporteActivo];
    document.getElementById("reporteTitulo").innerHTML =
        `<i class="bi ${meta.icono} panel-ico"></i>${esc(ultimoReporte.titulo)}`;
    document.getElementById("reporteFinalidad").textContent = ultimoReporte.finalidad;
    document.getElementById("reporteGenerado").textContent =
        `Generado: ${String(ultimoReporte.generadoEn).replace("T", " ").slice(0, 19)} · ${ultimoReporte.fuente === "api" ? "API" : "Datos existentes (demo)"}`;

    const resumen = document.getElementById("resumenGrid");
    resumen.innerHTML = ultimoReporte.resumen.length
        ? ultimoReporte.resumen.map(item => {
            const texto = /%|tasa|media|global/i.test(item.etiqueta)
                ? `${formatoNumero(item.valor)} %` : formatoNumero(item.valor);
            return `<div class="resumen-card"><p class="resumen-etiqueta">${esc(item.etiqueta)}</p>
                    <p class="resumen-valor">${esc(texto)}</p></div>`;
        }).join("")
        : '<p class="text-muted mb-0">Sin filas para los filtros seleccionados.</p>';

    const columnas = ultimoReporte.columnas;
    document.getElementById("reporteHead").innerHTML = "<tr>" + columnas.map(c =>
        `<th class="${c.tipo === "texto" ? "" : "numero"}">${esc(c.titulo)}</th>`).join("") + "</tr>";

    const verCorreos = puedeVerCorreos();
    document.getElementById("reporteBody").innerHTML = ultimoReporte.filas.length
        ? ultimoReporte.filas.map(fila => "<tr>" + columnas.map(c => {
            let valor = fila[c.clave];
            if (c.clave === "correo" && !verCorreos) valor = "••••@••••";
            const contenido = c.clave === "estado"
                ? `<span class="reportes-estado ${claseEstado(valor)}">${esc(formatoCelda(valor, c.tipo))}</span>`
                : esc(formatoCelda(valor, c.tipo));
            return `<td class="${c.tipo === "texto" ? "" : "numero"}">${contenido}</td>`;
        }).join("") + "</tr>").join("")
        : `<tr><td colspan="${columnas.length}" class="text-center text-muted py-4">Sin datos para los filtros seleccionados.</td></tr>`;

    aplicarBusqueda();
}
