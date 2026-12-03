"use strict";
/* Interfaz del portal: layout común y controlador de cada página (según body[data-page]). */
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fl = v => { const [a, m, d] = v.split("-").map(Number); return new Date(a, m - 1, d).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }); };
const aviso = (sel, txt, ok) => { const m = $(sel); m.textContent = txt; m.className = ok ? "ok" : "bad"; };
let repintar = () => {};

function montar(p) {
  const nav = [["index", "Inicio"], ["programa", "Programa"], ["mis-inscripciones", "Mis inscripciones"], ["certificados", "Certificados"]];
  $("#top").className = "home-top";
  $("#top").innerHTML = `<a href="index.html" class="brand" aria-label="Eventia, inicio"><img src="../img/logo.png" alt="Eventia" class="brand-logo"></a>
    <nav class="home-nav" aria-label="Principal">${nav.map(([id, t]) => `<a href="${id}.html"${id === p ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <a class="btn btn-ember btn-sm" href="../login.html"><i class="bi bi-box-arrow-in-right"></i> Panel</a>`;
  $("#foot").className = "home-foot";
  $("#foot").innerHTML = `<img src="../img/logo.png" alt="Eventia" class="brand-logo"><small>© ${new Date().getFullYear()} Eventia · Portal de usuario sin servidor: tus datos se guardan en este navegador.</small>`;
}

function tarjeta(c) {
  const e = evento(c.eventoId), p = ponente(c.ponenteId), st = estadoEvento(e), o = Math.min(ocupados(c), c.cupo), pct = Math.round(o / c.cupo * 100), fav = esFav(c.id);
  const accion = abierta(c) ? `<a class="btn btn-ember btn-sm" href="inscripcion.html?charla=${c.id}">Inscribirme</a>`
    : `<button class="btn btn-sm" disabled>${st.activo ? "Sin cupos" : "Evento finalizado"}</button>`;
  return `<article class="panel-card charla"><div class="evento-head"><span class="tag ${st.clase}">${st.texto}</span>
    <button type="button" class="fav" data-fav="${c.id}" aria-pressed="${fav}" aria-label="${fav ? "Quitar de guardadas" : "Guardar charla"}"><i class="bi ${fav ? "bi-bookmark-fill" : "bi-bookmark"}"></i></button></div>
    <h4>${esc(c.titulo)}</h4><p>${esc(c.descripcion)}</p>
    <p><i class="bi bi-person-workspace"></i> ${esc(p.nombre)} · ${esc(p.institucion)}</p>
    <p><i class="bi bi-calendar-event"></i> ${esc(e.nombre)} · ${fl(e.fechaInicio)}</p>
    <p><i class="bi bi-geo-alt"></i> ${esc(c.sala)} · <i class="bi bi-clock"></i> ${esc(c.horaInicio)}</p>
    <div class="occ-row ${pct >= 80 ? "is-high" : ""}"><span class="occ-meta"><span>Inscritos / cupo</span></span><span class="occ-count">${o} / ${c.cupo}</span><div class="occ-bar" style="--w:${pct}%"><i></i></div></div>${accion}</article>`;
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-fav]"); if (!b) return;
  alternarFav(Number(b.dataset.fav)); repintar();
});

const PAGINAS = {
  index() {
    const v = EVENTOS.filter(e => estadoEvento(e).activo), ch = CHARLAS.filter(c => v.includes(evento(c.eventoId)));
    $("#kEventos").textContent = v.length; $("#kCharlas").textContent = ch.length; $("#kCupos").textContent = ch.reduce((s, c) => s + libres(c), 0);
    repintar = () => { $("#proximas").innerHTML = CHARLAS.filter(abierta).sort(porFecha).slice(0, 3).map(tarjeta).join("") || '<p class="vacio">No hay charlas abiertas por ahora.</p>'; };
    repintar();
  },
  programa() {
    let q = "", ev = 0, solo = false;
    $("#chips").innerHTML = [{ id: 0, nombre: "Todos" }, ...EVENTOS].map(e => `<button type="button" class="chip" data-ev="${e.id}" aria-pressed="${e.id === 0}">${esc(e.nombre)}</button>`).join("");
    repintar = () => {
      const l = CHARLAS.filter(c => (!ev || c.eventoId === ev) && (!solo || abierta(c)) && norm(c.titulo + " " + ponente(c.ponenteId).nombre + " " + c.sala).includes(norm(q))).sort(porFecha);
      $("#lista").innerHTML = l.map(tarjeta).join("") || '<p class="vacio">No hay charlas con esos filtros.</p>';
      $("#cuenta").textContent = l.length + (l.length === 1 ? " charla" : " charlas");
    };
    $("#q").addEventListener("input", e => { q = e.target.value; repintar(); });
    $("#solo").addEventListener("change", e => { solo = e.target.checked; repintar(); });
    $("#chips").addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return; ev = Number(b.dataset.ev);
      document.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === b))); repintar();
    });
    repintar();
  },
  inscripcion() {
    const sel = $("#fCharla"), pf = Store.leer(K.perfil, null), pre = Number(new URLSearchParams(location.search).get("charla"));
    const abiertas = CHARLAS.filter(abierta).sort(porFecha);
    sel.innerHTML = '<option value="">Selecciona una charla</option>' + abiertas.map(c => `<option value="${c.id}">${esc(c.titulo)} (${esc(evento(c.eventoId).nombre)})</option>`).join("");
    if (abiertas.some(c => c.id === pre)) sel.value = pre;
    if (pf) { $("#fNombre").value = pf.nombre; $("#fCorreo").value = pf.correo; $("#fRec").checked = true; }
    const resumen = () => {
      const c = charla(Number(sel.value));
      $("#resumen").innerHTML = c ? `<strong>${esc(c.titulo)}</strong><br>${esc(ponente(c.ponenteId).nombre)} · ${esc(c.sala)} · ${esc(c.horaInicio)}<br>${fl(evento(c.eventoId).fechaInicio)} · quedan ${libres(c)} cupos` : "Elige una charla para ver sus datos.";
    };
    sel.addEventListener("change", resumen); resumen();
    $("#formIns").addEventListener("submit", e => {
      e.preventDefault();
      const id = Number(sel.value), n = $("#fNombre").value, c = $("#fCorreo").value, err = validar(id, n, c);
      [["charla", "#fCharla", "#eCharla"], ["nombre", "#fNombre", "#eNombre"], ["correo", "#fCorreo", "#eCorreo"]].forEach(([k, i, o]) => { $(o).textContent = err[k] || ""; $(i).setAttribute("aria-invalid", String(!!err[k])); });
      if (Object.keys(err).length) return aviso("#msg", "Revisa los campos marcados.", false);
      const r = inscribir(id, n, c);
      if (!r.ok) return aviso("#msg", r.error, false);
      $("#fRec").checked ? Store.escribir(K.perfil, { nombre: n.trim(), correo: c.trim().toLowerCase() }) : localStorage.removeItem(K.perfil);
      $("#msg").className = "ok"; $("#msg").innerHTML = `Inscripción confirmada. Tu código es <strong>${esc(r.ins.codigo)}</strong>. <a class="link" href="mis-inscripciones.html">Ver mis inscripciones</a>`;
      resumen();
    });
  },
  "mis-inscripciones"() {
    repintar = () => {
      const l = misIns();
      $("#ins").innerHTML = l.length ? l.map(i => { const c = charla(i.charlaId); return `<li><div><strong>${esc(c.titulo)}</strong><small>${esc(i.nombre)} · ${esc(i.correo)} · ${fl(c.eventoId && evento(c.eventoId).fechaInicio)}</small></div>
        <div class="acciones"><span class="tag tag--accent">${esc(i.codigo)}</span><button type="button" class="btn btn-ghost-dark btn-sm" data-comp="${i.id}">Comprobante</button><button type="button" class="btn btn-ghost-dark btn-sm" data-can="${i.id}">Cancelar</button></div></li>`; }).join("")
        : '<li class="vacio">Aún no tienes inscripciones. <a class="link" href="programa.html">Explora el programa</a>.</li>';
      const f = favs().map(charla).filter(Boolean);
      $("#favs").innerHTML = f.map(tarjeta).join("") || '<p class="vacio">Guarda charlas con el marcador para verlas aquí.</p>';
    };
    $("#ins").addEventListener("click", e => {
      const can = e.target.closest("[data-can]"), comp = e.target.closest("[data-comp]");
      if (can && confirm("¿Cancelar esta inscripción?")) { cancelar(Number(can.dataset.can)); repintar(); }
      if (comp) {
        const i = misIns().find(x => x.id === Number(comp.dataset.comp)), c = charla(i.charlaId), el = evento(c.eventoId);
        const txt = `EVENTIA · COMPROBANTE DE INSCRIPCIÓN\nCódigo: ${i.codigo}\nAsistente: ${i.nombre} (${i.correo})\nCharla: ${c.titulo}\nEvento: ${el.nombre}\nFecha: ${el.fechaInicio} ${c.horaInicio}\nSala: ${c.sala}\n`;
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" })); a.download = i.codigo + ".txt"; a.click(); URL.revokeObjectURL(a.href);
      }
    });
    repintar();
  },
  certificados() {
    const detalle = c => { const ch = charla(c.charlaId); return `<strong>${esc(c.asistente)}</strong> asistió a "${esc(ch.titulo)}" (${esc(evento(ch.eventoId).nombre)}). Código ${esc(c.codigo)}, emitido el ${fl(c.emision)}.`; };
    $("#formCod").addEventListener("submit", e => {
      e.preventDefault(); const cod = $("#fCodigo").value.trim().toUpperCase(), c = CERTIFICADOS.find(x => x.codigo === cod);
      if (!cod) return aviso("#msgCod", "Escribe el código del certificado.", false);
      if (!c) return aviso("#msgCod", "No encontramos ese código. Revisa que esté completo.", false);
      $("#msgCod").className = "ok"; $("#msgCod").innerHTML = "Certificado válido: " + detalle(c);
    });
    $("#formCor").addEventListener("submit", e => {
      e.preventDefault(); const cor = $("#fCor").value.trim().toLowerCase();
      if (!correoValido(cor)) return aviso("#msgCor", "Escribe un correo válido.", false);
      const l = CERTIFICADOS.filter(x => x.correo === cor);
      if (!l.length) return aviso("#msgCor", "No hay certificados emitidos para ese correo.", false);
      $("#msgCor").className = "ok"; $("#msgCor").innerHTML = l.map(detalle).join("<br>");
    });
  }
};
document.addEventListener("DOMContentLoaded", () => { const p = document.body.dataset.page; montar(p); PAGINAS[p](); });
