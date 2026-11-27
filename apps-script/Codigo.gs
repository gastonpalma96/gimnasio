/**
 * Gimnasio · Creative OS — guarda tus entrenamientos en esta planilla.
 * Va pegado en la planilla «Creative OS – Personal» (Extensiones › Apps Script).
 *
 * 1) Cambiá la clave de abajo por una tuya (cualquier palabra larga). Es la que vas a escribir una vez en el iPhone.
 * 2) Ejecutá «configurar» una vez (crea las hojas y te pide permiso).
 * 3) Implementar › Nueva implementación › Aplicación web › Ejecutar como: Yo · Quién tiene acceso: Cualquier persona.
 *    Copiá la dirección que termina en /exec y pegala en la página del gimnasio.
 */
const CLAVE = 'CAMBIAME';

const HOJAS = {
  datos: ['Ruta', 'Contenido', 'Actualizado'],
  series: ['Sesión', 'Fecha', 'Día', 'Ejercicio', 'Serie', 'Peso (kg)', 'Reps', 'Nota del ejercicio'],
  sesiones: ['Sesión', 'Inicio', 'Fin', 'Día', 'Series hechas', 'Series totales', 'Completa', 'Omitidos', 'Activación', 'Nota', 'Instructor'],
  peso: ['Id', 'Fecha', 'Peso corporal (kg)'],
};
const NOMBRES = { datos: 'Datos de la app', series: 'Series', sesiones: 'Sesiones', peso: 'Peso corporal' };

function configurar() {
  Object.keys(HOJAS).forEach(hoja_);
  const d = hoja_('datos'); d.hideSheet();
  if (CLAVE === 'CAMBIAME' || CLAVE.length < 8) throw new Error('Poné una clave tuya de al menos 8 letras en la línea const CLAVE y volvé a ejecutar.');
  Logger.log('Listo. Ahora: Implementar › Nueva implementación › Aplicación web.');
}

function doGet() { return ContentService.createTextOutput('Gimnasio: el script está funcionando.'); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return salida_({ ok: false, error: 'json' }); }
  if (CLAVE === 'CAMBIAME' || b.clave !== CLAVE) return salida_({ ok: false, error: 'clave' });
  // El instructor (Gemini) vive en otro archivo privado del mismo proyecto: Instructor.gs. No toma el candado porque tarda.
  if (b.op === 'consejo') {
    if (typeof consejo_ !== 'function') return salida_({ ok: false, error: 'sin-instructor' });
    try { return salida_({ ok: true, r: consejo_(b) }); } catch (x) { return salida_({ ok: false, error: String(x.message || x) }); }
  }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.op === 'ping') return salida_({ ok: true, r: 'ok' });
    if (b.op === 'get') return salida_({ ok: true, r: leer_(b.path) });
    if (b.op === 'list') return salida_({ ok: true, r: listar_(b.col) });
    if (b.op === 'set') { guardar_(b.path, b.data); return salida_({ ok: true, r: true }); }
    return salida_({ ok: false, error: 'op' });
  } catch (x) { return salida_({ ok: false, error: String(x.message || x) }); }
  finally { lock.releaseLock(); }
}

// ---------- almacenamiento ----------
function hoja_(k) {
  const ss = SpreadsheetApp.getActive(); let h = ss.getSheetByName(NOMBRES[k]);
  if (!h) { h = ss.insertSheet(NOMBRES[k]); h.appendRow(HOJAS[k]); h.setFrozenRows(1); h.getRange(1, 1, 1, HOJAS[k].length).setFontWeight('bold'); }
  return h;
}
function filas_() { const h = hoja_('datos'), n = h.getLastRow(); return n < 2 ? [] : h.getRange(2, 1, n - 1, 2).getValues(); }
function leer_(ruta) { const f = filas_().find(r => r[0] === ruta); return f ? JSON.parse(f[1]) : null; }
function listar_(col) { return filas_().filter(r => String(r[0]).startsWith(col + '/')).map(r => JSON.parse(r[1])); }
function guardar_(ruta, data) {
  const h = hoja_('datos'), f = filas_(), i = f.findIndex(r => r[0] === ruta), fila = [ruta, JSON.stringify(data), new Date()];
  if (i >= 0) h.getRange(i + 2, 1, 1, 3).setValues([fila]); else h.appendRow(fila);
  if (ruta.startsWith('sesiones/')) sesionLegible_(data);
  if (ruta.startsWith('peso/')) pesoLegible_(data);
  if (ruta.startsWith('sesiones/') || ruta.startsWith('peso/')) { try { resumenAsistente_(); } catch (x) { console.log('resumen: ' + x); } }
}

