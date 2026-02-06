import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import FavoritoService from '../services/favoritoService';
import { platilloService } from '../services/platilloService';
import { getUserId } from '../utils/authStorage';

const favoritoService = new FavoritoService();

const SafeIcon = ({ icon: Icon, ...props }) => {
  const Cmp = Icon || Icons.AlertCircle;
  return <Cmp {...props} />;
};


// ====== SEARCH HELPERS ======
const normalizeText = (txt) =>
  String(txt ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos
    .trim();

const ingredientesToString = (ingredientes) => {
  if (!ingredientes) return '';
  if (Array.isArray(ingredientes)) return ingredientes.join(' ');
  return String(ingredientes); // por si viene como "quesillo, tasajo"
};
// ====== /SEARCH HELPERS ======




// ====== MAPS HELPERS (pegar arriba de SearchPage) ======
const parseCoord = (value, type = 'lng') => {
  if (value === null || value === undefined) return NaN;

  let n = Number(value);
  if (!Number.isFinite(n)) return NaN;

  const limit = type === 'lat' ? 90 : 180;
  if (Math.abs(n) <= limit) return n;

  const micro = n / 1e7;
  if (Math.abs(micro) <= limit) return micro;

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


const SearchPage = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [todosLosPlatillos, setTodosLosPlatillos] = useState([]);
  const [platillosFiltrados, setPlatillosFiltrados] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedPlatillo, setSelectedPlatillo] = useState(null);

  useEffect(() => {
    loadUserAndPlatillos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Búsqueda en tiempo real
  // Búsqueda en tiempo real (nombre + categoría + descripción + ingredientes)
  useEffect(() => {
    const q = normalizeText(searchQuery);

    if (q === '') {
      setPlatillosFiltrados(todosLosPlatillos);
      return;
    }

    // permite: "quesillo tasajo" (todas las palabras deben aparecer)
    const terms = q.split(/\s+/).filter(Boolean);

    const filtrados = todosLosPlatillos.filter((platillo) => {
      const haystack = normalizeText(
        [
          platillo?.nombre,
          platillo?.categoria,
          platillo?.descripcion,
          ingredientesToString(platillo?.ingredientes),
        ].join(' ')
      );

      return terms.every((t) => haystack.includes(t));
    });

    setPlatillosFiltrados(filtrados);
  }, [searchQuery, todosLosPlatillos]);


  // Búsqueda en tiempo real
  /*useEffect(() => {
    const query = searchQuery.toLowerCase().trim();

    if (query === '') {
      setPlatillosFiltrados(todosLosPlatillos);
      return;
    }

    const filtrados = todosLosPlatillos.filter((platillo) => {
      const nombre = String(platillo.nombre || '').toLowerCase();
      const palabras = nombre.split(' ');
      if (nombre.startsWith(query)) return true;
      return palabras.some((p) => p.startsWith(query));
    });

    setPlatillosFiltrados(filtrados);
  }, [searchQuery, todosLosPlatillos]);
*/
  /*const loadUserAndPlatillos = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const storedUserId = getUserId();

      if (!storedUserId) {
        throw new Error('No se encontró el ID de usuario');
      }

      setUserId(Number(storedUserId));

      const platillos = await platilloService.getRecomendados(storedUserId);
      setTodosLosPlatillos(Array.isArray(platillos) ? platillos : []);
      setPlatillosFiltrados(Array.isArray(platillos) ? platillos : []);
    } catch (error) {
      console.error('🔴 Error cargando platillos:', error);
      setErrorMessage('Error al cargar platillos: ' + (error.message || 'desconocido'));
    } finally {
      setIsLoading(false);
    }
  };*/


  const loadUserAndPlatillos = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const storedUserId = getUserId();

      // ✅ mantener userId para favoritos, pero ya NO condicionamos el listado
      if (storedUserId) setUserId(Number(storedUserId));

      // ✅ ANTES: solo recomendados por usuario
      // const platillos = await platilloService.getRecomendados(storedUserId);

      // ✅ AHORA: TODOS los platillos existentes
      const platillos = await platilloService.getAll();

      const arr = Array.isArray(platillos) ? platillos : [];
      setTodosLosPlatillos(arr);
      setPlatillosFiltrados(arr);
    } catch (error) {
      console.error('🔴 Error cargando platillos:', error);
      setErrorMessage('Error al cargar platillos: ' + (error.message || 'desconocido'));
    } finally {
      setIsLoading(false);
    }
  };



  const clearSearch = () => setSearchQuery('');

  // Loading State
  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingState}>
          <div style={styles.loadingBox}>
            <div style={styles.spinner}></div>
          </div>
          <p style={styles.loadingText}>Cargando platillos...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (errorMessage) {
    return (
      <div style={styles.container}>
        <div style={styles.errorState}>
          <SafeIcon icon={Icons.AlertCircle} size={64} color="#B83227" />
          <h2 style={styles.errorTitle}>Error al cargar</h2>
          <p style={styles.errorText}>{errorMessage}</p>
          <button onClick={loadUserAndPlatillos} style={styles.retryButton}>
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/home')} style={styles.backButton}>
          <SafeIcon icon={Icons.ArrowLeft} size={24} color="#5D2E1A" />
        </button>
        <div style={styles.headerInfo}>
          <h1 style={styles.headerTitle}>Buscar Platillos</h1>
          <p style={styles.headerSubtitle}>{todosLosPlatillos.length} platillos disponibles</p>
        </div>
      </header>

      <div style={styles.searchSection}>
        <div style={styles.searchBar}>
          <SafeIcon icon={Icons.Search} size={24} color="#F4A300" style={styles.searchIcon} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar platillos... (ej: Tlayudas)"
            style={styles.searchInput}
          />
          {searchQuery && (
            <button onClick={clearSearch} style={styles.clearButton}>
              <SafeIcon icon={Icons.X} size={20} color="#5D2E1A" />
            </button>
          )}
        </div>
      </div>

      <main style={styles.content}>
        {platillosFiltrados.length === 0 ? (
          <EmptyState isSearching={searchQuery.length > 0} />
        ) : (
          <div style={styles.resultsContainer}>
            {platillosFiltrados.map((platillo, index) => (
              <PlatilloSearchCard
                key={platillo.id}
                platillo={platillo}
                index={index}
                onClick={() => setSelectedPlatillo(platillo)}
              />
            ))}
          </div>
        )}
      </main>

      <nav style={styles.bottomNav}>
        <NavItem icon={Icons.Home} label="Inicio" onClick={() => navigate('/home')} />
        <NavItem icon={Icons.Search} label="Buscar" active />
        <NavItem icon={Icons.Pencil} label="Crear" onClick={() => navigate('/crear')} />
        <NavItem icon={Icons.Heart} label="Favoritos" onClick={() => navigate('/favoritos')} />
        <NavItem icon={Icons.Map} label="Mapa" onClick={() => navigate('/map')} />
        <NavItem icon={Icons.Camera} label="Cámara" onClick={() => navigate('/camera')} />
      </nav>

      {selectedPlatillo && (
        <DishDetailsModal
          platillo={selectedPlatillo}
          userId={userId}
          onClose={() => setSelectedPlatillo(null)}
          onVerResenas={() => navigate(`/resenas/${selectedPlatillo.id}`)}
        />
      )}
    </div>
  );
};

