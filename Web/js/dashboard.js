// Dashboard general de Eventia: carga los datos de la API y los distribuye
// en secciones acordeón con actividad de enero a noviembre de 2026.

const MESES_2026 = [
  { numero: 1, corto: "Ene", largo: "Enero" },
  { numero: 2, corto: "Feb", largo: "Febrero" },
  { numero: 3, corto: "Mar", largo: "Marzo" },
  { numero: 4, corto: "Abr", largo: "Abril" },
  { numero: 5, corto: "May", largo: "Mayo" },
  { numero: 6, corto: "Jun", largo: "Junio" },
  { numero: 7, corto: "Jul", largo: "Julio" },
  { numero: 8, corto: "Ago", largo: "Agosto" },
  { numero: 9, corto: "Sep", largo: "Septiembre" },
  { numero: 10, corto: "Oct", largo: "Octubre" },
  { numero: 11, corto: "Nov", largo: "Noviembre" }
];

const nf = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });
const fmt = v => nf.format(Number(v) || 0);
const pct = (parte, total) => total > 0 ? (parte * 100 / total) : 0;
const pctTxt = (parte, total) => `${nf.format(pct(parte, total))} %`;
const num = v => Number(v) || 0;
const mesDe = fecha => fechaISO(fecha).slice(0, 7);

let datosDashboard = null;

const sesion = montarLayout("dashboard", "Buscar en el panel...");
document.getElementById("fechaHoy").innerHTML =
  '<i class="bi bi-calendar3 me-2"></i>' +
  new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
document.getElementById("btnActualizar").addEventListener("click", () => cargarDashboard(true));
if (sesion) cargarDashboard();

async function cargarDashboard(forzar = false) {
  if (forzar) datosDashboard = null;
  document.getElementById("btnActualizar").disabled = true;
  try {
    const rutas = ["/eventos", "/charlas", "/ponentes", "/asistentes", "/inscripciones", "/certificados"];
    const res = await Promise.allSettled(rutas.map(cargarLista));
    const lista = r => (r.status === "fulfilled" && Array.isArray(r.value)) ? r.value : [];
    const datos = {
      eventos: lista(res[0]),
      charlas: lista(res[1]),
      ponentes: lista(res[2]),
      asistentes: lista(res[3]),
      inscripciones: lista(res[4]),
      certificados: lista(res[5])
    };
    const fallos = rutas.filter((_, i) => res[i].status === "rejected");
    if (fallos.length) {
      mostrarAlerta(`No se pudieron cargar: ${fallos.join(", ")}. ${res.find(r => r.status === "rejected").reason.message}`, "warning");
    } else {
      document.getElementById("alerta").innerHTML = "";
    }

    datosDashboard = datos;
    pintarKpis(datos);
    pintarResumen(datos);
    pintarMeses(datos);
    llenarFiltroOcupacion(datos);
    pintarOcupacion(datos);
    pintarEventos(datos);
    pintarPonentes(datos);
    pintarUltimas(datos);
    pintarCertificados(datos);
    actualizarMetas(datos);
    aplicarBusqueda();
  } finally {
    document.getElementById("btnActualizar").disabled = false;
  }
}

/* ------------------------------ Índices auxiliares ------------------------------ */

function charlaPorId(datos, id) {
  return datos.charlas.find(c => num(c.id) === num(id)) || {};
}
function eventoTalDeCharla(datos, charla) {
  return datos.eventos.find(e => num(e.id) === num(charla.eventoId)) || {};
}
function eventoDeInscripcion(datos, inscripcion) {
  const charla = charlaPorId(datos, inscripcion.charlaId);
  return eventoTalDeCharla(datos, charla);
}
function inscripcionesDeEvento(datos, evento) {
  const ids = new Set(datos.charlas.filter(c => num(c.eventoId) === num(evento.id)).map(c => num(c.id)));
  return datos.inscripciones.filter(i => ids.has(num(i.charlaId)));
}

/* ------------------------------ KPIs ------------------------------ */

