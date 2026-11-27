// ---------- Dónde se guarda: planilla «Creative OS – Personal» en tu Drive, vía Apps Script ----------
// La dirección del script y la clave se escriben una vez en el teléfono y quedan solo ahí (nunca en el código).
const WEB = true;
const TXT_SIN_NUBE = 'Se está guardando solo en este teléfono. Conectalo con tu Drive para no perder nada.';
const conexion = () => ls.get('conexion', null);
async function llamarDrive(op, extra, c = conexion(), espera = 25000) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), espera);
  try {
    const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ clave: c.clave, op, ...extra }), signal: ctl.signal });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'error'); return j.r;
  } finally { clearTimeout(t); }
}
async function obtenerDB() {
  if (!conexion()) return null;
  const doc = path => ({ set: data => llamarDrive('set', { path, data }), get: async () => { const r = await llamarDrive('get', { path }); return { exists: r != null, data: () => r }; } });
  return { doc, collection: col => ({ get: async () => { const r = await llamarDrive('list', { col }); return { docs: r.map(d => ({ data: () => d })) }; }, doc: id => doc(col + '/' + id) }) };
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.documentElement.classList.add('web');
const OBJETIVO_PESO = ''; // el repositorio es público: ningún dato de salud en el código
// Instructor: lo responde Gemini desde el script privado de tu planilla.
const pedirConsejo = (tipo, datos) => conexion() ? llamarDrive('consejo', { tipo, ...datos }, conexion(), tipo === 'ejercicio' ? 50000 : 90000) : Promise.reject(new Error('sin-conexion'));
