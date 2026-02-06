import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { authService } from '../services/authService';
import UserAvatar from './UserAvatar';

import {
  Home, Search, Edit, Heart, Map, Camera,
  Star, Share2, MapPin,
  Info, ArrowRight, CheckCircle, AlertCircle,
  UtensilsCrossed, MessageSquare, Phone, Clock, Lightbulb,
  ThumbsUp
} from 'lucide-react';


// ====== MAPS HELPERS (pegar arriba del HomePage) ======
const parseCoord = (value, type = 'lng') => {
  if (value === null || value === undefined) return NaN;

  let n = Number(value);
  if (!Number.isFinite(n)) return NaN;

  const limit = type === 'lat' ? 90 : 180;
  if (Math.abs(n) <= limit) return n;

  // Caso típico: -968640502 -> -96.8640502 (microgrados)
  const micro = n / 1e7;
  if (Math.abs(micro) <= limit) return micro;

  // Fallback: divide entre 10 hasta que quede en rango
  let tmp = n;
  for (let i = 0; i < 12 && Math.abs(tmp) > limit; i++) tmp = tmp / 10;
  return Math.abs(tmp) <= limit ? tmp : NaN;
};

const openExternal = (url) => {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
};
// ====== /MAPS HELPERS ======



// ====== MEDIA HELPERS (para reseñas con imagen/video) ======
  const apiOrigin = (api?.defaults?.baseURL || 'http://localhost:8080/api').replace(/\/api\/?$/, '');

  const getMediaInfo = (resena) => {
    const url = resena?.mediaUrl || resena?.media_url || null;
    if (!url) return null;

    const fullUrl = url.startsWith('http') ? url : `${apiOrigin}${url}`;
    const tipo = String(resena?.mediaTipo || resena?.media_tipo || '').toUpperCase();

    if (tipo === 'VIDEO') return { type: 'video', src: fullUrl };
    if (tipo === 'IMAGE') return { type: 'image', src: fullUrl };

    // fallback por extensión
    const lower = fullUrl.toLowerCase();
    if (lower.match(/\.(mp4|webm|ogg)(\?.*)?$/)) return { type: 'video', src: fullUrl };
    return { type: 'image', src: fullUrl };
  };
// ====== /MEDIA HELPERS ======

