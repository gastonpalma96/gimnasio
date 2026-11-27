
// ---------- Íconos ----------
const I = {
  down: '<svg class="ic" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  minus: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  plus: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  more: '<svg class="ic" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="18.5" cy="12" r="1.8" fill="currentColor"/></svg>',
  next: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  timer: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 10v3.5l2.5 2M9.5 3h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  chat: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  note: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z M14 4v5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  skip: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};
const DIAS_SEM = ['L','M','M','J','V','S','D'];
// Una clave de ejecución por ejercicio (técnica estándar; no cambia la rutina).
const CLAVE = {
  'd1-01': 'Escápulas juntas y apoyadas. Bajá controlado.',
  'd1-02': 'Llevá el codo hacia la cadera, sin girar el torso.',
  'd1-03': 'Agarrate de un soporte y subí hasta el hombro, sin impulso.',
  'd1-04': 'Codos pegados al cuerpo. Bajá lento.',
  'd1-05': 'Mancuernas juntas y codos cerca del cuerpo.',
  'd1-06': 'Tirá hacia la frente abriendo los codos.',
  'd1-07': 'Espalda apoyada. Subí las rodillas sin balanceo.',
  'd2-01': 'Escápulas atrás y bajá hasta la altura del pecho.',
  'd2-02': 'Pecho arriba y barra al pecho, sin tirar con la espalda baja.',
  'd2-03': 'Sentado con respaldo. Girá las palmas al subir.',
  'd2-04': 'Brazos apoyados todo el recorrido. Sin rebotar abajo.',
  'd2-05': 'Hombros lejos de las orejas. Codos a 90° abajo.',
  'd2-06': 'Subí controlado y sostené un segundo arriba.',
  'd2-07': 'Cadera pegada al banco. Bajá lento.',
  'd3-01': 'Pecho contra el apoyo. Juntá las escápulas al final.',
  'd3-02': 'Codos apenas flexionados. Juntá sin golpear.',
  'd3-03': 'Core firme, sin balancear el torso.',
  'd3-04': 'Palmas enfrentadas y codos quietos.',
  'd3-05': 'Codos apuntando arriba. Bajá detrás de la cabeza.',
  'd3-06': 'Recorrido completo, lento al abrir.',
};
// Progresión doble: si la última vez completaste todas las series con las reps objetivo y el mismo peso, sugiere subir un paso.
// Barra de progresión: peso máximo de las últimas sesiones de este ejercicio (sin empujar a subir).
function progresion(id) {
  const v = []; for (const s of sesiones) { const e = (s.ejercicios || []).find(x => x.id === id); if (e && e.series && e.series.length) v.push(Math.max(...e.series.map(x => +x.peso || 0))); if (v.length >= 6) break; }
  if (v.length < 2 || !v.some(Boolean)) return '';
  v.reverse(); const lo = Math.min(...v), hi = Math.max(...v);
  return `<div class="prog" role="img" aria-label="Progresión de peso: ${v.map(x => kgx(x, id)).join(', ')}">${v.map((x, k) => `<i class="${k === v.length - 1 ? 'ult' : ''}" style="height:${hi === lo ? 70 : Math.round(30 + (x - lo) / (hi - lo) * 70)}%"></i>`).join('')}</div>`;
}
function hojaPeso(i) {
  const e = actual.ejercicios[i]; const rec = [];
  for (const s of sesiones) { const x = (s.ejercicios || []).find(y => y.id === e.id); if (x) for (const z of x.series || []) { const w = +z.peso || 0; if (w && !rec.includes(w)) rec.push(w); } if (rec.length >= 5) break; }
  const b = (d, t) => `<button class="btn btn-soft" data-act="ps" data-e="${i}" data-d="${d}">${t}</button>`;
  hoja(`<span class="eyebrow">${esc(e.nombre)}</span><div class="peso-grande" id="ps-v">${esc(kgx(e.peso, e.id))}</div>
    <div class="ps-grid">${b(-5, '−5')}${b(-2.5, '−2,5')}${b(-0.5, '−0,5')}${b(0.5, '+0,5')}${b(2.5, '+2,5')}${b(5, '+5')}</div>
    ${rec.length ? `<span class="eyebrow">Usaste antes</span><div class="ps-rec">${rec.sort((a, c) => a - c).map(w => `<button class="chip-peso" data-act="ps-set" data-e="${i}" data-v="${w}">${esc(kgx(w, e.id))}</button>`).join('')}</div>` : ''}
    <button class="btn btn-accent btn-block" data-act="ps-ok">Listo</button>`);
}
// Consejo del momento, en base a lo que acabás de marcar (reglas simples hasta conectar Gemini).
function consejo(e) {
  const objetivo = parseInt(e.objetivo.split('×')[1], 10), n = e.series.length; if (!n || e.omitido) return '';
  const ult = e.series[n - 1], peso = +ult.peso || 0, reps = +ult.reps || 0, kg = kgx(peso, e.id);
  if (isNaN(objetivo)) return n >= e.nSeries ? 'Listo. Anotá cuántas salieron si querés comparar la próxima.' : '';
  if (reps < objetivo) return `Saliste ${reps} de ${objetivo}. Mantené ${kg} hasta completar las ${objetivo}.`;
  if (n >= e.nSeries) {
    const todas = e.series.every(x => (+x.peso || 0) === peso && (+x.reps || 0) >= objetivo);
    if (todas && (peso || TIPO[e.id] !== 'c')) return `Completaste ${e.nSeries}×${objetivo} con ${kg}. La próxima subimos a ${kgx(Math.round((peso + pasoDe(e)) * 10) / 10, e.id)}.`;
    return 'Ejercicio hecho. Seguí con el próximo.';
  }
  return `Bien. Misma carga en la serie ${n + 1}.`;
}
function sugerenciaCarga(e) {
  const objetivo = parseInt(e.objetivo.split('×')[1], 10); if (isNaN(objetivo)) return null;
  const u = ultimoRegistro(e.id); if (!u || u.series.length < e.nSeries) return null;
  const pesoU = +u.series[0].peso || 0; if (!pesoU && TIPO[e.id] === 'c') return null;
  if (!u.series.every(x => (+x.peso || 0) === pesoU && (+x.reps || 0) >= objetivo)) return null;
  const nuevo = Math.round((pesoU + pasoDe(e)) * 10) / 10;
  return (+e.peso || 0) >= nuevo ? null : nuevo;
}

// Debajo del encabezado flotante de la app de Claude en el teléfono: el marco solo tiene relleno arriba cuando corre en la app.
if (!WEB) try {
  const cs = getComputedStyle(document.documentElement), pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0, st = document.documentElement.style;
  st.setProperty('--safe-top', pt + 'px'); st.setProperty('--safe-bottom', pb + 'px');
  if (pt > 0) st.setProperty('--top-extra', '52px');
} catch {}