function pintarKpis(datos) {
  const asistieron = datos.inscripciones.filter(i => esVerdadero(i.asistio));
  const usadas = new Set(datos.certificados.map(c => num(c.inscripcionId)));
  const activos = datos.eventos.filter(e => estadoEvento(e).orden !== 2);
  const instituciones = new Set(datos.ponentes.map(p => String(p.institucion || "").trim()).filter(Boolean));
  const cupoTotal = datos.charlas.reduce((s, c) => s + num(c.cupo), 0);

  document.getElementById("kInscripciones").textContent = fmt(datos.inscripciones.length);
  document.getElementById("kEventos").textContent = fmt(datos.eventos.length);
  document.getElementById("kCharlas").textContent = fmt(datos.charlas.length);
  document.getElementById("kPonentes").textContent = fmt(datos.ponentes.length);
  document.getElementById("kAsistentes").textContent = fmt(datos.asistentes.length);
  document.getElementById("kCertificados").textContent = fmt(datos.certificados.length);

  document.getElementById("kdInscripciones").innerHTML =
    datos.inscripciones.length
      ? `<i class="bi bi-arrow-up kpi-up"></i> ${pctTxt(asistieron.length, datos.inscripciones.length)} de asistencia`
      : "Sin inscripciones";
  document.getElementById("kdEventos").textContent = `${activos.length} activos o próximos`;
  document.getElementById("kdCharlas").textContent = `${fmt(cupoTotal)} cupos ofertados`;
  document.getElementById("kdPonentes").textContent = `${instituciones.size} instituciones`;
  document.getElementById("kdAsistentes").textContent = `${new Set(datos.inscripciones.map(i => num(i.asistenteId))).size} participaron`;
  document.getElementById("kdCertificados").textContent =
    `${asistieron.filter(i => !usadas.has(num(i.id))).length} por emitir`;
}

/* ------------------------------ Resumen del periodo ------------------------------ */

function pintarResumen(datos) {
  const asistieron = datos.inscripciones.filter(i => esVerdadero(i.asistio));
  const cupoTotal = datos.charlas.reduce((s, c) => s + num(c.cupo), 0);
  const finalizados = datos.eventos.filter(e => estadoEvento(e).orden === 2).length;
  const ponentesActivos = new Set(datos.charlas.map(c => num(c.ponenteId))).size;
  const eventosConDatos = datos.eventos.filter(e => inscripcionesDeEvento(datos, e).length > 0).length;

  const items = [
    { etiqueta: "Inscripciones totales", valor: fmt(datos.inscripciones.length), icono: "bi-ticket-perforated" },
    { etiqueta: "Asistencia global", valor: pctTxt(asistieron.length, datos.inscripciones.length), icono: "bi-person-check" },
    { etiqueta: "Eventos realizados", valor: `${fmt(finalizados)} de ${fmt(datos.eventos.length)}`, icono: "bi-calendar-check" },
    { etiqueta: "Ocupación media", valor: pctTxt(datos.inscripciones.length, cupoTotal), icono: "bi-people" },
    { etiqueta: "Certificados emitidos", valor: fmt(datos.certificados.length), icono: "bi-patch-check" },
    { etiqueta: "Ponentes activos", valor: `${fmt(ponentesActivos)} de ${fmt(datos.ponentes.length)}`, icono: "bi-person-video3" },
    { etiqueta: "Eventos con participación", valor: fmt(eventosConDatos), icono: "bi-diagram-3" },
    { etiqueta: "Asistentes registrados", valor: fmt(datos.asistentes.length), icono: "bi-people-fill" }
  ];

  document.getElementById("resumenPeriodo").innerHTML = items.map(i => `
    <div class="resumen-card">
      <p class="resumen-etiqueta"><i class="bi ${i.icono}"></i> ${esc(i.etiqueta)}</p>
      <p class="resumen-valor">${esc(i.valor)}</p>
    </div>`).join("");

  // Evento con más asistentes.
  const rankingEventos = datos.eventos.map(e => {
    const ins = inscripcionesDeEvento(datos, e);
    return { evento: e, inscritos: ins.length, asistentes: ins.filter(i => esVerdadero(i.asistio)).length };
  }).filter(r => r.inscritos > 0).sort((a, b) => b.asistentes - a.asistentes || b.inscritos - a.inscritos);

  const topEvento = document.getElementById("eventoTop");
  if (rankingEventos.length) {
    const t = rankingEventos[0];
    topEvento.innerHTML = `
      <p class="top-nombre">${esc(t.evento.nombre)}</p>
      <div class="top-datos">
        <span><b>${fmt(t.asistentes)}</b> asistentes</span>
        <span><b>${fmt(t.inscritos)}</b> inscritos</span>
        <span><b>${pctTxt(t.asistentes, t.inscritos)}</b> asistencia</span>
      </div>
      <div class="occ-bar"><i style="--w:${Math.min(pct(t.asistentes, t.inscritos), 100)}%"></i></div>`;
  } else {
    topEvento.innerHTML = '<p class="text-muted mb-0">Sin datos de participación.</p>';
  }

  // Charla con mayor ocupación.
  const rankingCharlas = datos.charlas.map(c => {
    const n = datos.inscripciones.filter(i => num(i.charlaId) === num(c.id)).length;
    return { charla: c, n, r: pct(n, Math.max(num(c.cupo), 1)) };
  }).sort((a, b) => b.r - a.r || b.n - a.n);
  const topCharla = document.getElementById("charlaTop");
  if (rankingCharlas.length) {
    const t = rankingCharlas[0];
    const evento = eventoTalDeCharla(datos, t.charla);
    topCharla.innerHTML = `
      <p class="top-nombre">${esc(t.charla.titulo)}</p>
      <div class="top-datos">
        <span>${esc(evento.nombre || "—")}</span>
        <span><b>${fmt(t.n)}</b> / ${fmt(t.charla.cupo)} cupos</span>
        <span><b>${nf.format(t.r)} %</b> ocupación</span>
      </div>
      <div class="occ-bar"><i style="--w:${Math.min(t.r, 100)}%"></i></div>`;
  } else {
    topCharla.innerHTML = '<p class="text-muted mb-0">Sin charlas registradas.</p>';
  }
}

