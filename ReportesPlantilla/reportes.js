const sesion = montarLayout("reportes");
const ROLES_PERMITIDOS = ["Administrador", "Recepcionista"];
let ultimo = null;   // Último resultado: { titulo, columnas, filas }

const DESCRIPCIONES = {
    basico: "Clientes con sus vehículos. Útil para llamar a clientes o revisar su información.",
    intermedio: "Servicios más vendidos en un período: órdenes, cantidad e ingreso.",
    avanzado: "Facturación con filtros combinados y resumen estadístico."
};

if (sesion) {
    if (ROLES_PERMITIDOS.includes(sesion.rol)) {
        document.getElementById("zonaContenido").classList.remove("d-none");
        cargarCombos();
        cambiarTipo();
    } else {
        mostrarAlerta("Tu rol no tiene acceso a los reportes.", "warning");
    }
}

// ---------- Filtros ----------

async function cargarCombos() {
    try {
        const [servicios, mecanicos, clientes] = await Promise.all([
            api("/servicios"), api("/mecanicos"), api("/clientes")
        ]);
        llenarSelect("iServicio", servicios, s => s.id, s => s.nombre, "Todos los servicios");
        llenarSelect("aMecanico", mecanicos, m => m.id, m => m.nombre, "Todos los mecánicos");
        llenarSelect("aCliente", clientes, c => c.id, c => c.nombre, "Todos los clientes");
    } catch (error) {
        mostrarAlerta(error.message, "danger");
    }
}

function llenarSelect(id, lista, valor, texto, etiquetaTodos) {
    document.getElementById(id).innerHTML =
        `<option value="">${etiquetaTodos}</option>` +
        lista.map(x => `<option value="${valor(x)}">${esc(texto(x))}</option>`).join("");
}

// Muestra solo los filtros del reporte elegido
function cambiarTipo() {
    const tipo = document.getElementById("tipoReporte").value;
    document.getElementById("panelBasico").classList.toggle("d-none", tipo !== "basico");
    document.getElementById("panelIntermedio").classList.toggle("d-none", tipo !== "intermedio");
    document.getElementById("panelAvanzado").classList.toggle("d-none", tipo !== "avanzado");
    document.getElementById("descripcion").textContent = DESCRIPCIONES[tipo];
    limpiarResultado();
}

// Convierte los filtros con valor en parámetros de URL
function parametros(lista) {
    const p = new URLSearchParams();
    lista.forEach(([clave, id]) => {
        const valor = document.getElementById(id).value.trim();
        if (valor) p.append(clave, valor);
    });
    return p.toString();
}

// ---------- Consultas ----------

async function consultar() {
    const tipo = document.getElementById("tipoReporte").value;
    try {
        if (tipo === "basico") await consultarBasico();
        else if (tipo === "intermedio") await consultarIntermedio();
        else await consultarAvanzado();
    } catch (error) {
        mostrarAlerta(error.message, "danger");
        limpiarResultado();
    }
}

async function consultarBasico() {
    const datos = await api("/reportes/clientes-vehiculos");
    mostrarTabla({
        titulo: "Clientes y sus vehiculos",
        columnas: ["Cliente", "Teléfono", "Placa", "Marca", "Modelo", "Año"],
        filas: datos.map(d => [
            d.cliente, d.telefono || "-", d.placa || "Sin vehículos",
            d.marca || "-", d.modelo || "-", d.anio || "-"
        ])
    });
}

async function consultarIntermedio() {
    const q = parametros([["desde", "iDesde"], ["hasta", "iHasta"], ["servicioId", "iServicio"]]);
    const datos = await api("/reportes/servicios-vendidos?" + q);
    const total = datos.reduce((suma, d) => suma + d.ingreso, 0);

    mostrarTabla({
        titulo: "Servicios vendidos",
        columnas: ["Servicio", "Órdenes", "Cantidad", "Ingreso"],
        filas: datos.map(d => [d.servicio, d.ordenes, d.cantidad, moneda(d.ingreso)]),
        resumen: tarjetas([["Servicios distintos", datos.length], ["Ingreso total", moneda(total)]])
    });
}

async function consultarAvanzado() {
    const q = parametros([
        ["desde", "aDesde"], ["hasta", "aHasta"], ["estado", "aEstado"],
        ["mecanicoId", "aMecanico"], ["clienteId", "aCliente"],
        ["montoMin", "aMin"], ["montoMax", "aMax"]
    ]);
    const r = await api("/reportes/facturacion?" + q);
    const s = r.resumen;

    mostrarTabla({
        titulo: "Facturacion detallada",
        columnas: ["Factura", "Fecha", "Orden", "Cliente", "Placa", "Mecánico", "Estado orden", "Monto"],
        filas: r.detalle.map(d => [
            d.id, d.fecha, "#" + d.ordenId, d.cliente, d.placa, d.mecanico, d.estadoOrden, moneda(d.monto)
        ]),
        resumen: tarjetas([
            ["Facturas", s.cantidad],
            ["Total", moneda(s.total)],
            ["Promedio", moneda(s.promedio)],
            ["Mínimo", moneda(s.minimo)],
            ["Máximo", moneda(s.maximo)]
        ])
    });
}