// ---------- Render ----------
let animDir = '';
function render() {
  const app = $('#app');
  if (vista === 'hoy' && actual) { document.querySelectorAll('.toast:not(.top)').forEach(x => x.remove()); app.innerHTML = vistaSesion(); ajustar(); scrollStrip(); if (pos() >= 0) asegurarConsejo(pos()); }
  else app.innerHTML = (vista === 'hoy' ? vistaInicio() : vista === 'historial' ? vistaHistorial() : vistaPeso()) + tabbar();
  if (timer.id) tick();
}
const renderDock = render;
function tabbar() {
  const t = (v, txt) => `<button data-act="tab" data-v="${v}" ${vista === v ? 'aria-current="page"' : ''}>${txt}</button>`;
  return `<div class="tabbar"><nav class="tabs" aria-label="Secciones">${t('hoy', actual ? 'Sesión' : 'Hoy')}${t('historial', 'Historial')}${t('peso', 'Peso')}</nav></div>`;
}
function avisoGuardado() {
  return dbOk ? '' : `<div class="notice">${TXT_SIN_NUBE}${WEB ? '<button class="btn btn-accent btn-block" data-act="conectar" style="margin-top:10px;min-height:46px">Conectar con Drive</button>' : ''}</div>`;
}
function semanaActual() {
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(lunes); d.setDate(lunes.getDate() + i); return d; });
}
function semanaHTML() {
  const dias = semanaActual(); const hoy = new Date().toDateString();
  const hechos = new Set(sesiones.map(s => new Date(s.fin).toDateString()));
  const n = dias.filter(d => hechos.has(d.toDateString())).length;
  return `<section class="card week"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="eyebrow">Esta semana</span><span style="font-weight:800;font-variant-numeric:tabular-nums">${n} <span class="muted" style="font-weight:600">de 3</span></span></div>
    <div class="week-days">${dias.map((d, i) => `<div class="wd ${hechos.has(d.toDateString()) ? 'on' : ''} ${d.toDateString() === hoy ? 'today' : ''}"><i>${d.getDate()}</i>${DIAS_SEM[i]}</div>`).join('')}</div></section>`;
}

function vistaInicio() {
  const sug = sugerencia(); const u = ultima();
  const dia = elegido || sug.dia; const r = RUTINA[dia];
  const nSeries = r.ejercicios.reduce((t, e) => t + e[2], 0);
  const cards = r.ejercicios.map(([id, n, s, rp], i) => { const ur = ultimoRegistro(id); const p = ur ? ur.series[ur.series.length - 1].peso : null;
    return `<li><img src="foto/${id}.jpg" alt=""><span class="n">${esc(n)}</span><span class="m">${s}×${esc(rp.replace(' c/lado', ''))}${p ? '<br>' + esc(kgx(p, id)) : ''}</span></li>`; }).join('');
  let accion;
  if (sug.incompleta) {
    const inc = sug.incompleta, otro = inc.dia === dia ? sug.siguiente : inc.dia;
    const faltaron = inc.ejercicios.filter(e => e.omitido || e.series.length < e.nSeries).map(e => e.nombre);
    accion = `<section class="card choice"><span class="eyebrow">La última quedó a medias</span>
      <p>Día ${inc.dia}, ${haceTexto(inc.fin)}: ${inc.hechas} de ${inc.total} series. Quedó pendiente ${esc(faltaron.slice(0, 2).join(' y '))}${faltaron.length > 2 ? ' y ' + (faltaron.length - 2) + ' más' : ''}.</p>
      <p class="muted" style="font-size:14px">${sug.dia === inc.dia ? 'Te faltó bastante: te conviene repetirlo.' : 'Hiciste casi todo: te conviene seguir.'}</p>
      <div class="btns"><button class="btn btn-accent" data-act="empezar" data-dia="${dia}">${dia === inc.dia ? 'Repetir' : 'Pasar al'} Día ${dia}</button><button class="btn btn-soft" data-act="empezar" data-dia="${otro}">${otro === inc.dia ? 'Repetir' : 'Pasar al'} Día ${otro}</button></div></section>`;
  } else accion = `<button class="btn btn-accent btn-block" data-act="empezar" data-dia="${dia}" style="min-height:60px;font-size:17px">Empezar Día ${dia} ${I.next}</button>`;
  return `<div class="page"><section class="hero"><div class="hero-bg" style="background-image:url('foto/${r.ejercicios[0][0]}.jpg')"></div><header class="page-head"><span class="eyebrow">${u ? 'Último entrenamiento ' + haceTexto(u.fin) : 'Tu primer entrenamiento'}</span><h1>${dia === sug.dia ? 'Te toca el Día ' + dia : 'Día ' + dia}</h1><div class="sub">${r.ejercicios.length} ejercicios · ${nSeries} series</div></header>
  <div class="dias" role="radiogroup" aria-label="Elegí el día">${[1, 2, 3].map(d => `<button class="dia-b ${d === dia ? 'on' : ''}" role="radio" aria-checked="${d === dia}" data-act="elegir-dia" data-dia="${d}"><b>Día ${d}</b><small>${d === sug.dia ? 'te toca' : RUTINA[d].ejercicios.length + ' ejercicios'}</small></button>`).join('')}</div>
  ${accion}</section>
  <div class="stack">${WEB && !dbOk ? avisoGuardado() : ''}
  ${puedePreguntar() ? `<button class="card preg-card" data-act="preguntar"><i></i><span><b>Preguntale a tu asistente</b><small>Peso, descanso, técnica o cómo venís</small></span>${I.next}</button>` : ''}
  <ul class="card ex-list" aria-label="Ejercicios de hoy">${cards}</ul>
  ${semanaHTML()}${WEB ? '' : avisoGuardado()}</div></div>`;
}