/* ------------------------------ Actividad mes a mes ------------------------------ */

function pintarMeses(datos) {
  const filas = MESES_2026.map(m => {
    const clave = `2026-${String(m.numero).padStart(2, "0")}`;
    const eventos = datos.eventos.filter(e => mesDe(e.fechaInicio) === clave);
    const idsEventos = new Set(eventos.map(e => num(e.id)));
    const charlas = datos.charlas.filter(c => idsEventos.has(num(c.eventoId)));
    const inscripciones = datos.inscripciones.filter(i => mesDe(i.fecha) === clave);
    const asistencias = inscripciones.filter(i => esVerdadero(i.asistio));
    return {
      ...m,
      eventos: eventos.length,
      charlas: charlas.length,
      inscripciones: inscripciones.length,
      asistencias: asistencias.length
    };
  });

  const maximo = Math.max(1, ...filas.map(f => f.inscripciones));
  document.getElementById("mesChart").innerHTML = filas.map(f => {
    const hIns = Math.max(f.inscripciones ? 4 : 0, (f.inscripciones / maximo) * 100);
    const hAsi = Math.max(f.asistencias ? 4 : 0, (f.asistencias / maximo) * 100);
    return `<div class="mes-col" title="${esc(f.largo)}: ${f.inscripciones} inscripciones, ${f.asistencias} asistencias">
      <span class="mes-valor">${f.inscripciones || ""}</span>
      <div class="mes-bars">
        <i class="bar bar--ins" style="height:${hIns}%"></i>
        <i class="bar bar--asi" style="height:${hAsi}%"></i>
      </div>
      <span class="mes-label">${esc(f.corto)}</span>
    </div>`;
  }).join("");

  document.getElementById("tablaMeses").innerHTML = filas.map(f => `
    <tr>
      <td class="fw-medium">${esc(f.largo)}</td>
      <td class="numero">${fmt(f.eventos)}</td>
      <td class="numero">${fmt(f.charlas)}</td>
      <td class="numero">${fmt(f.inscripciones)}</td>
      <td class="numero">${fmt(f.asistencias)}</td>
      <td class="numero">${pctTxt(f.asistencias, f.inscripciones)}</td>
    </tr>`).join("") +
    `<tr class="fila-total"><td class="fw-semibold">Total 2026</td>
      <td class="numero">${fmt(filas.reduce((s, f) => s + f.eventos, 0))}</td>
      <td class="numero">${fmt(filas.reduce((s, f) => s + f.charlas, 0))}</td>
      <td class="numero">${fmt(filas.reduce((s, f) => s + f.inscripciones, 0))}</td>
      <td class="numero">${fmt(filas.reduce((s, f) => s + f.asistencias, 0))}</td>
      <td class="numero">${pctTxt(
        filas.reduce((s, f) => s + f.asistencias, 0),
        filas.reduce((s, f) => s + f.inscripciones, 0)
      )}</td></tr>`;

  const activos = filas.filter(f => f.inscripciones > 0).length;
  document.getElementById("metaMeses").textContent = `${activos} meses con actividad`;
}

/* ------------------------------ Ocupación de charlas ------------------------------ */