// COMPONENTES
const NavItem = ({ icon, label, active, onClick }) => (
  <button
    style={{
      ...styles.navItem,
      ...(active ? styles.navItemActive : {}),
    }}
    onClick={onClick}
    disabled={!onClick}
  >
    <SafeIcon icon={icon} size={26} color={active ? '#FFF' : '#5D2E1A'} />
    <span style={active ? { color: '#FFF' } : {}}>{label}</span>
  </button>
);

const EmptyState = ({ isSearching }) => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>🔍</div>
    <h2 style={styles.emptyTitle}>
      {isSearching ? 'No se encontraron resultados' : 'Busca tu platillo favorito'}
    </h2>
    <p style={styles.emptyText}>
      {isSearching ? 'Intenta con otro término de búsqueda' : 'Escribe en la barra de búsqueda'}
    </p>
  </div>
);

const PlatilloSearchCard = ({ platillo, index, onClick }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100 + index * 50);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <div
      style={{
        ...styles.platilloCard,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.3s ease-out',
      }}
      onClick={onClick}
    >
      <div style={styles.cardIconBox}>
        <span style={{ fontSize: 32 }}>🍽️</span>
      </div>

      <div style={styles.cardContent}>
        <h3 style={styles.cardTitle}>{platillo.nombre}</h3>
        <p style={styles.cardDescription}>{platillo.descripcion || 'Delicioso platillo tradicional'}</p>
        <div style={styles.cardPrice}>${platillo.precio?.toFixed(0) || '0'}</div>
      </div>

      <SafeIcon icon={Icons.ArrowRight} size={18} color="#F4A300" />
    </div>
  );
};