// ---------- Presentación ----------

function moneda(valor) {
    return Number(valor).toFixed(2);
}

// Tarjetas de resumen encima de la tabla
function tarjetas(pares) {
    return `<div class="row g-2 mb-3">` + pares.map(([etiqueta, valor]) => `
        <div class="col-6 col-md">
            <div class="card stat-card shadow-sm">
                <div class="card-body py-2">
                    <small class="text-muted">${esc(etiqueta)}</small>
                    <div class="fw-bold">${esc(String(valor))}</div>
                </div>
            </div>
        </div>`).join("") + `</div>`;
}

function mostrarTabla({ titulo, columnas, filas, resumen = "" }) {
    ultimo = { titulo, columnas, filas };

    document.getElementById("resultado").innerHTML = `
        <h5 class="mb-3">${esc(titulo)}</h5>
        ${resumen}
        <div class="table-responsive">
            <table class="table table-sm table-striped align-middle">
                <thead class="table-light">
                    <tr>${columnas.map(c => `<th>${esc(c)}</th>`).join("")}</tr>
                </thead>
                <tbody>
                    ${filas.length
                        ? filas.map(f => `<tr>${f.map(v => `<td>${esc(String(v))}</td>`).join("")}</tr>`).join("")
                        : `<tr><td colspan="${columnas.length}" class="text-center text-muted">Sin resultados con esos filtros.</td></tr>`}
                </tbody>
            </table>
        </div>`;

    habilitarExportacion(true);
    document.getElementById("encabezadoImpresion").textContent =
        "Taller Mecánico · " + titulo + " · " + new Date().toLocaleDateString("es");
}

function limpiarResultado() {
    ultimo = null;
    habilitarExportacion(false);
    document.getElementById("resultado").innerHTML =
        '<p class="text-muted mb-0">Elige un reporte y presiona Consultar.</p>';
}

// ---------- Exportación ----------

function habilitarExportacion(activo) {
    document.querySelectorAll(".btn-exportar").forEach(b => b.disabled = !activo);
}

// Convierte cada fila en un objeto { columna: valor }, para JSON
function filasComoObjetos() {
    return ultimo.filas.map(f =>
        Object.fromEntries(ultimo.columnas.map((c, i) => [c, f[i]])));
}

function descargar(blob, nombre) {
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
}

// CSV con separador ";" (Excel en español) y BOM para que se vean los acentos
function exportarCSV() {
    const celda = v => {
        const t = String(v ?? "");
        return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const lineas = [ultimo.columnas, ...ultimo.filas].map(f => f.map(celda).join(";"));
    descargar(
        new Blob(["\uFEFF" + lineas.join("\r\n")], { type: "text/csv;charset=utf-8" }),
        nombreArchivo(ultimo.titulo) + ".csv"
    );
}

// Excel real (.xlsx) con SheetJS
function exportarExcel() {
    if (typeof XLSX === "undefined") {
        mostrarAlerta("No se pudo cargar la librería de Excel. Revisa la conexión a internet.", "danger");
        return;
    }
    const hoja = XLSX.utils.aoa_to_sheet([ultimo.columnas, ...ultimo.filas]);
    hoja["!cols"] = ultimo.columnas.map((c, i) => ({
        wch: Math.max(c.length, ...ultimo.filas.map(f => String(f[i] ?? "").length)) + 2
    }));
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Reporte");
    XLSX.writeFile(libro, nombreArchivo(ultimo.titulo) + ".xlsx");
}

// JSON con metadatos y los datos como objetos
function exportarJSON() {
    const documento = {
        reporte: ultimo.titulo,
        generado: new Date().toISOString(),
        total: ultimo.filas.length,
        datos: filasComoObjetos()
    };
    descargar(
        new Blob([JSON.stringify(documento, null, 2)], { type: "application/json;charset=utf-8" }),
        nombreArchivo(ultimo.titulo) + ".json"
    );
}

const EXPORTADORES = { csv: exportarCSV, excel: exportarExcel, json: exportarJSON };

function nombreArchivo(titulo) {
    const base = titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");
    return base + "_" + new Date().toISOString().slice(0, 10);
}

// ---------- Eventos ----------

document.getElementById("tipoReporte").addEventListener("change", cambiarTipo);
document.getElementById("btnConsultar").addEventListener("click", consultar);
document.querySelectorAll(".btn-exportar").forEach(b =>
    b.addEventListener("click", () => { if (ultimo) EXPORTADORES[b.dataset.formato](); }));
document.getElementById("btnImprimir").addEventListener("click", () => window.print());