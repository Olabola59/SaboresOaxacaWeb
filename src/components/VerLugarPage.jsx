import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, MapPin, Phone, Utensils } from 'lucide-react';
import api from '../api/axios';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function parseHorario(horario) {
  // En tu backend, Lugar.horario es String (JSON) guardado con ObjectMapper
  if (!horario) return [];
  try {
    const arr = typeof horario === 'string' ? JSON.parse(horario) : horario;
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function VerLugarPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [lugar, setLugar] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ origen del backend sin "/api" (uploads NO está bajo /api)
  const apiOrigin = useMemo(() => {
    const base = api?.defaults?.baseURL || 'http://localhost:8080/api';
    return base.replace(/\/api\/?$/, '');
  }, []);

  // ✅ resuelve "/uploads/..." a URL completa del backend
  const resolveUploadUrl = (maybePath) => {
    if (!maybePath) return '';
    if (/^https?:\/\//i.test(maybePath)) return maybePath;

    const str = String(maybePath);
    if (str.startsWith('/')) return `${apiOrigin}${str}`;
    return `${apiOrigin}/${str}`;
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await api.get(`/lugares/${id}`);
        setLugar(res.data);
      } catch (e) {
        console.error(e);
        alert('No se pudo cargar el establecimiento.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const horariosOrdenados = useMemo(() => {
    const hs = parseHorario(lugar?.horario);
    const map = new Map(hs.map((h) => [h.dia, h]));
    return DIAS.map((dia) => map.get(dia)).filter(Boolean);
  }, [lugar]);

  const precios = useMemo(() => {
    const plats = Array.isArray(lugar?.platillos) ? lugar.platillos : [];
    const nums = plats
      .map((p) => Number(p.precio))
      .filter((n) => !Number.isNaN(n) && n > 0);

    if (!nums.length) return null;

    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;

    return { min, max, avg, count: nums.length };
  }, [lugar]);

  const tipoNombre = lugar?.tipoLugar?.nombre || 'Sin tipo';

  if (loading) {
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={() => navigate(-1)} style={styles.backButton} type="button">
            <ArrowLeft size={22} />
          </button>
          <h1 style={styles.title}>Ver establecimiento</h1>
        </header>

        <div style={styles.center}>
          <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} />
          <div style={styles.muted}>Cargando...</div>
        </div>

        <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg)} }`}</style>
      </div>
    );
  }

  if (!lugar) return null;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton} type="button">
          <ArrowLeft size={22} />
        </button>
        <h1 style={styles.title}>Ver establecimiento</h1>
      </header>

      <div style={styles.content}>
        {/* Resumen */}
        <div style={styles.card}>
          <div style={styles.h1}>{lugar.nombre}</div>
          <div style={styles.badge}>{tipoNombre}</div>

          <div style={styles.rowInfo}>
            <MapPin size={16} />
            <div style={styles.text}>{lugar.direccion || 'Sin dirección'}</div>
          </div>

          {!!lugar.telefono && (
            <div style={styles.rowInfo}>
              <Phone size={16} />
              <div style={styles.text}>{lugar.telefono}</div>
            </div>
          )}

          {!!lugar.descripcion && <div style={styles.desc}>{lugar.descripcion}</div>}
        </div>

        {/* Horarios */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Horarios</div>
          {horariosOrdenados.length ? (
            <div style={styles.table}>
              {horariosOrdenados.map((h, idx) => (
                <div key={idx} style={styles.tableRow}>
                  <div style={styles.day}>{h.dia}</div>
                  <div style={styles.hours}>
                    {h.apertura || '--:--'} - {h.cierre || '--:--'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.muted}>No hay horarios registrados.</div>
          )}
        </div>

        {/* Precios */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Precios</div>
          {precios ? (
            <>
              <div style={styles.priceBig}>
                ${precios.min.toFixed(0)} – ${precios.max.toFixed(0)} MXN
              </div>
              <div style={styles.muted}>
                Basado en {precios.count} platillo(s). Promedio aprox: ${precios.avg.toFixed(0)} MXN
              </div>
            </>
          ) : (
            <div style={styles.muted}>No hay precios registrados todavía (agrega platillos con precio).</div>
          )}
        </div>

        {/* Platillos */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Platillos</div>

          {Array.isArray(lugar.platillos) && lugar.platillos.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lugar.platillos.map((p) => (
                <div key={p.id} style={styles.platilloCard}>
                  {/* ✅ FOTO DEL PLATILLO (si existe) */}
                  {p.foto ? (
                    <div style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 10 }}>
                      <img
                        src={resolveUploadUrl(p.foto)}
                        alt={`Foto de ${p.nombre}`}
                        style={{
                          width: '100%',
                          height: 180,
                          objectFit: 'cover',
                          display: 'block',
                        }}
                        onError={(e) => {
                          // si falla la carga, escondemos la imagen para que no rompa el diseño
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  ) : null}

                  <div style={styles.platilloTop}>
                    <div style={styles.platilloName}>
                      <Utensils size={16} /> {p.nombre}
                    </div>

                    {p.precio != null && p.precio !== '' && (
                      <div style={styles.priceTag}>${Number(p.precio).toFixed(0)}</div>
                    )}
                  </div>

                  {!!p.descripcion && <div style={styles.muted}>{p.descripcion}</div>}
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.muted}>Aún no hay platillos.</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#FFF5E1' },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '16px 20px',
    backgroundColor: '#FFF',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(244,163,0,0.1)',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  title: { margin: 0, fontSize: 18, fontWeight: 'bold', color: '#5D2E1A' },
  content: {
    maxWidth: 820,
    margin: '0 auto',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },

  card: {
    backgroundColor: '#FFF',
    border: '1px solid rgba(93,46,26,0.12)',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },

  h1: { fontSize: 20, fontWeight: 900, color: '#5D2E1A' },
  badge: {
    alignSelf: 'flex-start',
    padding: '6px 10px',
    borderRadius: 999,
    backgroundColor: 'rgba(244,163,0,0.12)',
    border: '1px solid rgba(244,163,0,0.35)',
    fontWeight: 800,
    color: '#5D2E1A',
    fontSize: 12,
  },

  rowInfo: { display: 'flex', gap: 8, alignItems: 'center', color: '#5D2E1A' },
  text: { fontSize: 14, fontWeight: 700 },
  desc: { fontSize: 14, color: 'rgba(93,46,26,0.85)', lineHeight: 1.4 },

  cardTitle: { fontSize: 16, fontWeight: 900, color: '#5D2E1A' },
  muted: { fontSize: 13, color: 'rgba(93,46,26,0.7)', lineHeight: 1.35 },

  table: { display: 'flex', flexDirection: 'column', gap: 8 },
  tableRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid rgba(93,46,26,0.12)',
    backgroundColor: 'rgba(255,245,225,0.55)',
  },
  day: { fontWeight: 900, color: '#5D2E1A' },
  hours: { fontWeight: 800, color: 'rgba(93,46,26,0.85)' },

  priceBig: { fontSize: 22, fontWeight: 900, color: '#5D2E1A' },

  platilloCard: {
    borderRadius: 14,
    border: '1px solid rgba(93,46,26,0.12)',
    backgroundColor: 'rgba(255,245,225,0.55)',
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  platilloTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  platilloName: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, color: '#5D2E1A' },
  priceTag: {
    padding: '6px 10px',
    borderRadius: 999,
    backgroundColor: 'rgba(244,163,0,0.18)',
    border: '1px solid rgba(244,163,0,0.35)',
    fontWeight: 900,
    color: '#5D2E1A',
    fontSize: 12,
  },

  center: { padding: 30, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' },
};
