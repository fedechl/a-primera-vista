// POST /api/alteraciones {nombre, mail, origen} · T44, lámina «Las alteraciones son lugares».
// Guarda el pedido en 02 › Captación · Lámina alteraciones y dispara una sola vez el mail de entrega,
// desde la cuenta de Fede, con la lámina en PDF adjunta (Apps Script: Lamina.gs). No es una secuencia.
import { gas, json, leerCuerpo, modoPrueba } from './_lib.js';

const limpiar = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método no permitido.' });
  const b = await leerCuerpo(req);
  // Campo trampa: una persona no lo ve ni lo completa. Si llega con algo, no se guarda ni se manda nada.
  if (b.apv_x) return json(res, 200, { ok: true, enviado: true });
  const nombre = limpiar(b.nombre, 60);
  const email = limpiar(b.mail, 120).replace(/\s/g, '').toLowerCase();
  if (!nombre) return json(res, 400, { error: 'Escribí tu nombre para seguir.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'Revisá el mail: parece que le falta algo.' });
  if (modoPrueba()) return json(res, 200, { ok: true, enviado: true, prueba: true });
  try {
    const r = await gas('lamina', { nombre, email, origen: limpiar(b.origen, 60) });
    if (!r.ok) return json(res, 400, { error: 'Revisá el mail: parece que le falta algo.' });
    return json(res, 200, { ok: true, enviado: r.enviado !== false });
  } catch (e) {
    console.error(e);
    return json(res, 502, { error: 'No pude mandarla ahora. Probá de nuevo en un rato.' });
  }
}
