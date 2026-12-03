/* Eventia — Homepage (sin backend). Los formularios validan en el navegador y guardan en localStorage. */
const $ = id => document.getElementById(id);
const CLAVE = "eventia_solicitudes_v1", CLAVE_NEWS = "eventia_novedades_v1";
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const leer = k => { try { const d = JSON.parse(localStorage.getItem(k)); return Array.isArray(d) ? d : []; } catch { return []; } };
const escribir = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); return true; } catch { return false; } };
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const correoValido = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.trim());

/* Reglas de validación */
function validarCotizacion(f) {
  const e = {};
  if (f.nombre.trim().length < 3) e.Nombre = "Escribe tu nombre completo (mínimo 3 caracteres).";
  if (!correoValido(f.correo)) e.Correo = "Escribe un correo válido, por ejemplo ana@correo.com.";
  if (!f.tipo) e.Tipo = "Elige un tipo de evento.";
  const n = Number(f.asist);
  if (!Number.isInteger(n) || n < 10 || n > 5000) e.Asist = "Indica un número entre 10 y 5000.";
  if (!f.fecha) e.Fecha = "Elige una fecha aproximada.";
  else if (f.fecha < hoy()) e.Fecha = "La fecha no puede ser anterior a hoy.";
  return e;
}

/* Solicitudes guardadas */
function pintarGuardadas() {
  const l = leer(CLAVE);
  $("guardadas").hidden = !l.length;
  $("listaGuardadas").innerHTML = l.slice(-3).reverse().map(s => `<li>${esc(s.codigo)}: ${esc(s.tipo)} para ${esc(s.asist)} personas, ${esc(s.fecha)}</li>`).join("");
}
$("fecha").min = hoy();
$("formCotiza").addEventListener("submit", ev => {
  ev.preventDefault();
  const f = { nombre: $("nombre").value, correo: $("correo").value, tipo: $("tipo").value, asist: $("asist").value, fecha: $("fecha").value, msg: $("msg").value.trim() };
  const err = validarCotizacion(f);
  ["Nombre", "Correo", "Tipo", "Asist", "Fecha"].forEach(k => {
    $("e" + k).textContent = err[k] || "";
    $(k.toLowerCase().replace("asist", "asist")).setAttribute("aria-invalid", String(!!err[k]));
  });
  const primero = Object.keys(err)[0];
  if (primero) { $(primero.toLowerCase()).focus(); return; }
  const lista = leer(CLAVE), codigo = "EV-" + String(lista.length + 1).padStart(3, "0");
  lista.push({ codigo, ...f, nombre: f.nombre.trim(), correo: f.correo.trim().toLowerCase(), creada: new Date().toISOString() });
  const ok = escribir(CLAVE, lista);
  $("alerta").innerHTML = ok
    ? `<p class="alert" role="status">Solicitud ${esc(codigo)} guardada en este navegador. Aún no se envió a ningún servidor.</p>`
    : `<p class="alert" role="alert" style="background:#fbeae9;border-color:#e6b8b4;color:#8c1d18">No se pudo guardar: el navegador bloqueó el almacenamiento local.</p>`;
  if (ok) { ev.target.reset(); pintarGuardadas(); }
});
$("btnBorrar").addEventListener("click", () => {
  if (confirm("Se borrarán las solicitudes guardadas en este navegador. ¿Continuar?")) { localStorage.removeItem(CLAVE); $("alerta").innerHTML = ""; pintarGuardadas(); }
});

/* Novedades */
$("formNews").addEventListener("submit", ev => {
  ev.preventDefault();
  const c = $("nCorreo").value.trim().toLowerCase(), m = $("eNews"), l = leer(CLAVE_NEWS);
  m.className = "err";
  if (!correoValido(c)) { m.textContent = "Escribe un correo válido."; $("nCorreo").focus(); return; }
  if (l.includes(c)) { m.textContent = "Ese correo ya está en la lista."; return; }
  l.push(c);
  m.textContent = escribir(CLAVE_NEWS, l) ? "Listo, guardamos tu correo en este navegador." : "No se pudo guardar en este navegador.";
  if (m.textContent.startsWith("Listo")) { m.className = "err ok"; ev.target.reset(); }
});

/* Menú móvil */
const nav = $("nav"), burger = $("burger");
const menu = v => { nav.classList.toggle("open", v); burger.setAttribute("aria-expanded", String(v)); };
burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.tagName === "A") menu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });

$("year").textContent = new Date().getFullYear();
pintarGuardadas();
