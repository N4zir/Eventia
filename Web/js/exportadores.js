// Exportación del reporte activo a XLSX, CSV, JSON y PDF.
// Todos los formatos salen del mismo objeto que pinta la tabla.

function reporteParaExportar() {
    const reporte = window.ReportesActuales && window.ReportesActuales.obtener();
    if (!reporte) {
        alert("Genera un reporte antes de exportarlo.");
        return null;
    }
    return reporte;
}

function nombreArchivo(reporte, extension) {
    const ahora = new Date();
    const dos = n => String(n).padStart(2, "0");
    const fecha = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
    const hora = `${dos(ahora.getHours())}${dos(ahora.getMinutes())}`;
    return `Eventia_${reporte.reporte || "reporte"}_${fecha}_${hora}.${extension}`;
}

function descargarBlob(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    enlace.rel = "noopener";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function textoFiltros(filtros) {
    return Object.entries(filtros || {}).map(([clave, valor]) =>
        [clave, valor === true ? "sí" : valor === false ? "no" : String(valor ?? "")]
    );
}

function exportarJson() {
    const reporte = reporteParaExportar();
    if (!reporte) return;
    const contenido = JSON.stringify(reporte, null, 2);
    descargarBlob(new Blob([contenido], { type: "application/json;charset=utf-8" }),
        nombreArchivo(reporte, "json"));
}

function exportarCsv() {
    const reporte = reporteParaExportar();
    if (!reporte) return;
    const celda = v => {
        const s = v == null ? "" : String(v);
        return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lineas = [reporte.columnas.map(c => celda(c.titulo)).join(";")];
    reporte.filas.forEach(fila => {
        lineas.push(reporte.columnas.map(c => celda(fila[c.clave])).join(";"));
    });
    const csv = "\uFEFF" + lineas.join("\r\n");
    descargarBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }),
        nombreArchivo(reporte, "csv"));
}

function exportarXlsx() {
    const reporte = reporteParaExportar();
    if (!reporte) return;
    if (!window.XLSX) {
        alert("No se pudo cargar SheetJS. Revisa la conexión a la CDN para exportar XLSX.");
        return;
    }

    const informacion = [
        ["Reporte", reporte.titulo],
        ["Finalidad", reporte.finalidad],
        ["Generado", reporte.generadoEn],
        ["Fuente", reporte.fuente === "api" ? "API /reportes" : "Endpoints existentes (demo)"],
        [],
        ["Filtro", "Valor"],
        ...textoFiltros(reporte.filtrosAplicados)
    ];
    const tabla = [
        reporte.columnas.map(c => c.titulo),
        ...reporte.filas.map(fila => reporte.columnas.map(c => fila[c.clave]))
    ];
    const resumen = [
        ["Indicador", "Valor"],
        ...reporte.resumen.map(item => [item.etiqueta, item.valor])
    ];

    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(informacion), "Información");
    XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(tabla), "Reporte");
    XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(resumen), "Resumen");

    const datos = XLSX.write(libro, { bookType: "xlsx", type: "array" });
    descargarBlob(new Blob([datos], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }), nombreArchivo(reporte, "xlsx"));
}

function exportarPdf() {
    const reporte = reporteParaExportar();
    if (!reporte) return;
    const jsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!jsPDF) {
        alert("No se pudo cargar jsPDF. Revisa la conexión a la CDN para exportar PDF.");
        return;
    }

    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const margen = 40;
    let y = 45;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(reporte.titulo, margen, y);
    y += 20;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(91, 100, 106);
    doc.text(doc.splitTextToSize(reporte.finalidad, doc.internal.pageSize.getWidth() - margen * 2), margen, y);
    y += 26;

    const filtros = textoFiltros(reporte.filtrosAplicados)
        .map(([clave, valor]) => `${clave}: ${valor || "—"}`).join("  ·  ");
    doc.text(`Generado: ${reporte.generadoEn}`, margen, y);
    y += 13;
    doc.text(`Filtros: ${filtros || "ninguno"}`, margen, y);
    y += 20;

    if (typeof doc.autoTable !== "function") {
        alert("Falta el complemento autoTable de jsPDF. No se pudo dibujar la tabla del PDF.");
        return;
    }

    doc.autoTable({
        head: [reporte.columnas.map(c => c.titulo)],
        body: reporte.filas.map(fila => reporte.columnas.map(c => {
            const valor = fila[c.clave];
            return valor == null ? "" : String(valor);
        })),
        startY: y,
        styles: { fontSize: 8, cellPadding: 4, overflow: "linebreak" },
        headStyles: { fillColor: [14, 16, 18], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [246, 247, 248] },
        margin: { left: margen, right: margen }
    });

    y = (doc.lastAutoTable && doc.lastAutoTable.finalY) || y + 30;
    doc.setTextColor(14, 16, 18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Resumen", margen, y + 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    reporte.resumen.slice(0, 8).forEach((item, i) => {
        const valor = typeof item.valor === "number" ? Number(item.valor.toFixed(1)) : item.valor;
        doc.text(`${item.etiqueta}: ${valor}`, margen, y + 38 + i * 13);
    });

    doc.save(nombreArchivo(reporte, "pdf"));
}
