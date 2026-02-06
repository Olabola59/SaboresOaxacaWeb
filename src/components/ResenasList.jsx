import { useState, useEffect, useMemo } from 'react';
import { Star, RefreshCw, Trash2, MessageCircle, ThumbsUp } from 'lucide-react';
import ResenaService from '../services/ResenaService';
import ResenaLikeService from '../services/ResenaLikeService';
import { getUserId } from '../utils/authStorage';
import api from '../api/axios';

const ResenasList = ({ platilloId, platilloNombre }) => {
  const [resenas, setResenas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [promedioCalificacion, setPromedioCalificacion] = useState(0.0);
  const [totalResenas, setTotalResenas] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);

  // likesByResenaId: { [id]: { total, likedByMe, isLoading } }
  const [likesByResenaId, setLikesByResenaId] = useState({});

  // ✅ origen del backend sin "/api" (uploads NO están bajo /api)
  const apiOrigin = useMemo(() => {
    const base = api?.defaults?.baseURL || 'http://localhost:8080/api';
    return base.replace(/\/api\/?$/, '');
  }, []);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platilloId]);

  const loadLikesForResenas = async (resenasList, userId) => {
    const ids = (resenasList || []).map((r) => r.id).filter(Boolean);

    const initial = {};
    ids.forEach((id) => {
      initial[id] = { total: 0, likedByMe: false, isLoading: true };
    });
    setLikesByResenaId(initial);

    try {
      const results = await Promise.all(
        ids.map(async (id) => {
          const data = await ResenaLikeService.getLikes(id, userId);
          return { id, ...data };
        })
      );

      const next = {};
      results.forEach((r) => {
        next[r.id] = { total: Number(r.total) || 0, likedByMe: !!r.likedByMe, isLoading: false };
      });

      setLikesByResenaId((prev) => ({ ...prev, ...next }));
    } catch (e) {
      console.error('Error al cargar likes:', e);
      setLikesByResenaId((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = { ...(next[id] || {}), isLoading: false };
        });
        return next;
      });
    }
  };

  const loadData = async () => {
    setIsLoading(true);

    try {
      const userId = getUserId();
      setCurrentUserId(userId);

      const resenasData = await ResenaService.getResenasPorPlatillo(platilloId);
      const promedio = await ResenaService.getPromedioCalificacion(platilloId);
      const cantidad = await ResenaService.getCantidadResenas(platilloId);

      const list = Array.isArray(resenasData) ? resenasData : [];
      setResenas(list);
      setPromedioCalificacion(Number(promedio) || 0.0);
      setTotalResenas(Number(cantidad) || 0);

      await loadLikesForResenas(list, userId);
    } catch (error) {
      console.error('Error al cargar reseñas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarResena = async (resenaId) => {
    const confirmed = window.confirm('¿Estás seguro de que deseas eliminar esta reseña?');

    if (confirmed) {
      const success = await ResenaService.eliminarResena(resenaId);

      if (success) {
        alert('Reseña eliminada exitosamente');
        loadData();
      } else {
        alert('Error al eliminar la reseña');
      }
    }
  };

  const toggleLike = async (resenaId) => {
    if (!currentUserId) {
      alert('Inicia sesión para dar like a una reseña.');
      return;
    }

    setLikesByResenaId((prev) => {
      const curr = prev[resenaId] || { total: 0, likedByMe: false, isLoading: false };
      const nextLiked = !curr.likedByMe;
      const nextTotal = Math.max(0, (Number(curr.total) || 0) + (nextLiked ? 1 : -1));
      return {
        ...prev,
        [resenaId]: { ...curr, likedByMe: nextLiked, total: nextTotal, isLoading: true },
      };
    });

    try {
      const data = await ResenaLikeService.toggleLike(resenaId, currentUserId);
      setLikesByResenaId((prev) => ({
        ...prev,
        [resenaId]: { total: Number(data.total) || 0, likedByMe: !!data.likedByMe, isLoading: false },
      }));
    } catch (e) {
      setLikesByResenaId((prev) => {
        const curr = prev[resenaId] || { total: 0, likedByMe: false, isLoading: false };
        return { ...prev, [resenaId]: { ...curr, isLoading: false } };
      });

      const data = await ResenaLikeService.getLikes(resenaId, currentUserId);
      setLikesByResenaId((prev) => ({
        ...prev,
        [resenaId]: { total: Number(data.total) || 0, likedByMe: !!data.likedByMe, isLoading: false },
      }));
    }
  };

  const toDate = (fecha) => {
    if (!fecha) return null;

    if (typeof fecha === 'string' || typeof fecha === 'number') {
      const d = new Date(fecha);
      return Number.isNaN(d.getTime()) ? null : d;
    }

    if (Array.isArray(fecha)) {
      const [y, m, d, hh = 0, mm = 0, ss = 0] = fecha;
      if (!y || !m || !d) return null;
      const dt = new Date(y, m - 1, d, hh, mm, ss);
      return Number.isNaN(dt.getTime()) ? null : dt;
    }

    if (typeof fecha === 'object') {
      const y = fecha.year ?? fecha.ano ?? fecha.anio;
      const m = fecha.month ?? fecha.mes;
      const d = fecha.day ?? fecha.dia ?? fecha.dayOfMonth;
      const hh = fecha.hour ?? 0;
      const mm = fecha.minute ?? 0;
      const ss = fecha.second ?? 0;
      if (!y || !m || !d) return null;
      const dt = new Date(y, m - 1, d, hh, mm, ss);
      return Number.isNaN(dt.getTime()) ? null : dt;
    }

    return null;
  };

  const formatearFecha = (fecha) => {
    const dateTime = toDate(fecha);
    if (!dateTime) return 'Fecha no disponible';

    try {
      return dateTime.toLocaleString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Fecha no disponible';
    }
  };

  // ✅ construir URL completa para imagen/video
  const getMediaInfo = (resena) => {
    const url = resena?.mediaUrl || resena?.foto || null;
    if (!url) return null;

    const fullUrl = url.startsWith('http') ? url : `${apiOrigin}${url}`;

    // prioriza mediaTipo; si no, infiere por extensión
    const t = (resena?.mediaTipo || '').toUpperCase();
    if (t === 'VIDEO') return { type: 'video', src: fullUrl };
    if (t === 'IMAGE') return { type: 'image', src: fullUrl };

    // inferencia
    const lower = String(fullUrl).toLowerCase();
    if (lower.match(/\.(mp4|webm|ogg)(\?.*)?$/)) return { type: 'video', src: fullUrl };
    return { type: 'image', src: fullUrl };
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Reseñas - {platilloNombre}</h1>
        </div>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Cargando reseñas...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Reseñas - {platilloNombre}</h1>
        <button style={styles.refreshButton} onClick={loadData}>
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Resumen Card */}
      <div style={styles.resumenCard}>
        <div style={styles.statColumn}>
          <Star size={32} color="#FFF" fill="#FFF" />
          <div style={styles.statValue}>{Number(promedioCalificacion).toFixed(1)}</div>
          <div style={styles.statLabel}>Promedio</div>
        </div>
        <div style={styles.divider}></div>
        <div style={styles.statColumn}>
          <MessageCircle size={32} color="#FFF" />
          <div style={styles.statValue}>{totalResenas}</div>
          <div style={styles.statLabel}>Reseñas</div>
        </div>
      </div>

      {/* Lista de Reseñas */}
      <div style={styles.content}>
        {resenas.length === 0 ? (
          <div style={styles.emptyState}>
            <MessageCircle size={80} color="#F4A30080" />
            <h2 style={styles.emptyTitle}>No hay reseñas todavía</h2>
            <p style={styles.emptySubtitle}>¡Sé el primero en dejar una reseña!</p>
          </div>
        ) : (
          <div style={styles.resenasList}>
            {resenas.map((resena) => {
              const esPropia = currentUserId && Number(resena.usuarioId) === Number(currentUserId);
              const likeInfo = likesByResenaId[resena.id] || { total: 0, likedByMe: false, isLoading: false };

              const media = getMediaInfo(resena);

              return (
                <div key={resena.id} style={styles.resenaCard}>
                  <div style={styles.resenaHeader}>
                    <div style={styles.userInfo}>
                      <div style={styles.userAvatar}>U{resena.usuarioId}</div>
                      <div>
                        <div style={styles.userName}>Usuario {resena.usuarioId}</div>
                        <div style={styles.fechaTexto}>{formatearFecha(resena.fechaCreacion)}</div>
                      </div>
                    </div>

                    <div style={styles.rightActions}>
                      {/* Like */}
                      <button
                        style={{
                          ...styles.likeButton,
                          ...(likeInfo.likedByMe ? styles.likeButtonActive : {}),
                          ...(likeInfo.isLoading ? styles.likeButtonLoading : {}),
                        }}
                        onClick={() => toggleLike(resena.id)}
                        title={currentUserId ? 'Dar/Quitar like' : 'Inicia sesión para dar like'}
                        aria-label="Like"
                      >
                        <ThumbsUp
                          size={18}
                          color={likeInfo.likedByMe ? '#FFF' : '#F4A300'}
                          fill={likeInfo.likedByMe ? '#F4A300' : 'transparent'}
                        />
                        <span style={styles.likeCount}>{Number(likeInfo.total) || 0}</span>
                      </button>

                      {/* Delete si es propia */}
                      {esPropia && (
                        <button style={styles.deleteButton} onClick={() => eliminarResena(resena.id)} title="Eliminar">
                          <Trash2 size={20} color="#B83227" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((starIndex) => {
                      const filled = starIndex <= Number(resena.calificacion || 0);
                      return (
                        <Star
                          key={starIndex}
                          size={20}
                          color="#F4A300"
                          fill={filled ? '#F4A300' : 'transparent'}
                        />
                      );
                    })}
                  </div>

                  {/* ✅ MEDIA */}
                  {media ? (
                    <div style={styles.mediaWrap}>
                      {media.type === 'image' ? (
                        <img
                          src={media.src}
                          alt="media reseña"
                          style={styles.mediaImg}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <video
                          src={media.src}
                          controls
                          style={styles.mediaVideo}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                  ) : null}

                  {resena.comentario && String(resena.comentario).trim() !== '' && (
                    <div style={styles.comentarioBox}>
                      <p style={styles.comentarioTexto}>{resena.comentario}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Estilos
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#FFF5E1',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    backgroundColor: '#F4A300',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  refreshButton: {
    backgroundColor: 'transparent',
    border: '2px solid #FFF',
    borderRadius: 12,
    padding: 10,
    cursor: 'pointer',
    color: '#FFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 16,
  },
  spinner: {
    width: 60,
    height: 60,
    border: '4px solid #F4A300',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  resumenCard: {
    margin: 16,
    padding: 20,
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    borderRadius: 20,
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(244,163,0,0.4)',
  },
  statColumn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 500,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5D2E1A',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#5D2E1AB3',
  },
  resenasList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  resenaCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
  },
  resenaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    backgroundColor: '#F4A300',
    color: '#FFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#5D2E1A',
    marginBottom: 4,
  },
  fechaTexto: {
    fontSize: 12,
    color: '#5D2E1A99',
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: 8,
  },
  starsRow: {
    display: 'flex',
    gap: 4,
    marginBottom: 12,
  },
  comentarioBox: {
    padding: 12,
    backgroundColor: '#FFF5E1',
    borderRadius: 12,
  },
  comentarioTexto: {
    fontSize: 14,
    color: '#5D2E1ACC',
    lineHeight: 1.5,
    margin: 0,
  },

  // ✅ Media
  mediaWrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#00000010',
    marginBottom: 12,
  },
  mediaImg: {
    width: '100%',
    height: 'auto',
    display: 'block',
    maxHeight: 420,
    objectFit: 'cover',
  },
  mediaVideo: {
    width: '100%',
    display: 'block',
    maxHeight: 420,
    backgroundColor: '#000',
  },

  // Like button styles
  likeButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    border: '2px solid #F4A300',
    backgroundColor: '#FFF',
    borderRadius: 999,
    padding: '6px 10px',
    cursor: 'pointer',
  },
  likeButtonActive: {
    backgroundColor: '#F4A300',
  },
  likeButtonLoading: {
    opacity: 0.75,
  },
  likeCount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#5D2E1A',
  },
};

export default ResenasList;

