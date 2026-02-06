// utils/authStorage.js
// Unifica llaves para no pelearse entre pantallas.

export function getUserId() {
  const candidates = [];

  // Forma 1: llaves directas
  candidates.push(localStorage.getItem('user_id'));
  candidates.push(localStorage.getItem('usuarioId'));

  // Forma 2: objeto 'usuario'
  try {
    const raw = localStorage.getItem('usuario');
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && (obj.id || obj.usuarioId)) {
        candidates.push(obj.id ?? obj.usuarioId);
      }
    }
  } catch {
    // ignore
  }

  for (const v of candidates) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }

  return null;
}

export function setUserId(id) {
  if (id === null || id === undefined) return;
  localStorage.setItem('user_id', String(id));
  localStorage.setItem('usuarioId', String(id));

  // intenta mantener consistente el objeto 'usuario'
  try {
    const raw = localStorage.getItem('usuario');
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && !obj.id) {
        obj.id = id;
        localStorage.setItem('usuario', JSON.stringify(obj));
      }
    }
  } catch {
    // ignore
  }
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  localStorage.removeItem('usuarioId');
  localStorage.removeItem('user_id');
  localStorage.removeItem('user_name');
}
