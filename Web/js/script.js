/* Eventia — Inicio (sin backend). Datos en localStorage; lógica 100 % en el navegador. */
const CLAVE = "eventia_inicio_v1";
const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- Datos de ejemplo (fechas relativas a hoy) ---------- */
function iso(offset) { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); }
function datosEjemplo() {
  return {
    eventos: [
      { id: 1, nombre: "Congreso de Innovación 2026", inicio: iso(-1), fin: iso(1), sede: "Centro de Convenciones" },
      { id: 2, nombre: "Feria de Emprendimiento", inicio: iso(12), fin: iso(13), sede: "Auditorio Central" },
      { id: 3, nombre: "Jornada de Ciberseguridad", inicio: iso(30), fin: iso(30), sede: "Sala Magna" },
      { id: 4, nombre: "Foro de Educación Digital", inicio: iso(-20), fin: iso(-19), sede: "Campus Norte" }
    ],
    charlas: [
      { id: 1, eventoId: 1, titulo: "IA aplicada a eventos", sala: "A", hora: "09:00", cupo: 5 },
      { id: 2, eventoId: 1, titulo: "Experiencia del asistente", sala: "B", hora: "11:30", cupo: 4 },
      { id: 3, eventoId: 2, titulo: "Del prototipo al mercado", sala: "A", hora: "10:00", cupo: 6 },
      { id: 4, eventoId: 3, titulo: "Defensa ante phishing", sala: "Magna", hora: "15:00", cupo: 8 }
    ],
    inscripciones: [
      { id: 1, charlaId: 1, nombre: "Lucía Rojas", correo: "lucia@mail.com", fecha: iso(-3) },
      { id: 2, charlaId: 1, nombre: "Marco Salas", correo: "marco@mail.com", fecha: iso(-3) },
      { id: 3, charlaId: 1, nombre: "Elena Vargas", correo: "elena@mail.com", fecha: iso(-2) },
      { id: 4, charlaId: 1, nombre: "Diego Paz", correo: "diego@mail.com", fecha: iso(-2) },
      { id: 5, charlaId: 2, nombre: "Lucía Rojas", correo: "lucia@mail.com", fecha: iso(-2) },
      { id: 6, charlaId: 3, nombre: "Marco Salas", correo: "marco@mail.com", fecha: iso(-1) }
    ]
  };
}

/* ---------- Almacenamiento ---------- */
function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && Array.isArray(d.eventos) && Array.isArray(d.charlas) && Array.isArray(d.inscripciones)) return d;
  } catch { /* datos dañados: se restauran los de ejemplo */ }
  return guardar(datosEjemplo());
}
function guardar(d) {
  try { localStorage.setItem(CLAVE, JSON.stringify(d)); }
  catch { aviso("No se pudo guardar: el navegador bloqueó el almacenamiento local.", false); }
  return d;
}
let datos = cargar();

/* ---------- Reglas de negocio y cálculo ---------- */
const estadoEvento = e => {
  const h = iso(0);
  if (h < e.inicio) return { t: "Próximo", c: "t-next", o: 1 };
  if (h > e.fin) return { t: "Finalizado", c: "t-end", o: 2 };
  return { t: "En curso", c: "t-on", o: 0 };
};
const inscritos = id => datos.inscripciones.filter(i => i.charlaId === id).length;
const eventoDe = c => datos.eventos.find(e => e.id === c.eventoId);
const charlaAbierta = c => { const e = eventoDe(c); return e && estadoEvento(e).o !== 2; };

function validar(nombre, correo, charlaId) {
  const err = {};
  if (nombre.trim().length < 3) err.nombre = "Escribe al menos 3 caracteres.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())) err.correo = "Escribe un correo válido, por ejemplo ana@correo.com.";
  const c = datos.charlas.find(x => x.id === charlaId);
  if (!c) err.charla = "Elige una charla.";
  else if (inscritos(c.id) >= c.cupo) err.charla = "Esa charla ya no tiene cupo. Elige otra.";
  else if (datos.inscripciones.some(i => i.charlaId === c.id && norm(i.correo) === norm(correo))) err.charla = "Este correo ya está inscrito en esa charla.";
  return err;
}

