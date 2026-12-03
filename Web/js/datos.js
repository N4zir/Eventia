"use strict";
/* Datos, almacenamiento y reglas de negocio del portal de usuario (sin backend). */
const K = { ins: "eventia_u_ins_v2", fav: "eventia_u_fav_v2", perfil: "eventia_u_perfil_v2" };
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hoy = () => iso(new Date());
const desde = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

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
  { id: 1, eventoId: 1, ponenteId: 1, titulo: "Introducción a la inteligencia artificial", descripcion: "Conceptos clave y casos reales, sin fórmulas.", sala: "Auditorio", horaInicio: "09:00", cupo: 60, inscritos: 41 },
  { id: 2, eventoId: 1, ponenteId: 2, titulo: "C++ moderno para sistemas", descripcion: "Buenas prácticas del estándar actual.", sala: "Lab 3", horaInicio: "11:00", cupo: 25, inscritos: 25 },
  { id: 3, eventoId: 2, ponenteId: 3, titulo: "Modelado de bases de datos con SQL Server", descripcion: "Del diagrama entidad-relación a las tablas.", sala: "Lab 1", horaInicio: "10:00", cupo: 30, inscritos: 8 },
  { id: 4, eventoId: 2, ponenteId: 4, titulo: "Seguridad web para principiantes", descripcion: "Los errores más comunes y cómo evitarlos.", sala: "Sala 2", horaInicio: "15:30", cupo: 40, inscritos: 12 },
  { id: 5, eventoId: 3, ponenteId: 1, titulo: "Tendencias en innovación tecnológica", descripcion: "Panorama de la industria para los próximos años.", sala: "Auditorio", horaInicio: "09:30", cupo: 80, inscritos: 80 }
];
const CERTIFICADOS = [
  { codigo: "CERT-DEMO0001", asistente: "Ana Torrez", correo: "ana@demo.com", charlaId: 5, emision: desde(-37) }
];

const Store = {
  leer(k, def) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch { return def; } },
  escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

const evento = id => EVENTOS.find(e => e.id === id);
const ponente = id => PONENTES.find(p => p.id === id);
const charla = id => CHARLAS.find(c => c.id === id);
const norm = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function estadoEvento(e) {
  const h = hoy();
  if (h < e.fechaInicio) return { texto: "Próximo", clase: "tag--muted", activo: true };
  if (h > e.fechaFin) return { texto: "Finalizado", clase: "tag--dark", activo: false };
  return { texto: "En curso", clase: "tag--accent", activo: true };
}
const misIns = () => Store.leer(K.ins, []);
const ocupados = c => c.inscritos + misIns().filter(i => i.charlaId === c.id).length;
const libres = c => Math.max(0, c.cupo - ocupados(c));
const abierta = c => estadoEvento(evento(c.eventoId)).activo && libres(c) > 0;
const porFecha = (a, b) => (evento(a.eventoId).fechaInicio + a.horaInicio).localeCompare(evento(b.eventoId).fechaInicio + b.horaInicio);
const correoValido = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s).trim());

function validar(charlaId, nombre, correo) {
  const e = {};
  if (!charlaId) e.charla = "Selecciona una charla.";
  if (String(nombre).trim().length < 3) e.nombre = "Escribe tu nombre completo (mínimo 3 letras).";
  if (!correoValido(correo)) e.correo = "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  return e;
}

// Reglas: evento no finalizado, cupo disponible, un correo por charla.
function inscribir(charlaId, nombre, correo) {
  const c = charla(charlaId); correo = String(correo).trim().toLowerCase();
  if (!c || !abierta(c)) return { ok: false, error: "Esa charla ya no admite inscripciones." };
  const l = misIns();
  if (l.some(i => i.charlaId === charlaId && i.correo === correo)) return { ok: false, error: "Ese correo ya está inscrito en esta charla." };
  const id = l.reduce((m, i) => Math.max(m, i.id), 0) + 1;
  const ins = { id, charlaId, nombre: String(nombre).trim(), correo, codigo: "INS-" + charlaId + "-" + String(id).padStart(3, "0"), fecha: hoy() };
  l.push(ins);
  return Store.escribir(K.ins, l) ? { ok: true, ins } : { ok: false, error: "No se pudo guardar en este navegador." };
}
const cancelar = id => Store.escribir(K.ins, misIns().filter(i => i.id !== id));
const favs = () => Store.leer(K.fav, []);
const esFav = id => favs().includes(id);
const alternarFav = id => Store.escribir(K.fav, esFav(id) ? favs().filter(x => x !== id) : [...favs(), id]);