// MODAL
/*const DishDetailsModal = ({ platillo, userId, onClose, onVerResenas }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);

  useEffect(() => {
    (async () => {
      if (!userId || !platillo?.id) return;
      const fav = await favoritoService.esFavorito(userId, platillo.id);
      setIsFavorite(Boolean(fav));
    })();
  }, [userId, platillo?.id]);

  const toggleFavorite = async () => {
    if (isLoadingFavorite) return;
    if (!userId) {
      alert('No se encontró el usuario');
      return;
    }

    setIsLoadingFavorite(true);

    try {
      if (isFavorite) {
        await favoritoService.eliminarFavorito(userId, platillo.id);
        setIsFavorite(false);
        alert('Eliminado de favoritos');
      } else {
        await favoritoService.agregarFavorito(userId, platillo.id);
        setIsFavorite(true);
        alert('Agregado a favoritos');
      }
    } catch (error) {
      console.error('Error:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  /*const openMaps = () => {
    window.open('https://www.google.com/maps/dir/?api=1&destination=17.0654,-96.7236', '_blank');
  };

  const shareContent = () => {
    const text = `¡Mira este platillo delicioso! 🍽️\n\n${platillo.nombre}\n${platillo.descripcion || ''}\n\nPrecio: $${platillo.precio?.toFixed(0) || '0'} MXN`;

    if (navigator.share) {
      navigator.share({ title: platillo.nombre, text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Texto copiado al portapapeles');
    }
  };

  const openMaps = () => {
  const lat = Number(platillo?.lugar?.latitud);
  const lng = Number(platillo?.lugar?.longitud);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    alert('Este platillo no tiene coordenadas del lugar.');
    return;
  }

  // Validación por si se coló una longitud mala (como -968640502)
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    alert(`Coordenadas inválidas: ${lat}, ${lng}`);
    return;
  }

  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    '_blank'
  );

  
};

  


  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHandle}></div>

        <div style={styles.modalScroll}>
          <div style={styles.dishHeader}>
            <div style={styles.dishEmoji}>🍽️</div>
            <h2 style={styles.dishTitle}>{platillo.nombre}</h2>
            <span style={styles.dishBadge}>Auténtico de Oaxaca</span>
          </div>

          <div style={styles.placeCard}>
            <div style={styles.placeCardContent}>
              <span style={{ fontSize: 32 }}>🏪</span>
              <div style={{ flex: 1 }}>
                <p style={styles.placeLabel}>Disponible en</p>
                <p style={styles.placeName}>Restaurante Tradicional Oaxaqueño</p>
              </div>
            </div>
          </div>

          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={{ fontSize: 28 }}>💵</span>
              <p style={styles.statLabel}>Precio</p>
              <p style={styles.statValue}>${platillo.precio?.toFixed(0) || '0'} MXN</p>
            </div>
            <div style={styles.statCard}>
              <SafeIcon icon={Icons.Star} size={28} color="#F4A300" fill="#F4A300" />
              <p style={styles.statLabel}>Calificación</p>
              <p style={styles.statValue}>4.8 ⭐</p>
            </div>
          </div>

          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <SafeIcon icon={Icons.Info} size={24} color="#F4A300" />
              <h3 style={styles.sectionTitle}>Descripción</h3>
            </div>
            <p style={styles.descriptionText}>
              {platillo.descripcion || 'Un platillo tradicional de la rica gastronomía oaxaqueña.'}
            </p>
          </div>

          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <SafeIcon icon={Icons.MessageSquare} size={24} color="#F4A300" />
              <h3 style={styles.sectionTitle}>Reseñas</h3>
            </div>

            <button style={styles.secondaryButton} onClick={onVerResenas}>
              Ver reseñas del platillo
            </button>
          </div>

          <div style={styles.actionButtons}>
            <button style={styles.primaryButton} onClick={openMaps}>
              <SafeIcon icon={Icons.MapPin} size={18} />
              Cómo llegar
            </button>

            <button style={styles.iconButton} onClick={toggleFavorite} disabled={isLoadingFavorite}>
              {isLoadingFavorite ? (
                <SafeIcon icon={Icons.Loader2} size={24} className="animate-spin" />
              ) : isFavorite ? (
                <SafeIcon icon={Icons.Heart} size={24} color="#B83227" fill="#B83227" />
              ) : (
                <SafeIcon icon={Icons.Heart} size={24} color="#B83227" />
              )}
            </button>

            <button style={styles.iconButton} onClick={shareContent}>
              <SafeIcon icon={Icons.Share2} size={24} color="#F4A300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};*/