// ---------- resumen para tu asistente (la Gem de Gemini lo lee desde el contexto de Creative OS) ----------
const DOC_RESUMEN = 'Gimnasio – resumen';
function resumenAsistente_() {
  const zona = Session.getScriptTimeZone(), f = d => d ? Utilities.formatDate(new Date(d), zona, 'dd/MM/yyyy') : '';
  const ses = listar_('sesiones').sort((a, b) => String(b.fin).localeCompare(String(a.fin)));
  const pesos = listar_('peso').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const L = ['GIMNASIO DE GASTÓN. Actualizado: ' + Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd HH:mm') + '.',
    'Rutina fija de 3 días que rotan (Día 1, 2 y 3). La registra en su página del gimnasio en el iPhone. No se cambia la rutina ni se lo presiona a subir peso: él decide.'];
  const u = ses[0];
  if (u) {
    L.push('Último entrenamiento: ' + f(u.fin) + ', Día ' + u.dia + (u.completa ? ' completo' : ' incompleto (' + u.hechas + ' de ' + u.total + ' series)') + '. Próximo: Día ' + (u.dia % 3 + 1) + '.');
    L.push('Meta: 3 sesiones por semana. Las fechas de abajo sirven para calcular cuánto hace que no va.');
  } else L.push('Todavía no hay sesiones guardadas.');
  const cargas = {};
  ses.slice().reverse().forEach(s => (s.ejercicios || []).forEach(e => { const x = (e.series || []).slice(-1)[0]; if (x) cargas[e.nombre] = { peso: x.peso, reps: x.reps, n: e.series.length, de: e.nSeries, fecha: s.fin }; }));
  const nombres = Object.keys(cargas);
  if (nombres.length) { L.push('', 'CARGAS ACTUALES (última vez de cada ejercicio)'); nombres.forEach(n => { const c = cargas[n]; L.push('- ' + n + ': ' + (+c.peso ? String(c.peso).replace('.', ',') + ' kg' : 'sin peso') + ' × ' + c.reps + ' (' + c.n + ' de ' + c.de + ' series, ' + f(c.fecha) + ')'); }); }
  if (ses.length) {
    L.push('', 'ÚLTIMAS SESIONES');
    ses.slice(0, 8).forEach(s => {
      const omit = (s.ejercicios || []).filter(e => e.omitido).map(e => e.nombre);
      const notas = (s.ejercicios || []).filter(e => e.nota).map(e => e.nombre + ': ' + e.nota);
      L.push('- ' + f(s.fin) + ' · Día ' + s.dia + ' · ' + s.hechas + '/' + s.total + ' series' + (omit.length ? ' · omitió ' + omit.join(', ') : '') +
        (s.nota ? ' · cómo se sintió: ' + s.nota : '') + (notas.length ? ' · notas: ' + notas.join('; ') : '') + (s.instructor ? ' · resumen del entrenador: ' + s.instructor : ''));
    });
  }
  if (pesos.length) L.push('', 'PESO CORPORAL: ' + pesos.slice(0, 5).map(p => String(p.kg).replace('.', ',') + ' kg (' + f(p.fecha) + ')').join(' · '));
  const ss = SpreadsheetApp.getActive(), padre = DriveApp.getFileById(ss.getId()).getParents(), carpeta = padre.hasNext() ? padre.next() : DriveApp.getRootFolder();
  const it = carpeta.getFilesByName(DOC_RESUMEN); let doc;
  if (it.hasNext()) doc = DocumentApp.openById(it.next().getId());
  else { doc = DocumentApp.create(DOC_RESUMEN); DriveApp.getFileById(doc.getId()).moveTo(carpeta); }
  doc.getBody().setText(L.join('\n')); doc.saveAndClose();
  return doc.getUrl();
}
/** Correlo una vez a mano para crear el resumen con lo que ya tenés guardado. */
function crearResumen() { console.log(resumenAsistente_()); }

// ---------- hojas para leer (y para Gemini) ----------
function borrarDe_(h, id) {
  const n = h.getLastRow(); if (n < 2) return;
  const ids = h.getRange(2, 1, n - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === id) h.deleteRow(i + 2);
}
function fecha_(iso) { return iso ? new Date(iso) : ''; }
function sesionLegible_(s) {
  const hs = hoja_('series'), hx = hoja_('sesiones');
  borrarDe_(hs, s.id); borrarDe_(hx, s.id);
  const filas = [];
  (s.ejercicios || []).forEach(e => (e.series || []).forEach((x, k) => filas.push([s.id, fecha_(x.t || s.fin), 'Día ' + s.dia, e.nombre, k + 1, +x.peso || 0, +x.reps || '', e.nota || ''])));
  if (filas.length) hs.getRange(hs.getLastRow() + 1, 1, filas.length, filas[0].length).setValues(filas);
  const omit = (s.ejercicios || []).filter(e => e.omitido).map(e => e.nombre).join(', ');
  if (hx.getRange(1, 11).getValue() !== 'Instructor') hx.getRange(1, 11).setValue('Instructor').setFontWeight('bold');
  hx.appendRow([s.id, fecha_(s.inicio), fecha_(s.fin), 'Día ' + s.dia, s.hechas || 0, s.total || 0, s.completa ? 'Sí' : 'No', omit, [...(s.activacion || []), ...(s.extras || [])].join(', '), s.nota || '', s.instructor || '']);
}
function pesoLegible_(p) { const h = hoja_('peso'); borrarDe_(h, p.id); h.appendRow([p.id, fecha_(p.fecha), p.kg]); }

function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