// ---------- Sesión ----------
function pos() { return actual.pos ?? -1; }
function exDone(e) { return e.omitido || e.series.length >= e.nSeries; }
function vistaSesion() {
  const s = actual, p = pos(), n = s.ejercicios.length;
  const actHecha = s.activacion.length || s.extras.length;
  const { hechas, total } = conteo(s), pct = total ? Math.round(hechas / total * 100) : 0;
  let acc = 0; const marcas = [], ef = s.ejercicios.filter(e => !e.omitido); let curIni = -1, curFin = -1;
  ef.forEach(e => { const a = acc; acc += e.nSeries; if (e === s.ejercicios[p]) { curIni = a; curFin = acc; } if (acc < total) marcas.push(acc); });
  const tramos = `<span class="dp-fill" style="width:${pct}%"></span>${marcas.map(m => `<span class="dp-tick" style="left:${(m / total * 100).toFixed(2)}%"></span>`).join('')}${curIni >= 0 ? `<span class="dp-cur" style="left:${(curIni / total * 100).toFixed(2)}%;width:${((curFin - curIni) / total * 100).toFixed(2)}%"></span>` : ''}`;
  const segs = `<button class="segs dprog" data-act="lista" aria-label="Progreso del día: ${hechas} de ${total} series. Ver ejercicios"><span class="dp-bar">${tramos}</span><span class="dp-txt"><b>${hechas}</b> de ${total} series</span></button>`;
  const top = `<header class="s-top"><button class="pill" data-act="lista" aria-label="Ver todos los ejercicios"><b>Día ${s.dia}</b><span>${p === -1 ? 'Activación' : `Ejercicio ${p + 1} de ${n}`}${I.down}</span></button><div class="pct" aria-hidden="true"><b>${pct}</b><small>%</small></div><button class="round" data-act="menu" aria-label="Opciones">${I.more}</button></header>`;
  if (p === -1) return `<div class="sess modo-act">${top}${segs}<main class="stage ${animDir}" id="stage">${etapaActivacion()}</main><section class="dock">${barra()}</section></div>`;
  const e = s.ejercicios[p];
  const cue = CLAVE[e.id] ? `<span class="cue-t">${esc(CLAVE[e.id])}</span>` : '';
  const hero = `<figure class="media hm ${animDir}" id="stage"><div class="hm-bg" style="background-image:url('foto/${e.id}.jpg')"></div><img class="hm-img" src="foto/${e.id}.jpg" alt="${esc(e.nombre)}"><div class="hm-shade"></div>${top}${segs}${e.omitido ? '<span class="skipped-lbl">Omitido</span>' : ''}<figcaption class="hm-cap"><h2>${esc(e.nombre)}</h2><p><span class="target">${esc(e.objetivo.replace(' c/lado', ''))}${e.objetivo.includes('c/lado') ? ' · c/lado' : ''}</span>${cue}</p></figcaption></figure>`;
  return `<div class="sess modo-ex">${hero}<section class="dock ${animDir ? 'entra' : ''}">${etapaEjercicio(p)}${barra()}</section></div>`;
}
function etapaActivacion() {
  const s = actual, r = RUTINA[s.dia], sug = activacionSugerida();
  const ops = [...(r.fija ? [r.fija] : []), ...ACTIVACIONES, ...extrasGuardados.filter(x => !ACTIVACIONES.includes(x) && x !== r.fija && !s.extras.includes(x))];
  for (const x of s.activacion) if (!ops.includes(x) && !s.extras.includes(x)) ops.push(x);
  const items = ops.map(o => `<button class="act ${s.activacion.includes(o) ? 'on' : ''}" data-act="activ" data-v="${esc(o)}" aria-pressed="${s.activacion.includes(o)}">${esc(o)}${o === r.fija ? '<small>de tu rutina</small>' : o === sug ? '<small>sugerida hoy</small>' : ''}</button>`).join('')
    + s.extras.map((x, i) => `<button class="act on extra" data-act="quitar-extra" data-i="${i}" aria-label="Quitar ${esc(x)}">${esc(x)}<small>agregado hoy · tocá para quitar</small></button>`).join('');
  return `${conteo(s).hechas === 0 ? diasHTML() : ''}<div class="act-head"><h2>Activación</h2><p>Marcá lo que hiciste.</p></div>
    <div class="act-grid">${items}</div>
    <form class="add" data-act="add-extra"><input id="extra-in" placeholder="Otra activación o ejercicio" enterkeyhint="done" autocomplete="off"><button class="btn btn-soft" type="submit" aria-label="Agregar">${I.plus}</button></form>`;
}
// El número grande y la unidad chica, así «11,5 kg» entra en pantallas angostas.
const pesoHTML = (n, id) => { const t = kgx(n, id); return t.endsWith(' kg') ? esc(t.slice(0, -3)) + '<small> kg</small>' : esc(t); };
// ---------- Instructor (Gemini, solo en la versión web conectada a Drive) ----------
const pidiendo = new Set(), fallidos = new Set();
function coachHTML(e, i) {
  if (!pedirConsejo) return '';
  const c = (actual.consejos || {})[e.id];
  if (!c) return pidiendo.has(e.id) ? `<div class="coach cargando" id="coach-${e.id}"><i></i><span>Tu asistente está mirando tus últimas series…</span></div>` : '';
  const chip = c.peso && Math.abs(c.peso - (+e.peso || 0)) >= 0.25 ? `<button class="chip-coach" data-act="coach-peso" data-e="${i}">Usar ${esc(kgx(c.peso, e.id))}</button>` : '';
  return `<div class="coach toca" id="coach-${e.id}" data-act="preguntar" role="button" tabindex="0"><i></i><span>${esc(c.mensaje)}<b class="preg-link">Preguntale ›</b></span>${chip}</div>`;
}
function asegurarConsejo(i) {
  const e = actual && actual.ejercicios[i];
  if (!pedirConsejo || !e || e.omitido || e.series.length >= e.nSeries || (actual.consejos || {})[e.id] || pidiendo.has(e.id) || fallidos.has(e.id)) return;
  pidiendo.add(e.id);
  const sid = actual.id;
  pedirConsejo('ejercicio', { ejercicio: { nombre: e.nombre, objetivo: e.objetivo, pesoCargado: +e.peso || 0, reps: e.reps, seriesHoy: e.series.map(x => ({ peso: x.peso, reps: x.reps })), nota: e.nota || '', tipo: TIPO[e.id] === 'm' ? 'mancuernas' : TIPO[e.id] === 'c' ? 'corporal' : 'máquina' } })
    .then(c => { if (!actual || actual.id !== sid || !c || !c.mensaje) throw 0; actual.consejos = { ...(actual.consejos || {}), [e.id]: c }; guardarActual(); })
    .catch(() => fallidos.add(e.id))
    .finally(() => { pidiendo.delete(e.id); const el = $('#coach-' + e.id); if (el && actual) { const k = actual.ejercicios.indexOf(e); el.outerHTML = coachHTML(e, k) || ''; ajustar(); } });
  const el = $('#coach-' + e.id); if (!el) { const d = $('.dock'); if (d) { d.insertAdjacentHTML('afterbegin', coachHTML(e, i)); ajustar(); } }
}
function etapaEjercicio(i) {
  const e = actual.ejercicios[i]; const u = ultimoRegistro(e.id);
  const last = u ? `Última vez <b>${u.series.map(x => esc(kgx(x.peso, e.id).replace(' kg', '')) + '×' + esc(x.reps || '?')).join(' · ')}</b>` : '';
  const sets = Array.from({ length: e.nSeries }, (_, k) => { const d = e.series[k];
    return d ? `<button class="set done" data-act="set" data-e="${i}" data-k="${k}" aria-label="Serie ${k + 1} hecha, ${esc(kgx(d.peso, e.id))} por ${esc(d.reps)}. Tocá para desmarcar">${I.check}<span>${(!d.peso && TIPO[e.id] === 'c') ? esc(d.reps) + ' rep' : esc(kgx(d.peso, e.id).replace(' kg', '')) + '×' + esc(d.reps)}</span></button>`
      : `<button class="set ${k === e.series.length && !e.omitido ? 'next' : 'd' + Math.min(2, k - e.series.length)}" data-act="set" data-e="${i}" data-k="${k}" aria-label="Marcar serie ${k + 1}"><b>${k + 1}</b></button>`; }).join('');
  const sinPeso = !(+e.peso) && TIPO[e.id] !== 'c', prog = progresion(e.id);
  const info = (last || prog || e.omitido || e.nota) ? `<div class="last-row"><div class="last">${last}</div>${prog}${e.omitido ? `<button class="chip-on" data-act="omitir" data-e="${i}">Omitido · deshacer</button>` : ''}${e.nota && !e.omitido ? `<button class="chip-on" data-act="nota" data-e="${i}">${I.note}Nota</button>` : ''}</div>` : '';
  return `${coachHTML(e, i)}${info}<div class="ctrls carga">
      <div class="stepper big"><button data-act="peso" data-e="${i}" data-d="-1" aria-label="Menos peso">${I.minus}</button><button class="mid" data-act="peso-hoja" data-e="${i}" aria-label="Elegir el peso"><span class="val ${sinPeso ? 'vacio' : (!(+e.peso) ? 'corp' : '')}" id="peso-${i}">${sinPeso ? 'Elegir' : pesoHTML(e.peso, e.id)}</span><span class="lbl">peso</span></button><button data-act="peso" data-e="${i}" data-d="1" aria-label="Más peso">${I.plus}</button></div>
      <div class="stepper"><button data-act="reps" data-e="${i}" data-d="-1" aria-label="Menos repeticiones">${I.minus}</button><div class="mid"><span class="val" id="reps-${i}">${esc(e.reps)}</span><span class="lbl">rep</span></div><button data-act="reps" data-e="${i}" data-d="1" aria-label="Más repeticiones">${I.plus}</button></div>
    </div>
    <div class="sets track"><span class="tr-l">Series</span><div class="tr-c">${sets}</div><span class="tr-n"><b>${Math.min(e.series.length, e.nSeries)}</b>/${e.nSeries}</span></div>`;
}
function barra() {
  const p = pos(), n = actual.ejercicios.length, corriendo = timer.id && timer.fin > Date.now();
  const listo = p === -1 || exDone(actual.ejercicios[p]);
  const reloj = `<button class="timer-c" data-act="t-stop" role="timer" aria-label="Descanso en curso. Tocá para terminarlo"><svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" stroke="rgba(246,246,243,.18)"/><circle id="ring-p" cx="26" cy="26" r="22" stroke="#d4f55a" stroke-linecap="round" stroke-dasharray="138.2" stroke-dashoffset="0" transform="rotate(-90 26 26)"/></svg><span id="timer-t">1:30</span></button>`;
  if (p === -1) return `<footer class="bar grid3">${corriendo ? reloj : `<button class="btn btn-soft" data-act="ir" data-p="0">Saltear</button>`}<button class="btn btn-accent span2" data-act="ir" data-p="0">Empezar ${I.next}</button></footer>`;
  const e = actual.ejercicios[p], k = e.series.length;
  const izq = corriendo ? reloj : `<button class="btn btn-soft sq" data-act="t-start" aria-label="Empezar descanso">${I.timer}</button>`;
  let mid, der = '';
  if (!listo) {
    mid = `<button class="btn btn-accent principal" data-act="set" data-e="${p}" data-k="${k}">${I.check}Serie ${k + 1} lista</button>`;
    if (p < n - 1) der = `<button class="btn btn-soft sq" data-act="ir" data-p="${p + 1}" aria-label="Pasar al siguiente ejercicio">${I.next}</button>`;
  } else if (p === n - 1) mid = `<button class="btn btn-accent principal" data-act="finalizar">Terminar sesión</button>`;
  else mid = `<button class="btn btn-accent principal" data-act="ir" data-p="${p + 1}">Siguiente ejercicio ${I.next}</button>`;
  return `<footer class="bar trio ${der ? '' : 'duo'}">${izq}${mid}${der}</footer>`;
}
// Achica por pasos lo accesorio hasta que la sesión entra en la pantalla y la foto tiene buen tamaño.
function ajustar() {
  const se = $('.sess'); if (!se) return;
  const mal = () => { const m = se.querySelector('.media'); return se.scrollHeight > se.clientHeight + 1 || (m && m.getBoundingClientRect().height < 150); };
  for (const t of ['t1', 't2', 't3']) { if (!mal()) break; se.classList.add(t); }
  encuadrar();
}
// Pone el número y la indicación sobre la foto (no sobre el fondo gris cuando la foto no llena el recuadro).
function encuadrar() {
  const m = $('.media'), img = m && m.querySelector('img'); if (!img) return;
  if (!img.complete || !img.naturalWidth) { img.addEventListener('load', encuadrar, { once: true }); return; }
  if (img.classList.contains('hm-img')) { // ajustar la caja al tamaño real de la foto, así el fundido cae sobre la foto y no sobre aire
    img.style.left = img.style.top = img.style.width = img.style.height = '';
    const fr = m.getBoundingClientRect(), br = img.getBoundingClientRect(), k = img.naturalWidth / img.naturalHeight;
    let w = br.width, h = w / k; if (h > br.height) { h = br.height; w = h * k; }
    img.style.left = (br.left - fr.left + (br.width - w) / 2) + 'px'; img.style.top = (br.top - fr.top + (br.height - h) / 2) + 'px';
    img.style.width = w + 'px'; img.style.height = h + 'px';
  }
  const mr = m.getBoundingClientRect(), ir = img.getBoundingClientRect();
  const l = ir.left - mr.left, t = ir.top - mr.top, r = mr.right - ir.right, b = mr.bottom - ir.bottom;
  const badge = m.querySelector('.badge'), cue = m.querySelector('.cue'), sk = m.querySelector('.skipped-lbl');
  if (badge) { badge.style.left = l + 10 + 'px'; badge.style.top = t + 10 + 'px'; }
  if (sk) { sk.style.right = r + 10 + 'px'; sk.style.top = t + 10 + 'px'; }
  if (cue) cue.style.display = ir.height < 190 ? 'none' : '';
  if (cue) { const w = ir.width < 260; cue.style.left = (w ? 10 : l + 10) + 'px'; cue.style.right = (w ? 10 : r + 10) + 'px'; cue.style.bottom = b + 10 + 'px'; }
}
function scrollStrip() { const s = $('#strip'), c = s && s.querySelector('.cur'); if (s && c) s.scrollLeft = c.offsetLeft - s.clientWidth / 2 + c.clientWidth / 2; }
function ir(p) {
  const n = actual.ejercicios.length; p = Math.max(-1, Math.min(n - 1, p));
  if (p === pos()) return;
  animDir = p > pos() ? 'slide-l' : 'slide-r'; actual.pos = p; guardarActual(); render(); animDir = '';
}