function llenarFiltroOcupacion(datos) {
  const select = document.getElementById("filtroOcupacion");
  const previo = select.value;
  const eventos = [...datos.eventos].sort((a, b) => fechaISO(a.fechaInicio).localeCompare(fechaISO(b.fechaInicio)));
  select.innerHTML = '<option value="">Todos los eventos</option>' +
    eventos.map(e => `<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join("");
  select.value = previo;
  select.onchange = () => datosDashboard && pintarOcupacion(datosDashboard, select.value);
}

function pintarOcupacion(datos, filtroEvento = "") {
  const conteo = id => datos.inscripciones.filter(i => num(i.charlaId) === num(id)).length;
  let charlas = datos.charlas;
  if (filtroEvento) {
    charlas = charlas.filter(c => num(c.eventoId) === num(filtroEvento));
  }
  const filas = charlas.map(c => {
    const n = conteo(c.id);
    return { c, n, r: pct(n, Math.max(num(c.cupo), 1)) };
  }).sort((a, b) => b.r - a.r || b.n - a.n);

  const contenedor = document.getElementById("ocupacion");
  contenedor.innerHTML = filas.length ? filas.map(({ c, n, r }) => {
    const evento = eventoTalDeCharla(datos, c);
    return `
      <div class="occ-row ${r >= 80 ? "is-high" : ""}">
        <div>
          <span class="occ-title">${esc(c.titulo)}</span>
          ${r >= 100 ? '<span class="tag tag--dark ms-2">Lleno</span>'
            : r >= 80 ? '<span class="tag tag--accent ms-2">Casi lleno</span>' : ""}
        </div>
        <span class="occ-count">${fmt(n)} / ${fmt(c.cupo)}</span>
        <div class="occ-meta" style="grid-column:1/-1">
          <span>${esc(evento.nombre || "—")}</span>
          <span>Sala ${esc(c.sala)}</span>
          <span>${esc(String(c.horaInicio || "").slice(0, 5))}</span>
          <span>${nf.format(r)} %</span>
        </div>
        <div class="occ-bar"><i style="--w:${Math.min(r, 100)}%"></i></div>
      </div>`;
  }).join("") : '<p class="text-muted mb-0">No hay charlas para el filtro seleccionado.</p>';

  document.getElementById("metaOcupacion").textContent =
    `${fmt(filas.length)} charlas · ${fmt(filas.reduce((s, f) => s + f.n, 0))} inscritos`;
}

/* ------------------------------ Eventos ------------------------------ */

function pintarEventos(datos) {
  const filas = [...datos.eventos].sort((a, b) => fechaISO(a.fechaInicio).localeCompare(fechaISO(b.fechaInicio)));
  document.getElementById("tablaEventos").innerHTML = filas.map(e => {
    const charlas = datos.charlas.filter(c => num(c.eventoId) === num(e.id));
    const ins = inscripcionesDeEvento(datos, e);
    const asistieron = ins.filter(i => esVerdadero(i.asistio)).length;
    const st = estadoEvento(e);
    return `<tr>
      <td class="fw-medium">${esc(e.nombre)}</td>
      <td class="text-nowrap">${esc(fechaLegible(e.fechaInicio))} – ${esc(fechaLegible(e.fechaFin))}</td>
      <td><span class="tag ${st.clase}">${esc(st.texto)}</span></td>
      <td class="numero">${fmt(charlas.length)}</td>
      <td class="numero">${fmt(ins.length)}</td>
      <td class="numero">${fmt(asistieron)}</td>
      <td class="numero">${pctTxt(asistieron, ins.length)}</td>
    </tr>`;
  }).join("") || filaVacia(7, "Aún no hay eventos registrados.");
  document.getElementById("metaEventos").textContent = `${fmt(datos.eventos.length)} eventos · ${fmt(datos.charlas.length)} charlas`;
}

/* ------------------------------ Ponentes ------------------------------ */

function pintarPonentes(datos) {
  const filas = datos.ponentes.map(p => {
    const charlas = datos.charlas.filter(c => num(c.ponenteId) === num(p.id));
    const ids = new Set(charlas.map(c => num(c.id)));
    const inscritos = datos.inscripciones.filter(i => ids.has(num(i.charlaId))).length;
    const cupo = charlas.reduce((s, c) => s + num(c.cupo), 0);
    const eventos = new Set(charlas.map(c => num(c.eventoId))).size;
    return { p, charlas: charlas.length, eventos, inscritos, ocupacion: pct(inscritos, cupo) };
  }).sort((a, b) => b.inscritos - a.inscritos || b.charlas - a.charlas);

  document.getElementById("tablaPonentes").innerHTML = filas.map(f => `
    <tr>
      <td class="fw-medium">${esc(f.p.nombre)}</td>
      <td>${esc(f.p.institucion || "—")}</td>
      <td class="numero">${fmt(f.charlas)}</td>
      <td class="numero">${fmt(f.eventos)}</td>
      <td class="numero">${fmt(f.inscritos)}</td>
      <td class="numero">${nf.format(f.ocupacion)} %</td>
    </tr>`).join("") || filaVacia(6, "Aún no hay ponentes registrados.");
  document.getElementById("metaPonentes").textContent =
    `${fmt(filas.filter(f => f.charlas > 0).length)} con charlas asignadas`;
}

/* ------------------------------ Últimas inscripciones ------------------------------ */

function pintarUltimas(datos) {
  const ult = [...datos.inscripciones]
    .sort((a, b) => fechaISO(b.fecha).localeCompare(fechaISO(a.fecha)) || num(b.id) - num(a.id))
    .slice(0, 10);

  document.getElementById("ultimas").innerHTML = ult.length ? ult.map(i => {
    const evento = eventoDeInscripcion(datos, i);
    return `<tr>
      <td class="fw-medium">${esc(i.asistenteNombre || "—")}</td>
      <td>${esc(evento.nombre || "—")}</td>
      <td>${esc(i.charlaTitulo || "—")}</td>
      <td class="text-nowrap">${esc(fechaLegible(i.fecha))}</td>
      <td><span class="tag ${esVerdadero(i.asistio) ? "tag--accent" : "tag--muted"}">${esVerdadero(i.asistio) ? "Asistió" : "Pendiente"}</span></td>
    </tr>`;
  }).join("") : filaVacia(5, "Aún no hay inscripciones.");
  document.getElementById("metaUltimas").textContent = `${fmt(datos.inscripciones.length)} en total`;
}

/* ------------------------------ Certificados ------------------------------ */

function pintarCertificados(datos) {
  const recientes = [...datos.certificados]
    .sort((a, b) => fechaISO(b.fechaEmision).localeCompare(fechaISO(a.fechaEmision)) || num(b.id) - num(a.id))
    .slice(0, 12);

  const asistentes = new Set();
  const eventos = new Set();
  datos.certificados.forEach(c => {
    const ins = datos.inscripciones.find(i => num(i.id) === num(c.inscripcionId)) || {};
    const charla = charlaPorId(datos, ins.charlaId);
    const evento = eventoTalDeCharla(datos, charla);
    if (ins.asistenteId) asistentes.add(num(ins.asistenteId));
    if (evento.id) eventos.add(num(evento.id));
  });

  document.getElementById("resumenCertificados").innerHTML = [
    { etiqueta: "Certificados emitidos", valor: fmt(datos.certificados.length) },
    { etiqueta: "Asistentes certificados", valor: fmt(asistentes.size) },
    { etiqueta: "Eventos con certificados", valor: fmt(eventos.size) },
    { etiqueta: "Última emisión", valor: datos.certificados.length ? fechaISO(recientes[0]?.fechaEmision) : "—" }
  ].map(i => `<div class="resumen-card"><p class="resumen-etiqueta">${esc(i.etiqueta)}</p>
      <p class="resumen-valor">${esc(i.valor)}</p></div>`).join("");

  document.getElementById("tablaCertificados").innerHTML = recientes.length ? recientes.map(c => {
    const ins = datos.inscripciones.find(i => num(i.id) === num(c.inscripcionId)) || {};
    const charla = charlaPorId(datos, ins.charlaId);
    const evento = eventoTalDeCharla(datos, charla);
    return `<tr>
      <td class="fw-medium">${esc(c.codigo || "—")}</td>
      <td>${esc(c.asistenteNombre || ins.asistenteNombre || "—")}</td>
      <td>${esc(evento.nombre || "—")}</td>
      <td>${esc(c.charlaTitulo || charla.titulo || "—")}</td>
      <td class="text-nowrap">${esc(fechaLegible(c.fechaEmision))}</td>
    </tr>`;
  }).join("") : filaVacia(5, "Aún no hay certificados emitidos.");
  document.getElementById("metaCertificados").textContent = `${fmt(datos.certificados.length)} emitidos`;
}

/* ------------------------------ Metas de los acordeones ------------------------------ */

function actualizarMetas(datos) {
  const activos = datos.eventos.filter(e => estadoEvento(e).orden !== 2).length;
  document.getElementById("metaResumen").textContent =
    `${fmt(datos.inscripciones.length)} inscripciones · ${pctTxt(
      datos.inscripciones.filter(i => esVerdadero(i.asistio)).length,
      datos.inscripciones.length
    )} de asistencia`;
  document.getElementById("periodoChip").innerHTML =
    `<i class="bi bi-calendar-range"></i> ${fmt(datos.eventos.length)} eventos · ${fmt(activos)} activos`;
}
