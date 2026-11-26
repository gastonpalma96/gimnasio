// ---------- Rutina v1 (PDF «Rutina gym — Gastón», octubre 2026) ----------
const RUTINA_VERSION = 'v1';
const RUTINA = {
  1: { fija: 'Sentado giros arriba de cabeza · 2 × 20', ejercicios: [
    ['d1-01','Press plano con mancuernas alternado',3,'10','m'],
    ['d1-02','Jalón arriba a un brazo',3,'10','q'],
    ['d1-03','Vuelo lateral a un brazo parado',3,'10 c/lado','m'],
    ['d1-04','Bíceps con mancuernas',3,'10','m'],
    ['d1-05','Press cerrado con mancuernas (tríceps)',3,'10','m'],
    ['d1-06','Face pull',3,'10','q'],
    ['d1-07','Elevaciones de piernas en paralelas',3,'fallo','c'] ] },
  2: { fija: 'Sentado pasadas laterales · 2 × 20', ejercicios: [
    ['d2-01','Press inclinado con mancuernas',3,'10','m'],
    ['d2-02','Jalón abierto al pecho',3,'10','q'],
    ['d2-03','Press Arnold',3,'10','m'],
    ['d2-04','Scott con barra',3,'10','q'],
    ['d2-05','Flexiones en banco (tríceps)',3,'10','c'],
    ['d2-06','Extensión en camilla',3,'10','q'],
    ['d2-07','Flexiones en camilla',3,'10','q'] ] },
  3: { fija: null, ejercicios: [
    ['d3-01','Remo en máquina agarre abierto',3,'10','q'],
    ['d3-02','Pec deck',3,'10','q'],
    ['d3-03','Vuelo frontal parado con disco',3,'10','q'],
    ['d3-04','Bíceps martillo',3,'10','m'],
    ['d3-05','Tríceps sentado, extensión con mancuerna',3,'10','m'],
    ['d3-06','Aductores en máquina',3,'10','q'] ] },
};
const TIPO = {}; for (const d of [1, 2, 3]) for (const e of RUTINA[d].ejercicios) TIPO[e[0]] = e[4];
const ACTIVACIONES = ['Caminador 20 min','Bicicleta 20 min','Estiramientos','Pesas rusas izquierda y derecha','Rotación con palo'];
const DESCANSO = 90;
// Paso del + y − según el aparato: mancuernas de 2 en 2, máquinas, poleas y discos de 5 en 5. Se cambia tocando «± N kg».
const PASO_POR_TIPO = { m: 1, q: 5, c: 5 };
const PASOS = [5, 2.5, 2, 1, 0.5];

// ---------- Utilidades ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const hoyISO = () => new Date().toISOString();
const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fechaCorta = iso => { const d = new Date(iso); return d.getDate() + ' ' + MESES[d.getMonth()]; };
const diasDesde = iso => { const a = new Date(iso); a.setHours(0,0,0,0); const b = new Date(); b.setHours(0,0,0,0); return Math.round((b - a) / 864e5); };
const haceTexto = iso => { const n = diasDesde(iso); return n === 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; };
const repsDefault = r => { const n = parseInt(r, 10); return isNaN(n) ? '' : n; };
const kgx = (n, id) => (!n || isNaN(n)) ? (TIPO[id] === 'c' ? 'Corporal' : '0 kg') : (Math.round(n * 10) / 10).toString().replace('.', ',') + ' kg';
const kg = n => (n === '' || n == null || isNaN(n)) ? '—' : (Math.round(n * 10) / 10).toString().replace('.', ',') + ' kg';
const ls = {
  get(k, d) { try { const v = localStorage.getItem('cosgym:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cosgym:' + k, JSON.stringify(v)); } catch {} },
};

// ---------- Estado ----------
let db = null, dbOk = false;
let sesiones = ls.get('sesiones', []);   // finalizadas, más nueva primero
let pesos = ls.get('pesos', []);         // peso corporal
let extrasGuardados = ls.get('extras', []);
let actual = ls.get('actual', null);     // sesión en curso
let vista = 'hoy';
let elegido = null;                      // día elegido cuando la anterior quedó incompleta
let timer = { fin: 0, id: null };
let pasos = ls.get('pasos', {});
let cargas = ls.get('cargas', {});     // último peso y reps que pusiste en cada ejercicio, aunque no hayas marcado la serie
let pesoBorrador = null;
let activAbierta = false;