// ---------- Historial y peso ----------
function sparkline(vals) {
  if (vals.length < 2 || !vals.some(v => v)) return '';
  const lo = Math.min(...vals), hi = Math.max(...vals), W = 72, H = 24, X = i => 3 + i * (W - 6) / (vals.length - 1), Y = v => hi === lo ? H / 2 : H - 4 - (v - lo) / (hi - lo) * (H - 8);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('')}" fill="none" stroke="#141512" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(vals.length - 1).toFixed(1)}" cy="${Y(vals.at(-1)).toFixed(1)}" r="3.2" fill="#c3e640" stroke="#141512" stroke-width="1.2"/></svg>`;
}
function vistaHistorial() {
  const ahora = new Date(), lunes = semanaActual()[0];
  const semana = sesiones.filter(s => new Date(s.fin) >= lunes).length;
  const mes = sesiones.filter(s => { const d = new Date(s.fin); return d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear(); }).length;
  const u = ultima();
  const filas = sesiones.slice(0, 40).map(s => `<div class="li"><div class="l"><div style="font-weight:700">Día ${s.dia} <span class="muted" style="font-weight:500">· ${fechaCorta(s.fin)}</span></div>${s.nota ? '<div class="muted" style="font-size:13px;margin-top:2px">' + esc(s.nota) + '</div>' : ''}${s.instructor ? '<div class="hist-coach">' + esc(s.instructor) + '</div>' : ''}</div><div class="r"><div>${s.hechas}/${s.total}</div><span class="tag ${s.completa ? 'ok' : 'warn'}">${s.completa ? 'completa' : 'incompleta'}</span></div></div>`).join('') || '<p class="muted" style="margin:14px 0">Todavía no hay sesiones guardadas.</p>';
  const cargas = [1, 2, 3].map(d => `<section class="card"><div class="list"><div class="li" style="padding-bottom:8px"><span class="eyebrow">Día ${d}</span><span class="muted" style="font-size:12px">carga máxima</span></div>${RUTINA[d].ejercicios.map(([id, n]) => {
    const pts = []; for (const s of sesiones) { const e = (s.ejercicios || []).find(x => x.id === id); if (e && e.series.length) pts.push(Math.max(...e.series.map(x => +x.peso || 0))); if (pts.length >= 10) break; }
    pts.reverse(); const lastV = pts.at(-1);
    return `<div class="li"><span class="l" style="font-size:14px">${esc(n)}</span><span class="r" style="display:flex;align-items:center;gap:10px">${sparkline(pts)}<b style="color:var(--fg);min-width:52px;text-align:right">${pts.length ? esc(kgx(lastV, id)) : '—'}</b></span></div>`; }).join('')}</div></section>`).join('');
  return `<div class="page"><header class="page-head"><span class="eyebrow">${u ? 'Último entrenamiento ' + haceTexto(u.fin) : 'Todavía sin sesiones'}</span><h1>Historial</h1></header>
  <div class="stack"><div class="stats"><div class="card stat"><b>${semana}</b><span>esta semana</span></div><div class="card stat"><b>${mes}</b><span>este mes</span></div><div class="card stat"><b>${sesiones.length}</b><span>en total</span></div></div>
  ${semanaHTML()}
  <div class="section-title"><h2>Sesiones</h2></div><section class="card"><div class="list">${filas}</div></section>
  <div class="section-title"><h2>Evolución de cargas</h2></div>${cargas}${avisoGuardado()}</div></div>`;
}
function vistaPeso() {
  const ult = pesos[0]; if (pesoBorrador == null) pesoBorrador = ult ? ult.kg : 68;
  const pts = pesos.slice(0, 40).reverse();
  let graf = '';
  if (pts.length >= 2) {
    const vs = pts.map(p => p.kg), lo = Math.min(...vs, 74) - .5, hi = Math.max(...vs, 75) + .5, W = 340, H = 150, L = 30;
    const X = i => L + i * (W - L - 12) / (pts.length - 1), Y = v => H - 22 - (v - lo) / (hi - lo) * (H - 40);
    graf = `<section class="card" style="padding:14px"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Evolución del peso corporal">
      <rect x="${L}" y="${Y(75).toFixed(1)}" width="${W - L - 12}" height="${(Y(74) - Y(75)).toFixed(1)}" fill="#d4f55a" opacity=".35"/>
      <text x="${L - 6}" y="${(Y(74.5) + 4).toFixed(1)}" font-size="10" text-anchor="end" fill="#55700a" font-weight="700">74–75</text>
      <path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.kg).toFixed(1)).join('')}" fill="none" stroke="#141512" stroke-width="2.5" stroke-linejoin="round"/>
      ${pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.kg).toFixed(1)}" r="${i === pts.length - 1 ? 5 : 2.8}" fill="${i === pts.length - 1 ? '#c3e640' : '#141512'}" stroke="#141512" stroke-width="${i === pts.length - 1 ? 1.5 : 0}"/>`).join('')}
      <text x="${L}" y="${H - 4}" font-size="11" fill="rgba(20,21,18,.55)">${fechaCorta(pts[0].fecha)}</text><text x="${W - 12}" y="${H - 4}" font-size="11" text-anchor="end" fill="rgba(20,21,18,.55)">${fechaCorta(pts.at(-1).fecha)}</text></svg></section>`;
  }
  const filas = pesos.slice(0, 20).map((p, i) => { const prev = pesos[i + 1]; const dif = prev ? Math.round((p.kg - prev.kg) * 10) / 10 : null;
    return `<div class="li"><span>${fechaCorta(p.fecha)}</span><span class="r"><b style="color:var(--fg)">${kg(p.kg)}</b>${dif ? ` <span class="muted" style="font-size:13px">${dif > 0 ? '+' : ''}${String(dif).replace('.', ',')}</span>` : ''}</span></div>`; }).join('') || '<p class="muted" style="margin:14px 0">Todavía no anotaste tu peso.</p>';
  return `<div class="page"><header class="page-head"><span class="eyebrow">Peso corporal</span><h1>${ult ? kg(ult.kg) : 'Sin registro'}</h1><div class="sub">${ult ? 'Último registro ' + fechaCorta(ult.fecha) + ' · ' : ''}${OBJETIVO_PESO ? 'objetivo ' + OBJETIVO_PESO : ''}</div></header>
  <div class="stack"><section class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px"><span class="eyebrow">Me pesé hoy</span>
    <div class="stepper"><button data-act="pc" data-d="-0.5" aria-label="Menos medio kilo" style="font-weight:800">−½</button><button data-act="pc" data-d="-0.1" aria-label="Menos 100 gramos">${I.minus}</button><div class="mid"><span class="val" id="pc-val">${esc(kg(pesoBorrador))}</span></div><button data-act="pc" data-d="0.1" aria-label="Más 100 gramos">${I.plus}</button><button data-act="pc" data-d="0.5" aria-label="Más medio kilo" style="font-weight:800">+½</button></div>
    <button class="btn btn-accent btn-block" data-act="pc-guardar" id="pc-btn">Guardar ${esc(kg(pesoBorrador))}</button></section>
  ${graf}<section class="card"><div class="list">${filas}</div></section>${avisoGuardado()}</div></div>`;
}

// ---------- Hojas ----------
function hoja(html) { $('#layer').innerHTML = `<div class="sheet-bg" data-act="cerrar-hoja"><div class="sheet" role="dialog"><div class="grab"></div>${html}</div></div>`; }
function cerrarHoja() { $('#layer').innerHTML = ''; }
function hojaLista() {
  const s = actual, p = pos();
  const fila = (k, img, nombre, estado, cls) => `<button class="lista-item ${k === p ? 'cur' : ''}" data-act="ir-lista" data-p="${k}">${img}<span class="n">${esc(nombre)}</span><span class="st ${cls}">${estado}</span></button>`;
  const act = fila(-1, '<span class="li-act">ACT</span>', 'Activación', (s.activacion.length || s.extras.length) ? I.check : '', 'ok');
  hoja(`<h3>Día ${s.dia}</h3>${act}${s.ejercicios.map((e, k) => fila(k, `<img src="foto/${e.id}.jpg" alt="">`, e.nombre, e.omitido ? 'omitido' : exDone(e) ? I.check : e.series.length ? `${e.series.length}/${e.nSeries}` : '', e.omitido ? 'skip' : exDone(e) ? 'ok' : '')).join('')}
    <button class="btn btn-soft btn-block" data-act="cerrar-hoja-btn">Volver</button>`);
  const c = $('.lista-item.cur'); if (c) c.scrollIntoView({ block: 'center' });
}
// Cambiar de día mientras no haya series marcadas (se conserva lo marcado en la activación).
const diasHTML = () => `<div class="dias" role="radiogroup" aria-label="Día de hoy">${[1, 2, 3].map(d => `<button class="dia-b ${d === actual.dia ? 'on' : ''}" role="radio" aria-checked="${d === actual.dia}" data-act="cambiar-dia" data-dia="${d}"><b>Día ${d}</b><small>${RUTINA[d].ejercicios.length} ejercicios</small></button>`).join('')}</div>`;
function hojaConexion() {
  const c = conexion() || {};
  hoja(`<h3>Conectar con tu Drive</h3>
    <p class="muted" style="margin:0 0 4px;font-size:14px">Pegá la dirección del Apps Script y la clave que pusiste en el script. Se guardan solo en este teléfono.</p>
    <label class="eyebrow" for="cx-url">Dirección del script</label><input id="cx-url" class="campo" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(c.url || '')}">
    <label class="eyebrow" for="cx-clave">Clave</label><input id="cx-clave" class="campo" type="password" autocomplete="off" value="${esc(c.clave || '')}">
    <p id="cx-msg" class="muted" style="min-height:20px;margin:0;font-size:14px"></p>
    <button class="btn btn-accent btn-block" data-act="cx-ok">Probar y guardar</button>
    <button class="btn btn-soft btn-block" data-act="cerrar-hoja-btn">Cancelar</button>`);
}
function hojaMenu() {
  const { hechas, total } = conteo(actual);
  const p = pos(), e = p >= 0 ? actual.ejercicios[p] : null;
  const exItems = e ? `<span class="eyebrow" style="margin-top:4px">${esc(e.nombre)}</span>
    <button class="menu-item" data-act="omitir" data-e="${p}">${I.skip}${e.omitido ? 'Deshacer omitir' : 'Omitir este ejercicio'}</button>
    <button class="menu-item" data-act="nota" data-e="${p}">${I.note}${e.nota ? 'Ver o cambiar la nota' : 'Agregar una nota'}</button>
    ${TIPO[e.id] !== 'c' || e.peso ? `<button class="menu-item" data-act="paso" data-e="${p}">${I.plus}El peso sube de a ${esc(String(pasoDe(e)).replace('.', ','))} kg · cambiar</button>` : ''}
    <span class="eyebrow" style="margin-top:10px">Sesión · ${hechas} de ${total} series</span>` : `<p>${hechas} de ${total} series</p>`;
  hoja(`<h3>Día ${actual.dia}</h3>${exItems}
    ${hechas === 0 ? `<span class="eyebrow" style="margin-top:6px">Cambiar de día</span>${diasHTML()}` : ''}
    ${puedePreguntar() ? `<button class="menu-item" data-act="preguntar">${I.chat}Preguntale a tu asistente</button>` : ''}
    ${WEB ? `<button class="menu-item" data-act="conectar">${I.note}${dbOk ? 'Conexión con Drive' : 'Conectar con Drive'}</button>` : ''}
    <button class="menu-item" data-act="finalizar">${I.check}Terminar y guardar</button>
    <button class="menu-item danger" data-act="descartar">${I.skip}Descartar la sesión</button>
    <button class="btn btn-soft btn-block" data-act="cerrar-hoja-btn">Volver</button>`);
}
function hojaFinal() {
  const { hechas, total } = conteo(actual);
  const faltan = actual.ejercicios.filter(e => e.omitido || e.series.length < e.nSeries).map(e => e.nombre);
  hoja(`<span class="eyebrow">Día ${actual.dia}</span><h3>${hechas} de ${total} series</h3>
    <p>${faltan.length ? 'Queda incompleta. Quedó pendiente ' + esc(faltan.slice(0, 2).join(' y ')) + (faltan.length > 2 ? ' y ' + (faltan.length - 2) + ' más' : '') + '. La próxima vez te propongo si repetir o seguir.' : 'Sesión completa. La próxima te toca el Día ' + (actual.dia % 3 + 1) + '.'}</p>
    ${pedirConsejo && hechas ? `<div class="coach ${actual.instructor ? '' : 'cargando'}" id="coach-fin"><i></i><span>${actual.instructor ? esc(actual.instructor) : 'Tu asistente está mirando la sesión…'}</span></div>` : ''}
    <textarea class="note" id="nota-gral" placeholder="¿Cómo te sentiste? (opcional)">${esc(actual.nota)}</textarea>
    <button class="btn btn-accent btn-block" data-act="guardar">Guardar sesión</button>
    <button class="btn btn-soft btn-block" data-act="cerrar-hoja-btn">Seguir entrenando</button>`);
}
function consejoCierre() {
  if (!pedirConsejo || !actual || actual.instructor) return;
  const { hechas, total } = conteo(actual), sid = actual.id; if (!hechas) return;
  pedirConsejo('cierre', { sesion: { dia: actual.dia, hechas, total, nota: actual.nota || '', ejercicios: actual.ejercicios.map(e => ({ nombre: e.nombre, objetivo: e.objetivo, omitido: e.omitido, nota: e.nota || '', series: e.series.map(x => ({ peso: x.peso, reps: x.reps })) })) } })
    .then(c => {
      if (!c || !c.mensaje) throw 0;
      if (!actual || actual.id !== sid) { const s = sesiones.find(x => x.id === sid); if (s && !s.instructor) { s.instructor = c.mensaje; guardarSesion(s); if (vista === 'historial') render(); } return; }
      actual.instructor = c.mensaje; guardarActual(); const el = $('#coach-fin'); if (el) { el.classList.remove('cargando'); el.querySelector('span').textContent = c.mensaje; } })
    .catch(() => { const el = $('#coach-fin'); if (el) el.remove(); });
}
// ---------- Preguntas a tu asistente (misma asistente de Creative OS, en modo entrenadora) ----------
const charla = [];
const puedePreguntar = () => !!pedirConsejo && dbOk;
function charlaHTML() { return charla.map(m => `<div class="msg yo">${esc(m.p)}</div><div class="msg ella ${m.r == null ? 'cargando' : ''} ${m.error ? 'error' : ''}">${m.r == null ? 'Lo está pensando bien, puede tardar medio minuto…' : esc(m.r)}</div>`).join(''); }
function hojaPregunta() {
  hoja(`<span class="eyebrow">Tu asistente</span><h3>Preguntale</h3>
    <div class="charla" id="preg-log">${charlaHTML() || '<p class="muted" style="font-size:14px;margin:0">Sabe en qué ejercicio estás, tus últimas series y cómo venís. Podés dictar con el micrófono del teclado.</p>'}</div>
    <textarea class="note" id="preg" maxlength="500" placeholder="Ej.: me molesta el hombro, ¿sigo con este peso?"></textarea>
    <button class="btn btn-accent btn-block" data-act="preg-ok">Preguntar</button>
    <button class="btn btn-soft btn-block" data-act="cerrar-hoja-btn">Volver</button>`);
  const log = $('#preg-log'); if (log) log.scrollTop = log.scrollHeight;
}
function contextoPregunta() {
  const p = actual ? pos() : -1, e = p >= 0 ? actual.ejercicios[p] : null;
  return {
    entrenando: !!actual, dia: actual ? actual.dia : null,
    ejercicio: e ? { nombre: e.nombre, objetivo: e.objetivo, pesoCargado: +e.peso || 0, reps: e.reps, seriesHoy: e.series.map(x => ({ peso: x.peso, reps: x.reps })), nota: e.nota || '' } : null,
    sesionHoy: actual ? actual.ejercicios.map(x => ({ nombre: x.nombre, hechas: x.series.length, de: x.nSeries, omitido: !!x.omitido })) : null,
    ultimasSesiones: sesiones.slice(0, 3).map(s => ({ fecha: s.fin, dia: s.dia, hechas: s.hechas, total: s.total, nota: s.nota || '' })),
    charlaPrevia: charla.filter(m => m.r && !m.error).slice(-3).map(m => ({ pregunta: m.p, respuesta: m.r })),
  };
}
function enviarPregunta() {
  const ta = $('#preg'), q = ta ? ta.value.trim() : ''; if (!q) { ta && ta.focus(); return; }
  const ctx = contextoPregunta(), m = { p: q, r: null }; charla.push(m); if (charla.length > 8) charla.shift();
  ta.value = ''; const log = $('#preg-log'); const pinta = () => { const l = $('#preg-log'); if (l) { l.innerHTML = charlaHTML(); l.scrollTop = l.scrollHeight; } }; pinta();
  pedirConsejo('pregunta', { pregunta: q, contexto: ctx })
    .then(c => { if (!c || !c.mensaje) throw 0; m.r = c.mensaje; })
    .catch(() => { m.r = 'No pude hablar con tu asistente. Probá de nuevo en un rato.'; m.error = true; })
    .finally(pinta);
}
function hojaDescartar() {
  hoja(`<h3>¿Descartar la sesión?</h3><p>No se guarda nada y la rotación no avanza.</p>
    <button class="btn btn-soft btn-block" data-act="descartar-ok" style="color:var(--danger)">Descartar</button>
    <button class="btn btn-ink btn-block" data-act="cerrar-hoja-btn">Volver</button>`);
}
function hojaNota(i) {
  const e = actual.ejercicios[i];
  hoja(`<span class="eyebrow">Nota</span><h3>${esc(e.nombre)}</h3>
    <textarea class="note" id="nota-ex" data-e="${i}" placeholder="Dificultad, molestias, ejecución…">${esc(e.nota)}</textarea>
    <button class="btn btn-accent btn-block" data-act="nota-ok" data-e="${i}">Guardar nota</button>`);
  setTimeout(() => { try { $('#nota-ex').focus(); } catch {} }, 250);
}
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const el = document.createElement('div'); el.className = 'toast' + ($('.sess') ? ' top' : ''); el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2000); }

// ---------- Eventos ----------
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, i = +b.dataset.e;
  if (a === 'cerrar-hoja' && ev.target !== b) return;
  if (['add-extra'].includes(a)) return;
  if (a === 'tab') { cerrarHoja(); document.querySelectorAll('.toast').forEach(x => x.remove()); vista = b.dataset.v; render(); window.scrollTo({ top: 0 }); }
  else if (a === 'elegir-dia') { elegido = +b.dataset.dia; render(); }
  else if (a === 'empezar') { elegido = null; nuevaSesion(+b.dataset.dia); }
  else if (a === 'ir') { ir(+b.dataset.p); }
  else if (a === 'menu') hojaMenu();
  else if (a === 'lista') hojaLista();
  else if (a === 'ir-lista') { cerrarHoja(); ir(+b.dataset.p); }
  else if (a === 'activ') { const v = b.dataset.v, L = actual.activacion, k = L.indexOf(v); k >= 0 ? L.splice(k, 1) : L.push(v); guardarActual(); const y = $('.act-grid')?.scrollTop; render(); if ($('.act-grid')) $('.act-grid').scrollTop = y || 0; }
  else if (a === 'quitar-extra') { actual.extras.splice(+b.dataset.i, 1); guardarActual(); render(); }
  else if (a === 'peso' || a === 'reps') {
    const e = actual.ejercicios[i], paso = a === 'peso' ? pasoDe(e) : 1;
    e[a] = Math.max(0, Math.round(((parseFloat(e[a]) || 0) + paso * +b.dataset.d) * 10) / 10);
    const el = $('#' + a + '-' + i); if (a === 'peso') { el.innerHTML = pesoHTML(e[a], e.id); el.classList.toggle('corp', !(+e[a])); } else el.textContent = e[a]; el.classList.remove('vacio'); guardarActual(); recordarCarga(e);
  }
  else if (a === 'paso') {
    const e = actual.ejercicios[i], k = PASOS.indexOf(pasoDe(e)); pasos[e.id] = PASOS[(k + 1) % PASOS.length]; guardarPrefs();
    hojaMenu(); toast('El peso sube de a ' + String(pasos[e.id]).replace('.', ',') + ' kg');
  }
  else if (a === 'set') {
    const e = actual.ejercicios[i], k = +b.dataset.k;
    if (e.series[k]) e.series.splice(k);
    else {
      if (e.omitido) e.omitido = false;
      while (e.series.length <= k) e.series.push({ peso: e.peso, reps: e.reps, t: hoyISO() }); recordarCarga(e);
      const c = conteo(actual);
      if (c.hechas >= c.total) { clearInterval(timer.id); timer.id = null; toast('Hiciste todas las series'); }
      else iniciarDescanso(((actual.consejos || {})[e.id] || {}).descanso || DESCANSO);
      try { navigator.vibrate && navigator.vibrate(30); } catch {}
    }
    guardarActual(); render();
  }
  else if (a === 'peso-hoja') hojaPeso(i);
  else if (a === 'ps' || a === 'ps-set') { const e = actual.ejercicios[i]; e.peso = Math.max(0, Math.round((a === 'ps' ? (+e.peso || 0) + +b.dataset.d : +b.dataset.v) * 10) / 10); $('#ps-v').textContent = kgx(e.peso, e.id); guardarActual(); recordarCarga(e); }
  else if (a === 'ps-ok') { cerrarHoja(); render(); }
  else if (a === 'sug') { const e = actual.ejercicios[i]; e.peso = +b.dataset.v; guardarActual(); render(); toast('Peso ajustado a ' + kgx(e.peso, e.id)); }
  else if (a === 'omitir') { const e = actual.ejercicios[i]; e.omitido = !e.omitido; guardarActual(); cerrarHoja(); render(); }
  else if (a === 'nota') hojaNota(i);
  else if (a === 'nota-ok') { actual.ejercicios[i].nota = ($('#nota-ex').value || '').trim().slice(0, 500); guardarActual(); cerrarHoja(); render(); }
  else if (a === 't-start') { const ce = actual.ejercicios[pos()]; iniciarDescanso((ce && ((actual.consejos || {})[ce.id] || {}).descanso) || DESCANSO); render(); }
  else if (a === 'preguntar') { if (puedePreguntar()) hojaPregunta(); }
  else if (a === 'preg-ok') enviarPregunta();
  else if (a === 'coach-peso') { const e = actual.ejercicios[i], c = (actual.consejos || {})[e.id]; if (c && c.peso) { e.peso = c.peso; recordarCarga(e); guardarActual(); render(); toast('Peso ajustado a ' + kgx(e.peso, e.id)); } }
  else if (a === 't') { timer.fin += +b.dataset.d * 1000; timer.dur += +b.dataset.d; tick(); }
  else if (a === 't-stop') { clearInterval(timer.id); timer.id = null; render(); }
  else if (a === 'finalizar') { hojaFinal(); consejoCierre(); }
  else if (a === 'descartar') hojaDescartar();
  else if (a === 'conectar') hojaConexion();
  else if (a === 'cx-ok') {
    const c = { url: $('#cx-url').value.trim(), clave: $('#cx-clave').value.trim() }, m = $('#cx-msg');
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(c.url)) { m.textContent = 'La dirección tiene que terminar en /exec.'; return; }
    m.textContent = 'Probando…'; b.disabled = true;
    llamarDrive('ping', {}, c).then(() => { ls.set('conexion', c); cerrarHoja(); toast('Conectado con tu Drive'); cargarNube(); })
      .catch(e => { b.disabled = false; m.textContent = e.message === 'clave' ? 'La clave no coincide con la del script.' : 'No pude conectar. Revisá la dirección y que el script esté publicado para «Cualquier persona».'; });
  }
  else if (a === 'cambiar-dia') { const d = +b.dataset.dia; if (d === actual.dia || conteo(actual).hechas) { cerrarHoja(); return; } const { activacion, extras } = actual, pv = pos(); cerrarHoja(); nuevaSesion(d); actual.activacion = activacion; actual.extras = extras; if (pv >= 0) actual.pos = 0; guardarActual(); render(); toast('Cambiaste al Día ' + d); }
  else if (a === 'cerrar-hoja' || a === 'cerrar-hoja-btn') { const habia = $('#ps-v'); cerrarHoja(); if (habia) render(); }
  else if (a === 'descartar-ok') { actual = null; guardarActual(); cerrarHoja(); clearInterval(timer.id); timer.id = null; render(); }
  else if (a === 'pc') { pesoBorrador = Math.max(30, Math.round((pesoBorrador + +b.dataset.d) * 10) / 10); $('#pc-val').textContent = kg(pesoBorrador); $('#pc-btn').textContent = 'Guardar ' + kg(pesoBorrador); }
  else if (a === 'pc-guardar') {
    const hoy = new Date().toDateString(), previo = pesos.find(p => new Date(p.fecha).toDateString() === hoy);
    await guardarPeso({ id: previo ? previo.id : uid(), fecha: hoyISO(), kg: pesoBorrador }); render(); toast(previo ? 'Peso de hoy actualizado' : 'Peso guardado');
  }
  else if (a === 'guardar') {
    actual.nota = ($('#nota-gral').value || '').trim().slice(0, 500);
    const { hechas, total } = conteo(actual);
    const s = { ...actual, fin: hoyISO(), hechas, total, completa: total > 0 && hechas >= total && !actual.ejercicios.some(e => e.omitido) };
    delete s.pos;
    s.ejercicios = s.ejercicios.map(e => ({ id: e.id, nombre: e.nombre, objetivo: e.objetivo, nSeries: e.nSeries, series: e.series, omitido: e.omitido, nota: e.nota }));
    actual = null; guardarActual(); cerrarHoja(); clearInterval(timer.id); timer.id = null;
    try { wakeLock && wakeLock.release(); } catch {}
    await guardarSesion(s); vista = 'hoy'; render(); window.scrollTo({ top: 0 });
    toast(dbOk ? 'Sesión guardada' : 'Guardada en este teléfono');
  }
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.dataset.act === 'add-extra') {
    const inp = $('#extra-in'), v = (inp.value || '').trim().slice(0, 60); if (!v) return;
    actual.extras.push(v); if (!extrasGuardados.includes(v) && !ACTIVACIONES.includes(v)) { extrasGuardados.push(v); extrasGuardados = extrasGuardados.slice(-10); guardarExtras(); }
    guardarActual(); inp.blur(); render();
  }
});
// Deslizar entre ejercicios
let tx = null, ty = null;
document.addEventListener('touchstart', e => { if (!e.target.closest('#stage') || e.target.closest('.act-grid,input,textarea')) { tx = null; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => { if (tx == null || !actual) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 50) ir(pos() + (dx < 0 ? 1 : -1)); }, { passive: true });
window.addEventListener('online', subirPendientes);
window.addEventListener('resize', () => { if (actual && vista === 'hoy') { const se = $('.sess'); if (se) se.classList.remove('t1', 't2', 't3'); ajustar(); scrollStrip(); } });

// ---------- Arranque ----------
ordenar(); render(); cargarNube();
async function cargarNube() {
  try {
    db = await obtenerDB();
    if (!db) return;
    const timeout = new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000));
    const [ss, ps, ex, ac, pr] = await Promise.race([Promise.all([
      db.collection('sesiones').get(), db.collection('peso').get(), db.doc('estado/extras').get(), db.doc('estado/actual').get(), db.doc('estado/prefs').get(),
    ]), timeout]);
    dbOk = true;
    const remotas = ss.docs.map(d => d.data()), ids = new Set(remotas.map(s => s.id));
    sesiones = [...remotas, ...sesiones.filter(s => !ids.has(s.id))];
    const pids = new Set(ps.docs.map(d => d.data().id));
    pesos = [...ps.docs.map(d => d.data()), ...pesos.filter(p => !pids.has(p.id))];
    if (pr.exists && pr.data().pasos) { pasos = { ...pr.data().pasos, ...pasos }; ls.set('pasos', pasos); }
    if (pr.exists && pr.data().cargas) { cargas = { ...pr.data().cargas, ...cargas }; ls.set('cargas', cargas); }
    if (ex.exists) extrasGuardados = ex.data().lista || extrasGuardados;
    if (ac.exists && ac.data().sesion) {
      let rem = null; try { rem = JSON.parse(ac.data().sesion); } catch {}
      // Si esa sesión ya se terminó (por ejemplo, se terminó sin señal), no la revivas: limpiala en la nube.
      if (rem && sesiones.some(s => s.id === rem.id)) { if (!actual) db.doc('estado/actual').set({ sesion: '' }).catch(() => {}); }
      else if (rem && !actual && !ls.get('actualSinSubir', false)) actual = rem;
    }
    if (ls.get('actualSinSubir', false)) guardarActual(); // lo último de este teléfono manda
    ordenar(); ls.set('sesiones', sesiones); ls.set('pesos', pesos); ls.set('extras', extrasGuardados); ls.set('actual', actual);
    const sinSubir = sesiones.filter(s => !ids.has(s.id)).map(s => s.id);
    if (sinSubir.length) ls.set('pendientes', [...new Set([...ls.get('pendientes', []), ...sinSubir])]);
    await subirPendientes();
    for (const p of pesos) if (!pids.has(p.id)) { try { await db.collection('peso').doc(p.id).set(p); } catch {} }
    if (!$('.sheet-bg') && !document.activeElement?.matches('input,textarea')) render();
  } catch { dbOk = false; if (WEB && conexion() && vista !== 'hoy') render(); }
}