const DishDetailsModal = ({ platillo, userId, onClose, onVerResenas }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (!userId || !platillo?.id) return;
        const fav = await favoritoService.esFavorito(userId, platillo.id);
        setIsFavorite(Boolean(fav));
      } catch (e) {
        console.error('Error verificando favorito:', e);
      }
    })();
  }, [userId, platillo?.id]);

  const toggleFavorite = async () => {
    if (isLoadingFavorite) return;

    if (!userId) {
      alert('No se encontró el usuario');
      return;
    }
    if (!platillo?.id) {
      alert('No se encontró el platillo');
      return;
    }

    setIsLoadingFavorite(true);

    try {
      if (isFavorite) {
        await favoritoService.eliminarFavorito(userId, platillo.id);
        setIsFavorite(false);
        alert('Eliminado de favoritos');
      } else {
        await favoritoService.agregarFavorito(userId, platillo.id);
        setIsFavorite(true);
        alert('Agregado a favoritos');
      }
    } catch (error) {
      console.error('Error:', error);
      alert(`Error: ${error?.message || 'desconocido'}`);
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  /*const openMaps = () => {
    const lat = Number(platillo?.lugar?.latitud);
    const lng = Number(platillo?.lugar?.longitud);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      alert('Este platillo no tiene coordenadas del lugar.');
      return;
    }

    // Validación por si se coló una longitud mala (como -968640502)
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      alert(`Coordenadas inválidas: ${lat}, ${lng}`);
      return;
    



    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      '_blank'
    );
  };*/

  const openMaps = () => {
  const lat = parseCoord(platillo?.lugar?.latitud, 'lat');
  const lng = parseCoord(platillo?.lugar?.longitud, 'lng');

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    alert('Este platillo no tiene coordenadas válidas del lugar.');
    return;
  }

  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  openExternal(url);
};


  const shareContent = () => {
    const nombre = platillo?.nombre || 'Platillo';
    const desc = platillo?.descripcion || '';
    const precio = Number(platillo?.precio);
    const precioTxt = Number.isFinite(precio) ? precio.toFixed(0) : '0';

    const lugarNombre = platillo?.lugar?.nombre ? `\nDisponible en: ${platillo.lugar.nombre}` : '';
    const text =
      `¡Mira este platillo delicioso! 🍽️\n\n` +
      `${nombre}\n` +
      `${desc}${lugarNombre}\n\n` +
      `Precio: $${precioTxt} MXN`;

    if (navigator.share) {
      navigator.share({ title: nombre, text }).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      alert('Texto copiado al portapapeles');
    } else {
      alert(text);
    }
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHandle}></div>

        <div style={styles.modalScroll}>
          <div style={styles.dishHeader}>
            <div style={styles.dishEmoji}>🍽️</div>
            <h2 style={styles.dishTitle}>{platillo?.nombre || 'Platillo'}</h2>
            <span style={styles.dishBadge}>Auténtico de Oaxaca</span>
          </div>

          <div style={styles.placeCard}>
            <div style={styles.placeCardContent}>
              <span style={{ fontSize: 32 }}>🏪</span>
              <div style={{ flex: 1 }}>
                <p style={styles.placeLabel}>Disponible en</p>
                <p style={styles.placeName}>
                  {platillo?.lugar?.nombre || 'Restaurante Tradicional Oaxaqueño'}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: '#5D2E1A99' }}>
                  {platillo?.lugar?.direccion || ''}
                </p>
              </div>
            </div>
          </div>

          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={{ fontSize: 28 }}>💵</span>
              <p style={styles.statLabel}>Precio</p>
              <p style={styles.statValue}>
                ${Number(platillo?.precio)?.toFixed?.(0) ?? '0'} MXN
              </p>
            </div>
            <div style={styles.statCard}>
              <SafeIcon icon={Icons.Star} size={28} color="#F4A300" fill="#F4A300" />
              <p style={styles.statLabel}>Calificación</p>
              <p style={styles.statValue}>4.8 ⭐</p>
            </div>
          </div>

          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <SafeIcon icon={Icons.Info} size={24} color="#F4A300" />
              <h3 style={styles.sectionTitle}>Descripción</h3>
            </div>
            <p style={styles.descriptionText}>
              {platillo?.descripcion || 'Un platillo tradicional de la rica gastronomía oaxaqueña.'}
            </p>
          </div>

          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <SafeIcon icon={Icons.MessageSquare} size={24} color="#F4A300" />
              <h3 style={styles.sectionTitle}>Reseñas</h3>
            </div>

            <button style={styles.secondaryButton} onClick={onVerResenas}>
              Ver reseñas del platillo
            </button>
          </div>

          <div style={styles.actionButtons}>
            <button style={styles.primaryButton} onClick={openMaps}>
              <SafeIcon icon={Icons.MapPin} size={18} />
              Cómo llegar
            </button>

            <button style={styles.iconButton} onClick={toggleFavorite} disabled={isLoadingFavorite}>
              {isLoadingFavorite ? (
                <SafeIcon icon={Icons.Loader2} size={24} className="animate-spin" />
              ) : isFavorite ? (
                <SafeIcon icon={Icons.Heart} size={24} color="#B83227" fill="#B83227" />
              ) : (
                <SafeIcon icon={Icons.Heart} size={24} color="#B83227" />
              )}
            </button>

            <button style={styles.iconButton} onClick={shareContent}>
              <SafeIcon icon={Icons.Share2} size={24} color="#F4A300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