/* ---------- Interfaz ---------- */
function aviso(msg, ok = true) {
  $("alerta").innerHTML = `<div class="alert ${ok ? "ok" : "bad"}" role="status">${esc(msg)}</div>`;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => $("alerta").innerHTML = "", 5000);
}
function sesion() {
  try { return JSON.parse(sessionStorage.getItem("usuarioActual") || localStorage.getItem("usuarioActual")); } catch { return null; }
}
function pintarUsuario() {
  const s = sesion(), nombre = (s && (s.asistenteNombre || s.clienteNombre || s.nombreUsuario)) || "Equipo Eventia";
  const p = nombre.trim().split(/\s+/);
  $("uNombre").textContent = nombre;
  $("uRol").textContent = s && s.nombreUsuario ? "@" + s.nombreUsuario : "Sesión local";
  $("avatar").textContent = (p.length > 1 ? p[0][0] + p[1][0] : nombre.slice(0, 2)).toUpperCase();
  const h = new Date().getHours();
  $("saludo").textContent = `${h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches"}, ${p[0]}`;
  $("fecha").textContent = new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function pintar() {
  const q = norm($("buscador").value).trim();
  const evs = [...datos.eventos].sort((a, b) => estadoEvento(a).o - estadoEvento(b).o || a.inicio.localeCompare(b.inicio));
  const activos = evs.filter(e => estadoEvento(e).o !== 2);
  const abiertas = datos.charlas.filter(charlaAbierta);
  const cupos = abiertas.reduce((s, c) => s + Math.max(c.cupo - inscritos(c.id), 0), 0);
  const llenas = abiertas.filter(c => inscritos(c.id) >= c.cupo).length;

  $("kEventos").textContent = activos.length;
  $("kdEventos").textContent = `${evs.filter(e => estadoEvento(e).o === 0).length} en curso`;
  $("kCharlas").textContent = datos.charlas.length;
  $("kdCharlas").textContent = `${abiertas.length} abiertas`;
  $("kInsc").textContent = datos.inscripciones.length;
  $("kdInsc").textContent = `${new Set(datos.inscripciones.map(i => norm(i.correo))).size} personas`;
  $("kCupos").textContent = cupos;
  $("kdCupos").textContent = `${llenas} charla${llenas === 1 ? "" : "s"} llena${llenas === 1 ? "" : "s"}`;
  $("resumen").textContent = activos.length
    ? `Hoy hay ${evs.filter(e => estadoEvento(e).o === 0).length} evento(s) en curso y ${cupos} cupos libres en charlas abiertas.`
    : "No hay eventos activos. Revisa Eventos para programar el siguiente.";

  const fe = evs.filter(e => !q || norm(e.nombre + e.sede).includes(q)).slice(0, 5);
  $("listaEventos").innerHTML = fe.length ? fe.map(e => {
    const s = estadoEvento(e), n = datos.charlas.filter(c => c.eventoId === e.id).length;
    return `<li><div><strong>${esc(e.nombre)}</strong><small>${esc(e.inicio)} al ${esc(e.fin)} · ${esc(e.sede)} · ${n} charlas</small></div><span class="tag ${s.c}">${s.t}</span></li>`;
  }).join("") : `<li class="empty">No hay eventos que coincidan con la búsqueda.</li>`;

  const fc = datos.charlas.filter(c => !q || norm(c.titulo).includes(q))
    .map(c => ({ c, n: inscritos(c.id), r: inscritos(c.id) / Math.max(c.cupo, 1) })).sort((a, b) => b.r - a.r).slice(0, 6);
  $("ocupacion").innerHTML = fc.length ? fc.map(({ c, n, r }) => `
    <div class="occ-row ${r >= .8 ? "high" : ""}"><b>${esc(c.titulo)}${r >= 1 ? ' <span class="tag t-end">Lleno</span>' : r >= .8 ? ' <span class="tag t-on">Casi lleno</span>' : ""}</b>
    <em>${n} / ${c.cupo}</em><small>${esc((eventoDe(c) || {}).nombre || "—")} · Sala ${esc(c.sala)} · ${esc(c.hora)}</small>
    <div class="bar"><i style="--w:${Math.min(r, 1) * 100}%"></i></div></div>`).join("") : `<p class="empty">No hay charlas que coincidan con la búsqueda.</p>`;

  const sel = $("fCharla"), prev = sel.value;
  sel.innerHTML = `<option value="">Selecciona una charla</option>` + abiertas.map(c =>
    `<option value="${c.id}"${inscritos(c.id) >= c.cupo ? " disabled" : ""}>${esc(c.titulo)} (${inscritos(c.id)}/${c.cupo})</option>`).join("");
  sel.value = prev;
}

/* ---------- Eventos ---------- */
$("buscador").addEventListener("input", pintar);
$("formInsc").addEventListener("submit", ev => {
  ev.preventDefault();
  const nombre = $("fNombre").value, correo = $("fCorreo").value, charlaId = Number($("fCharla").value);
  const err = validar(nombre, correo, charlaId);
  [["Nombre", "nombre"], ["Correo", "correo"], ["Charla", "charla"]].forEach(([k, e]) => {
    $("e" + k).textContent = err[e] || ""; $("f" + k).setAttribute("aria-invalid", String(!!err[e]));
  });
  if (Object.keys(err).length) return;
  datos.inscripciones.push({ id: Math.max(0, ...datos.inscripciones.map(i => i.id)) + 1, charlaId, nombre: nombre.trim(), correo: correo.trim().toLowerCase(), fecha: iso(0) });
  guardar(datos); pintar(); ev.target.reset();
  aviso(`Inscripción guardada para ${nombre.trim()}.`);
});
$("btnReset").addEventListener("click", () => {
  if (!confirm("Se borrarán las inscripciones nuevas y volverán los datos de ejemplo. ¿Continuar?")) return;
  datos = guardar(datosEjemplo()); pintar(); aviso("Datos de ejemplo restaurados.");
});
$("btnSalir").addEventListener("click", () => {
  sessionStorage.removeItem("usuarioActual"); localStorage.removeItem("usuarioActual"); location.replace("login.html");
});
const abrir = v => { $("sidebar").classList.toggle("open", v); $("scrim").classList.toggle("show", v); };
$("btnMenu").addEventListener("click", () => abrir(true));
$("scrim").addEventListener("click", () => abrir(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") abrir(false); });

pintarUsuario(); pintar();