// ====== PLATILLO FOTO HELPERS ======
  const resolveUploadUrl = (maybePath) => {
    if (!maybePath) return '';
    if (/^https?:\/\//i.test(maybePath)) return maybePath;

    const str = String(maybePath);
    // backend origin sin /api ya lo tienes en apiOrigin
    if (str.startsWith('/')) return `${apiOrigin}${str}`;
    return `${apiOrigin}/${str}`;
  };
// ====== /PLATILLO FOTO HELPERS ======



const HomePage = () => {
  const navigate = useNavigate();

  const [userName, setUserName] = useState('Usuario');
  const [userId, setUserId] = useState(null);

  const [platillos, setPlatillos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedPlatillo, setSelectedPlatillo] = useState(null);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resolveUser = () => {
    // 1) Preferente: authService (usuario + token)
    const u = authService.getCurrentUser();
    if (u?.id) {
      return { id: Number(u.id), nombre: u.nombre || 'Usuario' };
    }

    // 2) Fallback: compatibilidad con claves antiguas
    //const storedUserId = localStorage.getItem('user_id');
    //const storedUserName = localStorage.getItem('user_name');
    const usuario = authService.getCurrentUser();
    const storedUserId = usuario?.id || localStorage.getItem('usuarioId') || localStorage.getItem('user_id');
    const storedUserName = usuario?.nombre || localStorage.getItem('user_name') || 'Usuario';

    if (storedUserId) {
      return { id: Number(storedUserId), nombre: storedUserName || 'Usuario' };
    }

    return null;
  };

  const loadData = async () => {
    console.log('🔵 Cargando datos HomePage...');
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const u = resolveUser();

      if (!u?.id) {
        setIsLoading(false);
        // si no hay usuario, directo a login
        navigate('/login');
        return;
      }

      setUserId(u.id);
      setUserName(u.nombre);

      console.log('🔵 Usuario ID:', u.id);
      console.log('🔵 Usuario Nombre:', u.nombre);

      console.log('🔵 Obteniendo platillos recomendados para usuario:', u.id);

      const res = await api.get(`/platillos/recomendados/${u.id}`);
      const platillosData = Array.isArray(res.data) ? res.data : [];

      console.log('✅ Platillos obtenidos:', platillosData.length);

      setPlatillos(platillosData);
      setIsLoading(false);
    } catch (error) {
      console.error('🔴 Error en loadData:', error);

      // si se vence token / 401, manda login
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        localStorage.clear();
        navigate('/login');
        return;
      }

      setErrorMessage('Error al cargar datos: ' + (error?.message || 'Desconocido'));
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    const confirmed = window.confirm('¿Estás seguro que deseas cerrar sesión?');
    if (confirmed) {
      localStorage.clear();
      navigate('/login');
    }
  };

  if (errorMessage && !isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.errorState}>
          <AlertCircle size={80} color="#B83227" />
          <h2>Error al cargar</h2>
          <p>{errorMessage}</p>
          <button onClick={loadData} style={styles.retryButton}>
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingState}>
          <div style={styles.spinner}></div>
          <p>Cargando sabores personalizados...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.appIcon}>🌮</div>
          <div>
            <h1 style={styles.appTitle}>Sabor Oaxaca</h1>
            <p style={styles.appSubtitle}>Tu guía gastronómica</p>
          </div>
        </div>
        {/*<button style={styles.userAvatar} onClick={handleLogout}>
        <button style={styles.userAvatar} onClick={() => navigate('/perfil')}>
          {userName?.charAt(0)?.toUpperCase() || 'U'}
        </button>*/}
        <UserAvatar
          userId={userId}
          userName={userName}
          onClick={() => navigate('/perfil')}
          style={styles.userAvatar}
        />

      </header>

      {/* Content */}
      <main style={styles.content}>
        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <h2>¡Hola, {userName}!</h2>
          <p>{platillos.length} platillos disponibles</p>
        </div>

        <h3 style={styles.sectionTitle}>Platillos Recomendados 🍽️</h3>

        {platillos.length === 0 ? (
          <div style={styles.emptyState}>
            <UtensilsCrossed size={64} color="#F4A300" />
            <p>No hay platillos disponibles</p>
          </div>
        ) : (
          <div style={styles.platillosGrid}>
            {platillos.map((platillo) => (
              <PlatilloCard
                key={platillo.id}
                platillo={platillo}
                onClick={() => setSelectedPlatillo(platillo)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav style={styles.bottomNav}>
        <NavItem icon={Home} label="Inicio" active />
        <NavItem icon={Search} label="Buscar" onClick={() => navigate('/search')} />
        <NavItem icon={Edit} label="Crear" onClick={() => navigate('/crear')} />
        <NavItem icon={Heart} label="Favoritos" onClick={() => navigate('/favoritos')} />
        <NavItem icon={Map} label="Mapa" onClick={() => navigate('/map')} />
        <NavItem icon={Camera} label="Cámara" onClick={() => navigate('/camera')} />
      </nav>

      {/* Modal */}
      {selectedPlatillo && (
        <DishDetailsModal
          platillo={selectedPlatillo}
          userId={userId}
          onClose={() => setSelectedPlatillo(null)}
        />
      )}
    </div>
  );
};

// ==================== COMPONENTES ====================

const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    style={{
      ...styles.navItem,
      ...(active ? styles.navItemActive : {})
    }}
    onClick={onClick}
  >
    <Icon size={26} color={active ? '#FFF' : '#5D2E1A'} />
    <span style={active ? { color: '#FFF' } : {}}>{label}</span>
  </button>
);

const PlatilloCard = ({ platillo, onClick }) => {
  const categoria = platillo.categoria || 'Tradicional';

  return (
    <div style={styles.platilloCard} onClick={onClick}>
      <div style={styles.platilloHeader}>
        <div style={styles.platilloEmoji}>🍽️</div>
        <div style={styles.platilloInfo}>
          <h4 style={styles.platilloName}>{platillo.nombre}</h4>
          <span style={styles.platilloBadge}>{categoria}</span>
        </div>
      </div>

      <p style={styles.platilloDescription}>
        {platillo.descripcion || 'Delicioso platillo de la gastronomía oaxaqueña'}
      </p>

      <div style={styles.platilloFooter}>
        <div style={styles.platilloPrice}>
          💵 ${Number(platillo.precio || 0).toFixed(0)} MXN
        </div>
        <button style={styles.verMasButton}>
          Ver más
          <ArrowRight size={16} style={{ marginLeft: 8 }} />
        </button>
      </div>
    </div>
  );
};

// ==================== MODAL ====================

//const DishDetailsModal = ({ platillo, userId, onClose }) => {
  //const [isFavorite, setIsFavorite] = useState(false);
const DishDetailsModal = ({ platillo, userId, onClose }) => {
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);

  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [hasReviewed, setHasReviewed] = useState(false);

  const [reseñas, setReseñas] = useState([]);
  const [isLoadingReseñas, setIsLoadingReseñas] = useState(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [usuarios, setUsuarios] = useState({});
  const [likesByResenaId, setLikesByResenaId] = useState({});


  useEffect(() => {
    if (!userId) return;
    checkIfFavorite();
    cargarReseñas();
    verificarSiYaReseño();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarUsuario = async (usuarioId) => {
    if (!usuarioId) return { nombre: 'Usuario' };
    if (usuarios[usuarioId]) return usuarios[usuarioId];

    try {
      const res = await api.get(`/usuarios/${usuarioId}`);
      const usuario = res.data || { nombre: 'Usuario' };
      setUsuarios(prev => ({ ...prev, [usuarioId]: usuario }));
      return usuario;
    } catch (e) {
      console.error('Error cargando usuario:', e);
      return { nombre: 'Usuario' };
    }
  };

  const cargarReseñas = async () => {
    try {
      setIsLoadingReseñas(true);
      const res = await api.get(`/resenas/platillo/${platillo.id}`);
      const data = Array.isArray(res.data) ? res.data : [];

      const reseñasConUsuarios = await Promise.all(
        data.map(async (resena) => {
          const usuario = await cargarUsuario(resena.usuarioId);
          return { ...resena, usuario };
        })
      );

      setReseñas(reseñasConUsuarios);
      await cargarLikesDeReseñas(reseñasConUsuarios);
    } catch (e) {
      console.error('🔴 Error cargando reseñas:', e);
      setReseñas([]);
    } finally {
      setIsLoadingReseñas(false);
    }
  };
  
//-------------------------------------------//

  const cargarLikesDeReseñas = async (listaReseñas) => {
    try {
      const ids = (listaReseñas || []).map(r => r.id).filter(Boolean);
      if (ids.length === 0) return;

      const results = await Promise.all(
        ids.map(async (id) => {
          const res = await api.get(`/resenas/${id}/likes`, {
            params: userId ? { usuarioId: userId } : {}
          });
          return { id, ...res.data }; // { total, likedByMe }
        })
      );

      const next = {};
      results.forEach(r => {
        next[r.id] = {
          total: Number(r.total) || 0,
          likedByMe: !!r.likedByMe
        };
      });

      setLikesByResenaId(next);
    } catch (e) {
      console.error('Error cargando likes:', e);
    }
  };

  const toggleLikeReseña = async (resenaId) => {
    if (!userId) {
      alert('Inicia sesión para dar like.');
      return;
    }

    // Optimistic UI
    setLikesByResenaId(prev => {
      const curr = prev[resenaId] || { total: 0, likedByMe: false };
      const nextLiked = !curr.likedByMe;
      const nextTotal = Math.max(0, (Number(curr.total) || 0) + (nextLiked ? 1 : -1));
      return { ...prev, [resenaId]: { total: nextTotal, likedByMe: nextLiked } };
    });

    try {
      const res = await api.post(`/resenas/${resenaId}/likes`, null, {
        params: { usuarioId: userId }
      });

      setLikesByResenaId(prev => ({
        ...prev,
        [resenaId]: {
          total: Number(res.data?.total) || 0,
          likedByMe: !!res.data?.likedByMe
        }
      }));
    } catch (e) {
      console.error('Error toggle like:', e);
      // recarga real si falla
      try {
        const r = await api.get(`/resenas/${resenaId}/likes`, { params: { usuarioId: userId } });
        setLikesByResenaId(prev => ({
          ...prev,
          [resenaId]: {
            total: Number(r.data?.total) || 0,
            likedByMe: !!r.data?.likedByMe
          }
        }));
      } catch {}
    }
  };

//-------------------------------------------//
  const verificarSiYaReseño = async () => {
    try {
      const res = await api.get(`/resenas/usuario/${userId}/platillo/${platillo.id}/existe`);
      const tieneResena = !!res.data;

      if (tieneResena) {
        const resUsuario = await api.get(`/resenas/usuario/${userId}`);
        const resenasUsuario = Array.isArray(resUsuario.data) ? resUsuario.data : [];
        const resenaActual = resenasUsuario.find(r => r.platillo?.id === platillo.id);

        if (resenaActual) {
          setHasReviewed(true);
          setUserRating(resenaActual.calificacion || 0);
          setReviewText(resenaActual.comentario || '');
        }
      }
    } catch (error) {
      // ya no nos importa este check (permitimos múltiples reseñas)
      console.log('Check de reseña ignorado (múltiples reseñas permitidas).');
      return false;
    }

  };

  const checkIfFavorite = async () => {
    try {
      const res = await api.get(`/favoritos/usuario/${userId}/platillo/${platillo.id}`);
      const data = res.data;

      let isFav = false;
      if (typeof data === 'boolean') isFav = data;
      else if (data && typeof data === 'object') isFav = data.esFavorito || data.isFavorite || data.favorito || false;

      setIsFavorite(!!isFav);
    } catch (e) {
      console.error('Error verificando favorito:', e);
    }
  };

  const toggleFavorite = async () => {
    if (!userId) return;
    if (isLoadingFavorite) return;

    setIsLoadingFavorite(true);
    try {
      if (isFavorite) {
        await api.delete(`/favoritos/${userId}/${platillo.id}`);
        setIsFavorite(false);
        alert('Eliminado de favoritos');
      } else {
        await api.post('/favoritos', { usuarioId: userId, platilloId: platillo.id });
        setIsFavorite(true);
        alert('Agregado a favoritos');
      }
    } catch (e) {
      console.error('Error favorito:', e);
      alert('Error al actualizar favorito');
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  const handleRatingClick = (rating) => {
    if (!hasReviewed) setUserRating(rating);
  };

  const handleSubmitReview = async () => {
    if (!userId) return;

    if (userRating === 0) {
      alert('Por favor selecciona una calificación');
      return;
    }
    if (!reviewText.trim()) {
      alert('Por favor escribe un comentario');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const resenaData = {
        usuarioId: userId,
        platilloId: platillo.id,
        calificacion: userRating,
        comentario: reviewText.trim()
      };

      await api.post('/resenas', resenaData);

      setHasReviewed(true);
      alert(`¡Gracias por tu reseña de ${userRating} estrellas!`);
      await cargarReseñas();
    } catch (e) {
      console.error('❌ Error enviando reseña:', e);
      alert('Error al enviar la reseña. Por favor intenta de nuevo.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  /*const openMaps = () => {
    window.open('https://www.google.com/maps/dir/?api=1&destination=17.0654,-96.7236', '_blank');
  };*/


// Guarda un "lugar" usable aunque platillo.lugar no venga en el JSON
const [lugarSeguro, setLugarSeguro] = useState(platillo?.lugar ?? null);


// Horario viene como string JSON en backend (Lugar.horario)
const parseHorario = (horario) => {
  if (!horario) return [];
  try {
    const arr = typeof horario === 'string' ? JSON.parse(horario) : horario;
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
};

const rangoPreciosLugar = (lugarObj) => {
  const plats = Array.isArray(lugarObj?.platillos) ? lugarObj.platillos : [];
  const nums = plats
    .map((p) => Number(p.precio))
    .filter((n) => !Number.isNaN(n) && n > 0);

  if (!nums.length) return null;
  return { min: Math.min(...nums), max: Math.max(...nums), count: nums.length };
};




// intenta deducir el id del lugar desde varias propiedades comunes
const getLugarId = () =>
  platillo?.lugarId ??
  platillo?.idLugar ??
  platillo?.lugar?.id ??
  platillo?.lugar?.lugarId ??
  null;

// Si no viene platillo.lugar, lo pide al backend
useEffect(() => {
  const cargarLugar = async () => {
    if (platillo?.lugar) {
      setLugarSeguro(platillo.lugar);
      return;
    }

    const id = getLugarId();
    if (!id) return;

    try {
      const res = await api.get(`/lugares/${id}`);
      setLugarSeguro(res.data);
    } catch (e) {
      console.error('❌ No pude cargar lugar por id:', id, e);
    }
  };

  cargarLugar();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [platillo?.id]);




  const openMaps = () => {
  const fuente = lugarSeguro || platillo?.lugar;

  console.log('🧭 fuente lugar para maps:', fuente);
  console.log('🧭 platillo completo:', platillo);

  const lat = parseCoord(fuente?.latitud, 'lat');
  const lng = parseCoord(fuente?.longitud, 'lng');

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    alert('Este platillo no tiene coordenadas válidas del lugar.');
    return;
  }

  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  openExternal(url);
};




  const shareContent = () => {
    const text = `¡Mira este platillo delicioso! 🍽️\n\n${platillo.nombre}\n${platillo.descripcion || ''}\n\nPrecio: $${Number(platillo.precio || 0).toFixed(0)} MXN`;
    if (navigator.share) navigator.share({ title: platillo.nombre, text });
    else {
      navigator.clipboard.writeText(text);
      alert('Texto copiado al portapapeles');
    }
  };

  const promedio = reseñas.length > 0
    ? (reseñas.reduce((sum, r) => sum + (r.calificacion || 0), 0) / reseñas.length).toFixed(1)
    : null;

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHandle}></div>

        <div style={styles.modalScroll}>
          {/*<div style={styles.dishHeader}>
            <div style={styles.dishEmoji}>🍽️</div>
            <h2 style={styles.dishTitle}>{platillo.nombre}</h2>
            <span style={styles.dishBadge}>Auténtico de Oaxaca</span>
          </div>*/}


          <div style={styles.dishHeader}>
            {platillo?.foto ? (
              <div style={styles.dishPhotoWrap}>
                <img
                  src={resolveUploadUrl(platillo.foto)}
                  alt={`Foto de ${platillo.nombre}`}
                  style={styles.dishPhoto}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div style={styles.dishEmoji}>🍽️</div>
            )}

            <h2 style={styles.dishTitle}>{platillo.nombre}</h2>
            <span style={styles.dishBadge}>Auténtico de Oaxaca</span>
          </div>




          <div style={styles.placeCard}>
            <div style={styles.placeCardContent}>
              <span style={{ fontSize: 32 }}>🏪</span>
              <div style={{ flex: 1 }}>
                <p style={styles.placeLabel}>Disponible en</p>
                {/*<p style={styles.placeName}>{platillo?.lugar?.nombre || 'Restaurante / Lugar'}</p>*/}
                <p style={styles.placeName}>
                  {lugarSeguro?.nombre || platillo?.lugar?.nombre || 'Restaurante / Lugar'}
                </p>
              </div>
            </div>
          </div>
          

          {/* ====== NUEVO: Resumen del establecimiento (horarios + precios) ====== */}
          {lugarSeguro && (
            <div style={styles.sectionCard}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Home size={22} color="#F4A300" />
                <h3 style={styles.sectionTitleInline}>Establecimiento</h3>
              </div>

              {!!lugarSeguro?.direccion && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <MapPin size={18} color="#5D2E1A" />
                  <span style={{ color: '#5D2E1A', fontWeight: 700 }}>{lugarSeguro.direccion}</span>
                </div>
              )}

              {!!lugarSeguro?.telefono && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Phone size={18} color="#5D2E1A" />
                  <span style={{ color: '#5D2E1A', fontWeight: 700 }}>{lugarSeguro.telefono}</span>
                </div>
              )}

              {/* Horarios (vista rápida) */}
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Clock size={18} color="#5D2E1A" />
                  <span style={{ color: '#5D2E1A', fontWeight: 800 }}>Horarios</span>
                </div>

                {parseHorario(lugarSeguro?.horario).length ? (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {parseHorario(lugarSeguro.horario)
                      .slice(0, 3)
                      .map((h, idx) => (
                        <div key={idx} style={{ color: '#5D2E1A' }}>
                          <b>{h.dia}:</b> {h.apertura || '--:--'} - {h.cierre || '--:--'}
                        </div>
                      ))}
                    {parseHorario(lugarSeguro.horario).length > 3 && (
                      <div style={{ color: '#999', fontSize: 13 }}>(Ver más horarios en el establecimiento)</div>
                    )}
                  </div>
                ) : (
                  <div style={{ marginTop: 8, color: '#999' }}>Sin horarios registrados</div>
                )}
              </div>

              {/* Precios (rango del lugar con sus platillos) */}
              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <UtensilsCrossed size={18} color="#5D2E1A" />
                  <span style={{ color: '#5D2E1A', fontWeight: 800 }}>Precios del lugar</span>
                </div>

                {(() => {
                  const rp = rangoPreciosLugar(lugarSeguro);
                  if (!rp) return <div style={{ marginTop: 8, color: '#999' }}>Sin precios en platillos</div>;
                  return (
                    <div style={{ marginTop: 8, color: '#5D2E1A', fontWeight: 900 }}>
                      ${rp.min.toFixed(0)} – ${rp.max.toFixed(0)} MXN
                      <span style={{ color: '#999', fontWeight: 700 }}> · {rp.count} platillo(s)</span>
                    </div>
                  );
                })()}
              </div>

              <button
                style={{ ...styles.primaryButton, marginTop: 14 }}
                onClick={() => {
                  const idLugar = lugarSeguro?.id || getLugarId();
                  if (!idLugar) return alert('No se encontró el ID del establecimiento.');
                  onClose?.();
                  navigate(`/lugares/${idLugar}`);
                }}
              >
                Ver establecimiento completo
              </button>
            </div>
          )}


          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={{ fontSize: 28 }}>💵</span>
              <p style={styles.statLabel}>Precio</p>
              <p style={styles.statValue}>${Number(platillo.precio || 0).toFixed(0)} MXN</p>
            </div>
            <div style={styles.statCard}>
              <Star size={28} color="#F4A300" fill="#F4A300" />
              <p style={styles.statLabel}>Calificación</p>
              <p style={styles.statValue}>
                {promedio ? `${promedio} ⭐` : 'Sin calificaciones'}
              </p>
            </div>
          </div>

          <div style={styles.ratingSection}>
            <div style={styles.ratingSectionHeader}>
              <h3 style={styles.sectionTitleInline}>Calificar este platillo</h3>
              {hasReviewed && (
                <div style={styles.reviewedBadge}>
                  <CheckCircle size={16} color="#2E7D32" />
                  <span>Ya reseñado</span>
                </div>
              )}
            </div>

            <div style={styles.starsContainer}>
              {[1,2,3,4,5].map((star) => (
                <button
                  key={star}
                  style={{
                    ...styles.starButton,
                    cursor: hasReviewed ? 'not-allowed' : 'pointer',
                    opacity: hasReviewed ? 0.6 : 1
                  }}
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => !hasReviewed && setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  disabled={hasReviewed}
                >
                  <Star
                    size={40}
                    color={star <= (hoverRating || userRating) ? '#F4A300' : '#E0E0E0'}
                    fill={star <= (hoverRating || userRating) ? '#F4A300' : '#E0E0E0'}
                  />
                </button>
              ))}
            </div>
          </div>

          <div style={styles.reviewFormSection}>
            <h3 style={styles.sectionTitleInline}>Escribe tu reseña</h3>
            <textarea
              style={{
                ...styles.reviewTextarea,
                backgroundColor: hasReviewed ? '#F5F5F5' : '#FFF',
                color: hasReviewed ? '#999' : '#5D2E1A'
              }}
              placeholder={hasReviewed ? "Ya has escrito una reseña para este platillo" : "Comparte tu experiencia con este platillo..."}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              disabled={hasReviewed}
            />
            {!hasReviewed && (
              <button
                style={{
                  ...styles.primaryButton,
                  marginTop: 12,
                  opacity: isSubmittingReview ? 0.6 : 1
                }}
                onClick={handleSubmitReview}
                disabled={isSubmittingReview}
              >
                {isSubmittingReview ? 'Enviando...' : 'Publicar Reseña'}
              </button>
            )}
          </div>

          <div style={styles.sectionCard}>
            <div style={styles.reviewsHeader}>
              <h3 style={styles.sectionTitleInline}>Reseñas de usuarios</h3>
              <div style={styles.reviewCount}>{reseñas.length}</div>
            </div>

            {isLoadingReseñas ? (
              <div style={{ textAlign: 'center', padding: 20 }}>
                <div style={styles.spinner}></div>
                <p style={{ marginTop: 12, color: '#999' }}>Cargando reseñas...</p>
              </div>
            ) : reseñas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20 }}>
                <MessageSquare size={48} color="#E0E0E0" />
                <p style={{ marginTop: 12, color: '#999' }}>Aún no hay reseñas para este platillo</p>
                <p style={{ fontSize: 13, color: '#BBB' }}>¡Sé el primero en dejar una!</p>
              </div>
            ) : (
              reseñas.map((reseña) => (
                <div key={reseña.id} style={styles.userReviewCard}>
                  <div style={styles.userReviewHeader}>
                    <div style={styles.reviewUserAvatar}>

                      {reseña.usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={styles.userName}>{reseña.usuario?.nombre || 'Usuario'}</p>
                      <p style={styles.reviewDate}>{formatearFecha(reseña.fechaCreacion)}</p>
                    </div>
                  </div>
                  <div style={styles.reviewStarsRow}>
                    {[1,2,3,4,5].map((i) => (
                      <Star
                        key={i}
                        size={16}
                        color={i <= (reseña.calificacion || 0) ? '#F4A300' : '#E0E0E0'}
                        fill={i <= (reseña.calificacion || 0) ? '#F4A300' : '#E0E0E0'}
                      />
                    ))}
                  </div>

                  {/* ✅ Like aquí */}
                  <div style={styles.likeRow}>
                    <button
                      style={{
                        ...styles.likeButton,
                        ...(likesByResenaId[reseña.id]?.likedByMe ? styles.likeButtonActive : {})
                      }}
                      onClick={() => toggleLikeReseña(reseña.id)}
                      title={userId ? 'Dar/Quitar like' : 'Inicia sesión para dar like'}
                    >
                      <ThumbsUp
                        size={16}
                        color={likesByResenaId[reseña.id]?.likedByMe ? '#FFF' : '#F4A300'}
                        fill={likesByResenaId[reseña.id]?.likedByMe ? '#F4A300' : 'transparent'}
                      />
                      <span
                        style={{
                          ...styles.likeCount,
                          color: likesByResenaId[reseña.id]?.likedByMe ? '#FFF' : '#5D2E1A'
                        }}
                      >
                        {Number(likesByResenaId[reseña.id]?.total || 0)}
                      </span>
                    </button>
                  </div>


                  {(() => {
                    const media = getMediaInfo(reseña);
                    if (!media) return null;

                    return (
                      <div style={{ marginTop: 10, borderRadius: 14, overflow: 'hidden', background: '#00000010' }}>
                        {media.type === 'image' ? (
                          <img
                            src={media.src}
                            alt="media reseña"
                            style={{ width: '100%', display: 'block', maxHeight: 420, objectFit: 'cover' }}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        ) : (
                          <video
                            src={media.src}
                            controls
                            style={{ width: '100%', display: 'block', maxHeight: 420, background: '#000' }}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                      </div>
                    );
                  })()}

                  <p style={styles.userReviewText}>{reseña.comentario}</p>
                </div>
              ))
            )}
          </div>

          


          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Info size={24} color="#F4A300" />
              <h3 style={styles.sectionTitleInline}>Descripción</h3>
            </div>
            <p style={styles.descriptionText}>
              {platillo.descripcion || 'Descripción no disponible'}
            </p>
          </div>

          <div style={styles.actionButtons}>
            <button style={styles.primaryButton} onClick={openMaps}>
              <MapPin size={18} />
              Cómo llegar
            </button>
            <button
              style={styles.iconButton}
              onClick={toggleFavorite}
              disabled={isLoadingFavorite}
            >
              {isLoadingFavorite ? (
                <div style={styles.buttonSpinner}></div>
              ) : isFavorite ? (
                <Heart size={24} color="#B83227" fill="#B83227" />
              ) : (
                <Heart size={24} color="#B83227" />
              )}
            </button>
            <button style={styles.iconButton} onClick={shareContent}>
              <Share2 size={24} color="#F4A300" />
            </button>
          </div>

          {/* Lo demás visual lo puedes dejar igual (historia/ubicación/horario/tips) */}
          {/* ... */}
        </div>
      </div>
    </div>
  );
};

// ==================== AUX ====================

const formatearFecha = (fechaString) => {
  if (!fechaString) return 'Fecha desconocida';

  const fecha = new Date(fechaString);
  const ahora = new Date();
  const diferencia = ahora - fecha;

  const minutos = Math.floor(diferencia / 60000);
  const horas = Math.floor(diferencia / 3600000);
  const dias = Math.floor(diferencia / 86400000);

  if (minutos < 60) return `hace ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
  if (horas < 24) return `hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  if (dias < 7) return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
  if (dias < 30) {
    const semanas = Math.floor(dias / 7);
    return `hace ${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`;
  }
  return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
};




// ==================== ESTILOS ====================

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5E1, #FFE8CC, #FFFBF0)',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    backgroundColor: '#FFF',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  appIcon: {
    fontSize: 28,
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    padding: 10,
    borderRadius: 14,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: 0,
  },
  appSubtitle: {
    fontSize: 11,
    color: '#5D2E1A99',
    margin: 0,
  },
  userAvatar: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    border: '3px solid #FFF',
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingBottom: 100,
    overflowY: 'auto',
  },
  welcomeBanner: {
    background: 'linear-gradient(135deg, #F4A300, #FF8C00, #FFA726)',
    padding: 24,
    borderRadius: 24,
    color: '#FFF',
    marginBottom: 32,
    boxShadow: '0 10px 20px rgba(244,163,0,0.4)',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5D2E1A',
    marginBottom: 20,
  },
  sectionTitleInline: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: 0,
  },
  platillosGrid: {
    display: 'grid',
    gap: 20,
  },
  platilloCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 20,
    boxShadow: '0 8px 25px rgba(244,163,0,0.15)',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  platilloHeader: {
    display: 'flex',
    gap: 16,
    marginBottom: 16,
  },
  platilloEmoji: {
    fontSize: 32,
    backgroundColor: '#F4A30033',
    padding: 14,
    borderRadius: 16,
  },
  platilloInfo: {
    flex: 1,
  },
  platilloName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: '0 0 8px 0',
  },
  platilloBadge: {
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF',
    padding: '4px 10px',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: 'bold',
  },
  platilloDescription: {
    color: '#5D2E1AB3',
    fontSize: 14,
    lineHeight: 1.5,
    marginBottom: 20,
  },
  platilloFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  platilloPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  verMasButton: {
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF',
    border: 'none',
    padding: '12px 20px',
    borderRadius: 14,
    fontSize: 15,
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  bottomNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-around',
    padding: '12px 20px',
    backgroundColor: '#FFF5E1',
    boxShadow: '0 -5px 20px rgba(0,0,0,0.1)',
    zIndex: 100,
  },
  navItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: '8px 12px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 16,
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 500,
    color: '#5D2E1A',
  },
  navItemActive: {
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'flex-end',
    zIndex: 1000,
  },
  modalContent: {
    width: '100%',
    maxHeight: '90vh',
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHandle: {
    width: 50,
    height: 5,
    backgroundColor: '#ccc',
    borderRadius: 10,
    margin: '12px auto 20px',
  },
  modalScroll: {
    padding: '0 24px 32px',
    overflowY: 'scroll',
    overflowX: 'hidden',
    maxHeight: 'calc(90vh - 40px)',
    WebkitOverflowScrolling: 'touch',
  },
  dishHeader: {
    textAlign: 'center',
    marginBottom: 24,
  },
  dishEmoji: {
    fontSize: 50,
    marginBottom: 20,
  },
  dishTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#5D2E1A',
    marginBottom: 8,
  },
  dishBadge: {
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF',
    padding: '8px 16px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 'bold',
    display: 'inline-block',
  },
  placeCard: {
    background: 'linear-gradient(135deg, rgba(244,163,0,0.1), rgba(255,140,0,0.05))',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    border: '1px solid rgba(244,163,0,0.3)',
  },
  placeCardContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  placeLabel: {
    fontSize: 12,
    color: '#5D2E1A99',
    fontWeight: 600,
    margin: '0 0 4px 0',
  },
  placeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: 0,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    padding: 16,
    backgroundColor: '#FFF9E6',
    borderRadius: 16,
    textAlign: 'center',
    border: '1px solid rgba(244,163,0,0.2)',
  },
  statLabel: {
    fontSize: 12,
    color: '#F4A300',
    fontWeight: 600,
    margin: '8px 0 4px',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F4A300',
    margin: 0,
  },
  ratingSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  },
  ratingSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reviewedBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(46,125,50,0.1)',
    padding: '4px 10px',
    borderRadius: 12,
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: 600,
  },
  starsContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: 8,
  },
  starButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: 4,
  },
  reviewFormSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  },
  reviewTextarea: {
    width: '100%',
    minHeight: 80,
    padding: 12,
    borderRadius: 12,
    border: '1px solid #E0E0E0',
    fontSize: 14,
    fontFamily: 'inherit',
    resize: 'vertical',
    marginTop: 12,
  },
  sectionCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  },
  reviewsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reviewCount: {
    backgroundColor: '#F4A300',
    color: '#FFF',
    width: 28,
    height: 28,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 'bold',
  },
  userReviewCard: {
    backgroundColor: 'rgba(244,163,0,0.05)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    border: '1px solid rgba(244,163,0,0.15)',
  },
  userReviewHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },

    likeRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: 8,
  },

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

  likeCount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#5D2E1A',
  },

  reviewUserAvatar: {
  width: 44,
  height: 44,
  borderRadius: '50%',
  backgroundColor: '#F4A300',
  color: '#FFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 16,
  fontWeight: 'bold',
},
  userName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: '0 0 4px 0',
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    margin: 0,
  },
  reviewStarsRow: {
    display: 'flex',
    gap: 4,
    marginBottom: 8,
  },
  userReviewText: {
    fontSize: 14,
    color: '#5D2E1A',
    lineHeight: 1.5,
    margin: 0,
  },
  descriptionText: {
    fontSize: 15,
    color: '#5D2E1A',
    lineHeight: 1.6,
    margin: 0,
  },
  actionButtons: {
    display: 'flex',
    gap: 12,
    marginBottom: 16,
  },
  primaryButton: {
    flex: 2,
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF',
    border: 'none',
    borderRadius: 14,
    padding: '14px',
    fontSize: 15,
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: {
    backgroundColor: '#FFF',
    border: '2px solid #F4A300',
    borderRadius: 14,
    padding: 14,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSpinner: {
    width: 24,
    height: 24,
    border: '2px solid #B83227',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  historyCard: {
    backgroundColor: 'rgba(244,163,0,0.08)',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    border: '1px solid rgba(244,163,0,0.2)',
  },
  historyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  historyIcon: {
    fontSize: 24,
    backgroundColor: 'rgba(244,163,0,0.2)',
    width: 40,
    height: 40,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyText: {
    fontSize: 14,
    color: '#5D2E1A',
    lineHeight: 1.7,
    margin: 0,
    whiteSpace: 'pre-line',
  },
  locationCard: {
    backgroundColor: 'rgba(248,231,225,1)',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    border: '1px solid rgba(216,74,99,0.2)',
  },
  locationHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: '#5D2E1A',
    margin: '4px 0',
  },
  phoneButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    border: '1px solid rgba(244,163,0,0.3)',
  },
  phoneText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F4A300',
  },
  scheduleCard: {
    backgroundColor: 'rgba(248,225,237,1)',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    border: '1px solid rgba(216,74,99,0.2)',
  },
  scheduleHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  scheduleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  scheduleDayIcon: {
    fontSize: 20,
  },
  scheduleDay: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#5D2E1A',
  },
  scheduleTime: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#D84A63',
  },
  tipsCard: {
    backgroundColor: 'rgba(255,249,230,1)',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    border: '1px solid rgba(244,163,0,0.2)',
  },
  tipsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  tipIcon: {
    fontSize: 24,
    backgroundColor: 'rgba(244,163,0,0.2)',
    width: 40,
    height: 40,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#5D2E1A',
    lineHeight: 1.5,
    margin: 0,
    flex: 1,
  },
  loadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
  },
  spinner: {
    width: 60,
    height: 60,
    border: '3px solid #F4A300',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    textAlign: 'center',
    padding: 32,
  },
  retryButton: {
    marginTop: 32,
    backgroundColor: '#F4A300',
    color: '#FFF',
    border: 'none',
    padding: '16px 32px',
    borderRadius: 14,
    fontSize: 16,
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFF',
    borderRadius: 20,
    boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
  },

  dishPhotoWrap: {
    width: 90,
    height: 90,
    borderRadius: 22,
    overflow: 'hidden',
    margin: '0 auto 18px',
    border: '1px solid rgba(244,163,0,0.35)',
    backgroundColor: 'rgba(255,245,225,0.55)',
  },
  dishPhoto: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },




};

export default HomePage;