// ESTILOS (se dejaron como estaban, con un extra)
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5E1, #FFE8CC, #FFFBF0)',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '16px 20px',
    backgroundColor: '#FFF',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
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
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: 0,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#5D2E1A99',
    margin: 0,
    fontWeight: 500,
  },
  searchSection: {
    padding: 20,
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: '12px 20px',
    boxShadow: '0 4px 15px rgba(244,163,0,0.2)',
  },
  searchIcon: {
    flexShrink: 0,
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: 16,
    color: '#5D2E1A',
    backgroundColor: 'transparent',
  },
  clearButton: {
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    paddingBottom: 100,
  },
  resultsContainer: {
    padding: '0 20px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  platilloCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    boxShadow: '0 8px 15px rgba(244,163,0,0.15)',
    cursor: 'pointer',
  },
  cardIconBox: {
    width: 70,
    height: 70,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, rgba(244,163,0,0.2), rgba(255,140,0,0.1))',
    borderRadius: 16,
    flexShrink: 0,
  },
  cardContent: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: '0 0 4px 0',
  },
  cardDescription: {
    fontSize: 13,
    color: '#5D2E1A99',
    margin: '0 0 8px 0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  cardPrice: {
    display: 'inline-block',
    backgroundColor: 'rgba(46,125,50,0.1)',
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: 'bold',
    padding: '4px 10px',
    borderRadius: 8,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    minHeight: '50vh',
  },
  emptyIcon: {
    fontSize: 64,
    backgroundColor: 'rgba(244,163,0,0.1)',
    width: 120,
    height: 120,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5D2E1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#5D2E1A99',
    textAlign: 'center',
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
  loadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
  },
  loadingBox: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    boxShadow: '0 10px 30px rgba(244,163,0,0.3)',
    marginBottom: 24,
  },
  spinner: {
    width: 40,
    height: 40,
    border: '3px solid #F4A300',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: 600,
    color: '#5D2E1A',
  },
  errorState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    padding: 32,
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: '16px 0 8px',
  },
  errorText: {
    fontSize: 16,
    color: '#5D2E1A',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#F4A300',
    color: '#FFF',
    border: 'none',
    padding: '16px 32px',
    borderRadius: 14,
    fontSize: 16,
    fontWeight: 'bold',
    cursor: 'pointer',
  },

  // Modal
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
    maxHeight: '85vh',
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
    maxHeight: 'calc(65vh - 40px)',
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
    backgroundColor: '#F4A30011',
    borderRadius: 16,
    textAlign: 'center',
    border: '1px solid #F4A30033',
  },
  statLabel: {
    fontSize: 12,
    color: '#F4A300B3',
    fontWeight: 600,
    margin: '8px 0 4px',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F4A300',
    margin: 0,
  },
  sectionCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
  },
  descriptionText: {
    fontSize: 15,
    color: '#5D2E1ACC',
    lineHeight: 1.6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D2E1A',
    margin: 0,
  },
  actionButtons: {
    display: 'flex',
    gap: 12,
    marginBottom: 24,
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
  secondaryButton: {
    width: '100%',
    backgroundColor: 'rgba(244,163,0,0.1)',
    border: '1px solid rgba(244,163,0,0.3)',
    color: '#5D2E1A',
    borderRadius: 14,
    padding: '12px 14px',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer',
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
};

export default SearchPage;
