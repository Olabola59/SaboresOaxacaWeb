import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/axios';

// Emoji según tipo de lugar (ajústalo a tus tipos reales)
const tipoToEmoji = (tipo) => {
  const t = (tipo || '').toLowerCase();
  if (t.includes('café') || t.includes('cafe')) return '☕';
  if (t.includes('mercado')) return '🏪';
  if (t.includes('tradicional')) return '🌮';
  if (t.includes('contempor')) return '🍷';
  if (t.includes('alta')) return '⭐';
  if (t.includes('local')) return '🍽️';
  return '🍴';
};


// ====== MAPS HELPERS (pegar arriba de MapPage) ======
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


const MapPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const mapRef = useRef(null);

  const [currentPosition, setCurrentPosition] = useState([17.0654, -96.7236]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingLugares, setIsLoadingLugares] = useState(false);

  const [lugares, setLugares] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedLugar, setSelectedLugar] = useState(null);

  const createCustomIcon = (emoji) =>
    L.divIcon({
      html: `
        <div style="
          background: linear-gradient(135deg, #F4A300, #FF8C00);
          border: 2px solid white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          font-size: 20px;
          position: relative;
        ">
          ${emoji}
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 2px;
            height: 8px;
            background: #F4A300;
          "></div>
        </div>
      `,
      className: 'custom-marker',
      iconSize: [40, 48],
      iconAnchor: [20, 48],
    });

  const userLocationIcon = L.divIcon({
    html: `
      <div style="
        background: rgba(33, 150, 243, 0.3);
        border: 3px solid #2196F3;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          background: #2196F3;
          border-radius: 50%;
          width: 12px;
          height: 12px;
        "></div>
      </div>
    `,
    className: 'user-location-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  /*const normalizeLugar = (l) => {
    const lat = Number(l?.latitud);
    const lng = Number(l?.longitud);
    return {
      id: l?.id,
      nombre: l?.nombre || 'Sin nombre',
      descripcion: l?.descripcion || '',
      direccion: l?.direccion || '',
      telefono: l?.telefono || '',
      tipo: l?.tipoLugar?.nombre || 'Sin tipo',
      lat,
      lng,
      posicion: [lat, lng],
      icono: tipoToEmoji(l?.tipoLugar?.nombre),
    };
  };*/

  const normalizeLugar = (l) => {
  const lat = parseCoord(l?.latitud, 'lat');
  const lng = parseCoord(l?.longitud, 'lng');

  return {
    id: l?.id,
    nombre: l?.nombre || 'Sin nombre',
    descripcion: l?.descripcion || '',
    direccion: l?.direccion || '',
    telefono: l?.telefono || '',
    tipo: l?.tipoLugar?.nombre || 'Sin tipo',
    lat,
    lng,
    posicion: [lat, lng],
    icono: tipoToEmoji(l?.tipoLugar?.nombre),
  };
};


  const cargarLugares = async () => {
    try {
      setIsLoadingLugares(true);
      const res = await api.get('/lugares');
      const lista = Array.isArray(res.data) ? res.data.map(normalizeLugar) : [];
      // Filtra coordenadas inválidas (evita que Leaflet truene o no pinte)
      const validos = lista.filter(
        (x) => Number.isFinite(x.lat) && Number.isFinite(x.lng) && Math.abs(x.lat) <= 90 && Math.abs(x.lng) <= 180
      );
      setLugares(validos);
    } catch (e) {
      console.error('Error cargando lugares:', e);
      alert('No se pudieron cargar los lugares.');
    } finally {
      setIsLoadingLugares(false);
    }
  };

  // ✅ Esto hace que al volver/entrar al mapa se recargue (por si no se desmonta)
  useEffect(() => {
    cargarLugares();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const categorias = useMemo(() => {
    const set = new Set(lugares.map((l) => l.tipo).filter(Boolean));
    return ['Todos', ...Array.from(set)];
  }, [lugares]);

  const lugaresFiltrados = useMemo(() => {
    if (selectedCategory === 'Todos') return lugares;
    return lugares.filter((l) => l.tipo === selectedCategory);
  }, [lugares, selectedCategory]);

  /*const getCurrentLocation = () => {
    setIsLoadingLocation(true);

    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newPos = [position.coords.latitude, position.coords.longitude];
        setCurrentPosition(newPos);
        if (mapRef.current) mapRef.current.flyTo(newPos, 15, { duration: 1.5 });
        setIsLoadingLocation(false);
      },
      (error) => {
        console.error('Error obteniendo ubicación:', error);
        // timeout = code 3
        if (error?.code === 3) alert('No se pudo obtener tu ubicación (timeout). Intenta de nuevo o desactiva "alta precisión".');
        else alert('No se pudo obtener tu ubicación. Verifica permisos.');
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
  };*/


  /*const getCurrentLocation = () => {
  setIsLoadingLocation(true);

    

  if (!navigator.geolocation) {
    alert('Tu navegador no soporta geolocalización');
    setIsLoadingLocation(false);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      console.log('✅ GEO OK:', { lat, lng, accuracy: pos.coords.accuracy });

      const newPos = [lat, lng];
      setCurrentPosition(newPos);

      if (mapRef.current) {
        mapRef.current.flyTo(newPos, 15, { duration: 1.5 });
      }

      setIsLoadingLocation(false);
    },
    (err) => {
      console.error('❌ GEO ERROR:', err);

      // Mensajes claros
      if (err.code === 1) alert('Permiso de ubicación DENEGADO (actívalo en el navegador).');
      else if (err.code === 2) alert('No se pudo obtener ubicación (señal/servicio).');
      else if (err.code === 3) alert('Tiempo agotado obteniendo ubicación (prueba de nuevo).');
      else alert('No se pudo obtener tu ubicación.');

      setIsLoadingLocation(false);
    },
    {
      enableHighAccuracy: true,
      timeout: 20000,      // más tiempo
      maximumAge: 10000    // permite caché breve
    }
  );
};*/

  /*const getCurrentLocation = () => {
  setIsLoadingLocation(true);

  if (!navigator.geolocation) {
    alert('Tu navegador no soporta geolocalización');
    setIsLoadingLocation(false);
    return;
  }

  let best = null;

  const watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const acc = pos.coords.accuracy; // metros

      console.log('📍 GEO sample:', { lat, lng, acc });

      // Guarda la mejor lectura (menor accuracy)
      if (!best || (Number.isFinite(acc) && acc < best.acc)) {
        best = { lat, lng, acc };
      }

      // Si ya está decente, nos quedamos con esa (ajusta 80 si quieres)
      if (best && best.acc <= 80) {
        navigator.geolocation.clearWatch(watchId);

        const newPos = [best.lat, best.lng];
        setCurrentPosition(newPos);

        if (mapRef.current) {
          mapRef.current.flyTo(newPos, 16, { duration: 1.5 });
        }

        setIsLoadingLocation(false);
      }
    },
    (err) => {
      console.error('❌ GEO ERROR:', err);

      if (err.code === 1) alert('Permiso de ubicación DENEGADO (actívalo en el navegador).');
      else if (err.code === 2) alert('No se pudo obtener ubicación (señal/servicio).');
      else if (err.code === 3) alert('Tiempo agotado obteniendo ubicación (prueba de nuevo).');
      else alert('No se pudo obtener tu ubicación.');

      setIsLoadingLocation(false);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,       // IMPORTANTE: no usar caché
      timeout: 20000
    }
  );

  // Si en 8s no conseguimos buena precisión, usamos la mejor que haya
  setTimeout(() => {
    navigator.geolocation.clearWatch(watchId);

    if (best) {
      const newPos = [best.lat, best.lng];
      setCurrentPosition(newPos);

      if (mapRef.current) {
        mapRef.current.flyTo(newPos, 15, { duration: 1.5 });
      }

      // Si la precisión es mala, avisa (para que no parezca bug)
      if (best.acc > 500) {
        alert(`Tu ubicación es aproximada (precisión ~${Math.round(best.acc)}m). En PC puede fallar por IP/Wi-Fi.`);
      }
    } else {
      alert('No se pudo obtener tu ubicación.');
    }

    setIsLoadingLocation(false);
  }, 8000);
  };*/

  const getCurrentLocation = () => {
  setIsLoadingLocation(true);

  if (!navigator.geolocation) {
    alert('Tu navegador no soporta geolocalización');
    setIsLoadingLocation(false);
    return;
  }

  const onSuccess = (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const acc = pos.coords.accuracy; // en metros

    console.log('✅ GEO OK:', { lat, lng, accuracy: acc });

    // Si en PC te da una precisión horrible (ej 50,000m), no la uses como si fuera real.
    if (Number.isFinite(acc) && acc > 5000) {
      alert(`Tu ubicación es aproximada (precisión ~${Math.round(acc)}m). En PC puede fallar por IP/Wi-Fi.`);
      setIsLoadingLocation(false);
      return;
    }

    const newPos = [lat, lng];
    setCurrentPosition(newPos);

    if (mapRef.current) {
      mapRef.current.flyTo(newPos, 16, { duration: 1.5 });
    }

    setIsLoadingLocation(false);
  };

  const onError = (err) => {
    console.error('❌ GEO ERROR:', err);

    if (err.code === 1) alert('Permiso de ubicación DENEGADO (actívalo en el navegador).');
    else if (err.code === 2) alert('No se pudo obtener ubicación (servicio/señal).');
    else if (err.code === 3) alert('Tiempo agotado obteniendo ubicación (prueba de nuevo).');
    else alert('No se pudo obtener tu ubicación.');

    setIsLoadingLocation(false);
  };

  navigator.geolocation.getCurrentPosition(onSuccess, onError, {
    enableHighAccuracy: true,
    timeout: 25000,
    maximumAge: 0,
  });
  };


  const openDirections = (lat, lng) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      alert('Este lugar no tiene coordenadas válidas.');
      return;
    }
    //window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    openExternal(url);

  
  };

  const handleMarkerClick = (lugar) => {
    setSelectedLugar(lugar);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedLugar(null);
  };

  return (
    <div className="relative w-full h-screen">
      <MapContainer
        center={currentPosition}
        zoom={14}
        minZoom={12}
        maxZoom={18}
        className="w-full h-full"
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {lugaresFiltrados.map((l) => (
          <Marker
            key={l.id}
            position={l.posicion}
            icon={createCustomIcon(l.icono)}
            eventHandlers={{ click: () => handleMarkerClick(l) }}
          />
        ))}

        <Marker position={currentPosition} icon={userLocationIcon} />
        <MapController mapRef={mapRef} />
      </MapContainer>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-4">
        <div className="bg-white rounded-2xl shadow-lg px-4 py-3 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="text-[#5D2E1A] p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-2xl">←</span>
          </button>

          <span className="text-2xl ml-1">🗺️</span>

          <div className="ml-2 flex-1">
            <h1 className="text-lg font-bold text-[#5D2E1A]">Mapa Gastronómico</h1>
            <p className="text-xs text-[#5D2E1A]">
              {isLoadingLugares ? 'Cargando lugares...' : `${lugares.length} lugares en BD`}
            </p>
          </div>

          {/* Refresh */}
          <button
            onClick={cargarLugares}
            disabled={isLoadingLugares}
            className="bg-gray-100 p-2 rounded-xl hover:bg-gray-200 transition-colors"
            title="Refrescar lugares"
          >
            {isLoadingLugares ? '...' : '🔄'}
          </button>

          {/* Geoloc */}
          <button
            onClick={getCurrentLocation}
            disabled={isLoadingLocation}
            className="bg-gradient-to-r from-[#F4A300] to-[#FF8C00] p-2 rounded-xl hover:opacity-90 transition-opacity"
            title="Mi ubicación"
          >
            {isLoadingLocation ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span className="text-white text-xl">📍</span>
            )}
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="absolute top-24 left-0 right-0 z-[1000] px-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categorias.map((categoria) => (
            <button
              key={categoria}
              onClick={() => setSelectedCategory(categoria)}
              className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all shadow-lg ${
                selectedCategory === categoria
                  ? 'bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white'
                  : 'bg-white text-[#5D2E1A]'
              }`}
            >
              {categoria}
            </button>
          ))}
        </div>
      </div>

      {/* Zoom */}
      <div className="absolute right-4 bottom-24 z-[1000] flex flex-col gap-2">
        <button
          onClick={() => mapRef.current?.zoomIn()}
          className="bg-white p-3 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
        >
          <span className="text-[#F4A300] text-xl font-bold">+</span>
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut()}
          className="bg-white p-3 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
        >
          <span className="text-[#F4A300] text-xl font-bold">−</span>
        </button>
      </div>

      {/* Contador */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-gradient-to-r from-[#F4A300] to-[#FF8C00] px-4 py-3 rounded-full shadow-lg flex items-center gap-2">
          <span className="text-white text-lg">🍴</span>
          <span className="text-white font-bold text-sm">{lugaresFiltrados.length} lugares</span>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedLugar && (
        /*<LugarModal
          lugar={selectedLugar}
          onClose={closeModal}
          onDirections={() => openDirections(selectedLugar.lat, selectedLugar.lng)}
        />*/
       
        <LugarModal
          lugar={selectedLugar}
          onClose={closeModal}
          onDirections={() => openDirections(selectedLugar.lat, selectedLugar.lng)}
          onView={() => navigate(`/lugares/${selectedLugar.id}`)}
        />
      )}


      <style>{`
        .scrollbar-hide {-ms-overflow-style: none; scrollbar-width: none;}
        .scrollbar-hide::-webkit-scrollbar {display: none;}
        .leaflet-container {background: #FFF5E1;}
        .custom-marker {background: transparent !important; border: none !important;}
      `}</style>
    </div>
  );
};

const MapController = ({ mapRef }) => {
  const map = useMap();
  useEffect(() => {
    if (mapRef) mapRef.current = map;
  }, [map, mapRef]);
  return null;
};

//const LugarModal = ({ lugar, onClose, onDirections }) => {
const LugarModal = ({ lugar, onClose, onDirections, onView }) => {
  const [slideIn, setSlideIn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlideIn(true), 10);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 z-[2000] flex items-end justify-center" onClick={onClose}>
      <div
        className={`bg-white rounded-t-3xl w-full max-w-2xl p-6 transition-transform duration-300 ${
          slideIn ? 'translate-y-0' : 'translate-y-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-5">
          <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
        </div>

        <div className="flex items-start gap-4 mb-4">
          <div className="bg-gradient-to-r from-[#F4A300]/20 to-[#FF8C00]/10 p-4 rounded-2xl">
            <span className="text-4xl">{lugar.icono}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#5D2E1A] mb-2">{lugar.nombre}</h2>
            <span className="inline-block bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white text-xs font-bold px-3 py-1 rounded-lg">
              {lugar.tipo}
            </span>
            {lugar.direccion ? (
              <p className="text-sm text-[#5D2E1A]/70 mt-2">{lugar.direccion}</p>
            ) : null}
          </div>
        </div>

        {lugar.descripcion ? (
          <p className="text-sm text-[#5D2E1A]/70 mb-4 leading-relaxed">{lugar.descripcion}</p>
        ) : null}

        {/*<button
          onClick={onDirections}
          className="w-full bg-[#F4A300] hover:bg-[#FF8C00] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <span className="text-xl">🧭</span>
          <span>Cómo llegar</span>
        </button>*/}

        <div className="flex gap-3">
          <button
            onClick={onDirections}
            className="flex-1 bg-[#F4A300] hover:bg-[#FF8C00] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <span className="text-xl">🧭</span>
            <span>Cómo llegar</span>
          </button>

          <button
            onClick={onView}
            className="flex-1 bg-white border border-[#F4A300] text-[#5D2E1A] font-bold py-4 rounded-xl flex items-center justify-center gap-2"
          >
            <span className="text-xl">🏪</span>
            <span>Ver</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default MapPage;




/*import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Restaurantes en Oaxaca
const RESTAURANTES = [
  {
    id: 1,
    nombre: 'Casa Oaxaca',
    categoria: 'Alta Cocina',
    posicion: [17.0654, -96.7260],
    descripcion: 'Restaurante de alta cocina oaxaqueña',
    rating: 4.8,
    precio: '$$$',
    icono: '🍽️',
  },
  {
    id: 2,
    nombre: 'Mercado 20 de Noviembre',
    categoria: 'Mercado',
    posicion: [17.0621, -96.7236],
    descripcion: 'Mercado tradicional con comida típica',
    rating: 4.5,
    precio: '$',
    icono: '🏪',
  },
  {
    id: 3,
    nombre: 'Los Danzantes',
    categoria: 'Contemporáneo',
    posicion: [17.0668, -96.7274],
    descripcion: 'Cocina oaxaqueña contemporánea',
    rating: 4.7,
    precio: '$$$',
    icono: '🍷',
  },
  {
    id: 4,
    nombre: 'Expendio Tradición',
    categoria: 'Tradicional',
    posicion: [17.0640, -96.7250],
    descripcion: 'Tlayudas y mezcal artesanal',
    rating: 4.6,
    precio: '$$',
    icono: '🌮',
  },
  {
    id: 5,
    nombre: 'Pitiona',
    categoria: 'Alta Cocina',
    posicion: [17.0678, -96.7268],
    descripcion: 'Fusión de cocina tradicional y moderna',
    rating: 4.9,
    precio: '$$$$',
    icono: '⭐',
  },
  {
    id: 6,
    nombre: 'La Biznaga',
    categoria: 'Tradicional',
    posicion: [17.0645, -96.7245],
    descripcion: 'Mole y tlayudas artesanales',
    rating: 4.4,
    precio: '$$',
    icono: '🌶️',
  },
  {
    id: 7,
    nombre: 'Café Brújula',
    categoria: 'Café',
    posicion: [17.0662, -96.7238],
    descripcion: 'Café de especialidad y postres',
    rating: 4.6,
    precio: '$',
    icono: '☕',
  },
  {
    id: 8,
    nombre: 'Origen',
    categoria: 'Contemporáneo',
    posicion: [17.0672, -96.7255],
    descripcion: 'Ingredientes orgánicos locales',
    rating: 4.8,
    precio: '$$$',
    icono: '🌿',
  },
];

const CATEGORIAS = [
  'Todos',
  'Alta Cocina',
  'Tradicional',
  'Contemporáneo',
  'Mercado',
  'Café',
];

const MapPage = () => {
  const navigate = useNavigate();
  const [currentPosition, setCurrentPosition] = useState([17.0654, -96.7236]); // Centro de Oaxaca
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedRestaurante, setSelectedRestaurante] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const mapRef = useRef(null);

  // Crear iconos personalizados para los marcadores
  const createCustomIcon = (emoji) => {
    return L.divIcon({
      html: `
        <div style="
          background: linear-gradient(135deg, #F4A300, #FF8C00);
          border: 2px solid white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          font-size: 20px;
          position: relative;
        ">
          ${emoji}
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 2px;
            height: 8px;
            background: #F4A300;
          "></div>
        </div>
      `,
      className: 'custom-marker',
      iconSize: [40, 48],
      iconAnchor: [20, 48],
    });
  };

  // Icono de ubicación actual
  const userLocationIcon = L.divIcon({
    html: `
      <div style="
        background: rgba(33, 150, 243, 0.3);
        border: 3px solid #2196F3;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          background: #2196F3;
          border-radius: 50%;
          width: 12px;
          height: 12px;
        "></div>
      </div>
    `,
    className: 'user-location-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  const getCurrentLocation = () => {
    setIsLoadingLocation(true);
    
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newPos = [position.coords.latitude, position.coords.longitude];
        setCurrentPosition(newPos);
        
        // Centrar mapa en nueva ubicación
        if (mapRef.current) {
          mapRef.current.flyTo(newPos, 15, {
            duration: 1.5
          });
        }
        
        setIsLoadingLocation(false);
        
        // Mostrar notificación
        const notification = document.createElement('div');
        notification.className = 'location-notification';
        notification.innerHTML = `
          <div style="
            position: fixed;
            top: 120px;
            left: 50%;
            transform: translateX(-50%);
            background: #2E7D32;
            color: white;
            padding: 12px 24px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            animation: slideDown 0.3s ease-out;
          ">
            <span style="font-size: 20px;">✓</span>
            <span style="font-weight: 500;">Ubicación actualizada</span>
          </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
      },
      (error) => {
        console.error('Error obteniendo ubicación:', error);
        alert('No se pudo obtener tu ubicación. Verifica los permisos.');
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  const getFilteredRestaurantes = () => {
    if (selectedCategory === 'Todos') {
      return RESTAURANTES;
    }
    return RESTAURANTES.filter(r => r.categoria === selectedCategory);
  };

  const handleMarkerClick = (restaurante) => {
    setSelectedRestaurante(restaurante);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRestaurante(null);
  };

  const openDirections = (lat, lng) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  return (
    <div className="relative w-full h-screen">
      {/* Mapa }
      <MapContainer
        center={currentPosition}
        zoom={14}
        minZoom={12}
        maxZoom={18}
        className="w-full h-full"
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Marcadores de restaurantes }
        {getFilteredRestaurantes().map((restaurante) => (
          <Marker
            key={restaurante.id}
            position={restaurante.posicion}
            icon={createCustomIcon(restaurante.icono)}
            eventHandlers={{
              click: () => handleMarkerClick(restaurante)
            }}
          />
        ))}
        
        {/* Marcador de ubicación actual }
        <Marker position={currentPosition} icon={userLocationIcon} />
        
        {/* Componente para controlar el mapa }
        <MapController mapRef={mapRef} />
      </MapContainer>

      {/* AppBar superior }
      <div className="absolute top-0 left-0 right-0 z-[1000] p-4">
        <div className="bg-white rounded-2xl shadow-lg px-4 py-3 flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="text-[#5D2E1A] p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-2xl">←</span>
          </button>
          <span className="text-2xl ml-2">🗺️</span>
          <div className="ml-3 flex-1">
            <h1 className="text-lg font-bold text-[#5D2E1A]">
              Mapa Gastronómico
            </h1>
            <p className="text-xs text-[#5D2E1A]">Oaxaca</p>
          </div>
          <button
            onClick={getCurrentLocation}
            disabled={isLoadingLocation}
            className="bg-gradient-to-r from-[#F4A300] to-[#FF8C00] p-2 rounded-xl hover:opacity-90 transition-opacity"
          >
            {isLoadingLocation ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span className="text-white text-xl">📍</span>
            )}
          </button>
        </div>
      </div>

      {/* Filtros de categorías }
      <div className="absolute top-24 left-0 right-0 z-[1000] px-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIAS.map((categoria) => (
            <button
              key={categoria}
              onClick={() => setSelectedCategory(categoria)}
              className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all shadow-lg ${
                selectedCategory === categoria
                  ? 'bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white'
                  : 'bg-white text-[#5D2E1A]'
              }`}
            >
              {categoria}
            </button>
          ))}
        </div>
      </div>

      {/* Botones de zoom }
      <div className="absolute right-4 bottom-24 z-[1000] flex flex-col gap-2">
        <button
          onClick={() => mapRef.current?.zoomIn()}
          className="bg-white p-3 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
        >
          <span className="text-[#F4A300] text-xl font-bold">+</span>
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut()}
          className="bg-white p-3 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
        >
          <span className="text-[#F4A300] text-xl font-bold">−</span>
        </button>
      </div>

      {/* Contador de lugares }
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-gradient-to-r from-[#F4A300] to-[#FF8C00] px-4 py-3 rounded-full shadow-lg flex items-center gap-2">
          <span className="text-white text-lg">🍴</span>
          <span className="text-white font-bold text-sm">
            {getFilteredRestaurantes().length} lugares
          </span>
        </div>
      </div>

      {/* Modal de detalles }
      {showModal && selectedRestaurante && (
        <RestauranteModal
          restaurante={selectedRestaurante}
          onClose={closeModal}
          onDirections={() => openDirections(
            selectedRestaurante.posicion[0],
            selectedRestaurante.posicion[1]
          )}
        />
      )}

      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .leaflet-container {
          background: #FFF5E1;
        }
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        @keyframes slideDown {
          from {
            transform: translate(-50%, -100%);
            opacity: 0;
          }
          to {
            transform: translate(-50%, 0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

// Componente para controlar el mapa desde fuera
const MapController = ({ mapRef }) => {
  const map = useMap();
  
  useEffect(() => {
    if (mapRef) {
      mapRef.current = map;
    }
  }, [map, mapRef]);
  
  return null;
};

// Modal de detalles del restaurante
const RestauranteModal = ({ restaurante, onClose, onDirections }) => {
  const [slideIn, setSlideIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setSlideIn(true), 10);
  }, []);

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[2000] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-t-3xl w-full max-w-2xl p-6 transition-transform duration-300 ${
          slideIn ? 'translate-y-0' : 'translate-y-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle }
        <div className="flex justify-center mb-5">
          <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
        </div>

        {/* Header }
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-gradient-to-r from-[#F4A300]/20 to-[#FF8C00]/10 p-4 rounded-2xl">
            <span className="text-4xl">{restaurante.icono}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#5D2E1A] mb-2">
              {restaurante.nombre}
            </h2>
            <span className="inline-block bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white text-xs font-bold px-3 py-1 rounded-lg">
              {restaurante.categoria}
            </span>
          </div>
        </div>

        {/* Descripción }
        <p className="text-sm text-[#5D2E1A]/70 mb-4 leading-relaxed">
          {restaurante.descripcion}
        </p>

        {/* Info cards }
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-[#F4A300]/10 rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">⭐</div>
            <p className="text-lg font-bold text-[#5D2E1A]">
              {restaurante.rating}
            </p>
            <p className="text-xs text-[#5D2E1A]">Rating</p>
          </div>
          <div className="bg-[#2E7D32]/10 rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">💵</div>
            <p className="text-lg font-bold text-[#5D2E1A]">
              {restaurante.precio}
            </p>
            <p className="text-xs text-[#5D2E1A]">Precio</p>
          </div>
        </div>

        {/* Botón de direcciones }
        <button
          onClick={onDirections}
          className="w-full bg-[#F4A300] hover:bg-[#FF8C00] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <span className="text-xl">🧭</span>
          <span>Cómo llegar</span>
        </button>
      </div>
    </div>
  );
};

export default MapPage;
*/