function ordenar() { sesiones.sort((a, b) => (b.fin || '').localeCompare(a.fin || '')); pesos.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')); }

// ---------- Guardado ----------
let guardarActualT = null;
function guardarActual() {
  ls.set('actual', actual);
  clearTimeout(guardarActualT);
  guardarActualT = setTimeout(() => {
    if (!dbOk) { ls.set('actualSinSubir', true); return; }
    db.doc('estado/actual').set({ sesion: actual ? JSON.stringify(actual) : '' }).then(() => ls.set('actualSinSubir', false), () => ls.set('actualSinSubir', true));
  }, 800);
}
async function guardarSesion(s) {
  sesiones = sesiones.filter(x => x.id !== s.id); sesiones.unshift(s); ordenar(); ls.set('sesiones', sesiones);
  const pend = ls.get('pendientes', []); if (!pend.includes(s.id)) pend.push(s.id); ls.set('pendientes', pend);
  await subirPendientes();
}
async function subirPendientes() {
  if (!dbOk) return;
  const pend = ls.get('pendientes', []); const quedan = [];
  for (const id of pend) {
    const s = sesiones.find(x => x.id === id); if (!s) continue;
    try { await db.collection('sesiones').doc(id).set(s); } catch { quedan.push(id); }
  }
  ls.set('pendientes', quedan);
}
async function guardarPeso(p) {
  pesos = pesos.filter(x => x.id !== p.id); pesos.unshift(p); ordenar(); ls.set('pesos', pesos);
  if (dbOk) { try { await db.collection('peso').doc(p.id).set(p); } catch {} }
}
let guardarPrefsT = null;
function guardarPrefs() { ls.set('pasos', pasos); ls.set('cargas', cargas); clearTimeout(guardarPrefsT); guardarPrefsT = setTimeout(() => { if (dbOk) db.doc('estado/prefs').set({ pasos, cargas }).catch(() => {}); }, 800); }
function recordarCarga(e) { if (!e) return; cargas[e.id] = { peso: +e.peso || 0, reps: e.reps }; guardarPrefs(); }
async function guardarExtras() {
  ls.set('extras', extrasGuardados);
  if (dbOk) { try { await db.doc('estado/extras').set({ lista: extrasGuardados }); } catch {} }
}

// ---------- Lógica de rutina ----------
function ultima() { return sesiones[0] || null; }
function sugerencia() {
  const u = ultima();
  if (!u) return { dia: 1, incompleta: null };
  const sig = u.dia % 3 + 1;
  if (u.completa) return { dia: sig, incompleta: null };
  const ratio = u.total ? u.hechas / u.total : 0;
  return { dia: ratio >= 0.6 ? sig : u.dia, incompleta: u, siguiente: sig };
}
function ultimoRegistro(exId) {
  for (const s of sesiones) {
    const e = (s.ejercicios || []).find(x => x.id === exId);
    if (e && e.series && e.series.length) return { fecha: s.fin, series: e.series };
  }
  return null;
}
function pasoDe(e) { return pasos[e.id] || PASO_POR_TIPO[e.tipo] || 5; }
function activacionSugerida() { return ACTIVACIONES[sesiones.length % ACTIVACIONES.length]; }

function nuevaSesion(dia) {
  const r = RUTINA[dia];
  actual = {
    id: uid(), dia, rutina: RUTINA_VERSION, inicio: hoyISO(), activacion: [], extras: [], nota: '',
    ejercicios: r.ejercicios.map(([id, nombre, series, reps, tipo]) => {
      const u = ultimoRegistro(id); const uS = u ? u.series[u.series.length - 1] : null;
      const c = cargas[id];
      const pesoPrevio = c && c.peso ? c.peso : uS ? (+uS.peso || 0) : 0;
      const repsIni = (c && +c.reps) || repsDefault(reps) || (uS && +uS.reps) || 12;
      return { id, nombre, tipo, objetivo: series + ' × ' + reps, nSeries: series, peso: pesoPrevio, reps: repsIni, series: [], omitido: false, nota: '' };
    }),
  };
  guardarActual(); pedirWakeLock(); render();
  window.scrollTo({ top: 0 });
}
function conteo(s) {
  let hechas = 0, total = 0;
  for (const e of s.ejercicios) { if (e.omitido) continue; total += e.nSeries; hechas += Math.min(e.series.length, e.nSeries); }
  return { hechas, total };
}

// ---------- Descanso ----------
let audioCtx = null;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, .25, .5].forEach(t => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(audioCtx.destination); o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + .15); });
  } catch {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {}
}
function iniciarDescanso(seg) {
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume && audioCtx.resume(); } catch {}
  timer.fin = Date.now() + seg * 1000; timer.dur = seg;
  clearInterval(timer.id); timer.id = setInterval(tick, 250); tick();
}
function tick() {
  const el = $('#timer-t'); const rest = Math.max(0, Math.round((timer.fin - Date.now()) / 1000));
  if (el) el.textContent = Math.floor(rest / 60) + ':' + String(rest % 60).padStart(2, '0');
  const ring = $('#ring-p'); if (ring) ring.setAttribute('stroke-dashoffset', (138.2 * (1 - rest / Math.max(1, timer.dur))).toFixed(1));
  if (rest <= 0 && timer.id) { clearInterval(timer.id); timer.id = null; beep(); renderDock(); }
}
let wakeLock = null;
async function pedirWakeLock() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && actual) pedirWakeLock(); });

