import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

/**
 * Avatar del usuario (foto si existe; si no, inicial).
 *
 * Fuente de datos:
 *   GET /usuarios/{userId}/perfil  ->  { usuario: { foto: "/uploads/..." } }
 *
 * Cache:
 *   localStorage: user_foto_<id> = urlCompleta
 */
export default function UserAvatar({ userId, userName, onClick, style }) {
  const [fotoUrl, setFotoUrl] = useState(null);

  const letra = useMemo(() => {
    const n = userName || 'Usuario';
    return n?.charAt(0)?.toUpperCase() || 'U';
  }, [userName]);

  const serverBase = useMemo(() => {
    // api.defaults.baseURL suele ser: http://host:puerto/api
    const base = api.defaults.baseURL || '';
    return base.endsWith('/api') ? base.slice(0, -4) : base;
  }, []);

  useEffect(() => {
    if (!userId) return;

    const cacheKey = `user_foto_${userId}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) setFotoUrl(cached);

    let cancelled = false;

    (async () => {
      try {
        const res = await api.get(`/usuarios/${userId}/perfil`);
        const fotoPath = res.data?.usuario?.foto;

        if (!fotoPath) {
          if (!cancelled) {
            setFotoUrl(null);
            localStorage.removeItem(cacheKey);
          }
          return;
        }

        // Si el backend devuelve ruta relativa (/uploads/...), la volvemos absoluta
        const full = fotoPath.startsWith('http') ? fotoPath : `${serverBase}${fotoPath}`;

        if (!cancelled) {
          setFotoUrl(full);
          localStorage.setItem(cacheKey, full);
        }
      } catch (e) {
        // Si falla, deja el fallback con letra
        console.error('No se pudo cargar la foto del usuario:', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, serverBase]);

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...style,
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-label="Abrir perfil"
      title="Ver perfil"
    >
      {fotoUrl ? (
        <img
          src={fotoUrl}
          alt="Foto de perfil"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setFotoUrl(null)}
        />
      ) : (
        <span>{letra}</span>
      )}
    </button>
  );
}
