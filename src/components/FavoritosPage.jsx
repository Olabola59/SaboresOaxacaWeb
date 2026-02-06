import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, RefreshCw, ArrowLeft, Loader2, AlertCircle, Search, MapPin, Share2, Info, Star, DollarSign } from 'lucide-react';
import FavoritoService from '../services/favoritoService';

const favoritoService = new FavoritoService();

const FavoritoPage = () => {
  const navigate = useNavigate();
  const [platillosFavoritos, setPlatillosFavoritos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlatillo, setSelectedPlatillo] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadFavoritos();
  }, []);

  const loadFavoritos = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const userId = localStorage.getItem('user_id');
      
      if (!userId) {
        throw new Error('No se encontró el ID de usuario');
      }

      console.log('✅ Cargando favoritos para usuario:', userId);
      
      const platillos = await favoritoService.obtenerPlatillosFavoritos(userId);
      
      console.log('✅ Favoritos cargados:', platillos.length);
      setPlatillosFavoritos(platillos);
      
    } catch (err) {
      console.error('🔴 Error cargando favoritos:', err);
      setError(`Error al cargar favoritos: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarFavorito = async (platilloId) => {
    try {
      const userId = localStorage.getItem('user_id');
      
      if (!userId) {
        throw new Error('No se encontró el ID de usuario');
      }

      await favoritoService.eliminarFavorito(userId, platilloId);
      
      setPlatillosFavoritos(prev => prev.filter(p => p.id !== platilloId));
      
      mostrarNotificacion('✓ Eliminado de favoritos', 'success');
      
    } catch (err) {
      console.error('🔴 Error eliminando favorito:', err);
      mostrarNotificacion(`⚠️ Error: ${err.message}`, 'error');
    }
  };

  const mostrarNotificacion = (mensaje, tipo = 'success') => {
    const bgColor = tipo === 'success' ? '#2E7D32' : '#B83227';
    const notification = document.createElement('div');
    
    notification.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${bgColor};
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideDown 0.3s ease-out;
        font-weight: 500;
      ">
        ${mensaje}
      </div>
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const showDishDetails = (platillo) => {
    setSelectedPlatillo(platillo);
    setShowModal(true);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF5E1] via-[#FFE8CC] to-[#FFFBF0] flex items-center justify-center">
        <div className="text-center">
          <div className="bg-white p-6 rounded-3xl shadow-2xl inline-block mb-6">
            <div className="w-16 h-16 border-4 border-[#F4A300] border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-lg font-semibold text-[#5D2E1A]">
            Cargando favoritos...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF5E1] via-[#FFE8CC] to-[#FFFBF0] flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <AlertCircle className="w-20 h-20 text-[#B83227] mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-[#5D2E1A] mb-4">
            Error al cargar
          </h1>
          <p className="text-sm text-[#5D2E1A] mb-8">{error}</p>
          <button
            onClick={loadFavoritos}
            className="bg-[#F4A300] hover:bg-[#FF8C00] text-white font-bold px-8 py-4 rounded-xl transition-colors inline-flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Reintentar</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF5E1] via-[#FFE8CC] to-[#FFFBF0]">
      {/* Header */}
      <header className="bg-white shadow-lg sticky top-0 z-10">
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/home')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-[#5D2E1A]" />
            </button>
            <h1 className="text-2xl font-bold text-[#5D2E1A]">
              Mis Favoritos
            </h1>
          </div>
          
          <div className="bg-gradient-to-br from-[#B83227] to-[#E85D4F] p-3 rounded-xl">
            <Heart className="w-6 h-6 text-white fill-white" />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="p-5 pb-24">
        {platillosFavoritos.length === 0 ? (
          <EmptyState onExplorar={() => navigate('/home')} />
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto">
            {platillosFavoritos.map((platillo, index) => (
              <FavoritoCard
                key={platillo.id}
                platillo={platillo}
                index={index}
                onEliminar={eliminarFavorito}
                onVerDetalles={showDishDetails}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && selectedPlatillo && (
        <DishDetailsModal
          platillo={selectedPlatillo}
          onClose={() => setShowModal(false)}
          onFavoritoChanged={loadFavoritos}
        />
      )}

      <style>{`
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

// Empty State Component
const EmptyState = ({ onExplorar }) => {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md px-8">
        <div className="bg-white p-12 rounded-full shadow-2xl inline-block mb-8 hover:scale-105 transition-transform">
          <Heart className="w-20 h-20 text-[#B83227]" />
        </div>
        
        <h2 className="text-3xl font-bold text-[#5D2E1A] mb-4">
          No tienes favoritos
        </h2>
        
        <p className="text-[#5D2E1A]/70 text-lg mb-8 leading-relaxed">
          Explora platillos y agrega tus favoritos para verlos aquí
        </p>
        
        <button
          onClick={onExplorar}
          className="bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 hover:scale-105 transition-all inline-flex items-center gap-3 shadow-lg"
        >
          <Search className="w-5 h-5" />
          <span>Explorar platillos</span>
        </button>
      </div>
    </div>
  );
};

// ✅ CORRECCIÓN: Cambiar botón por div para evitar botón dentro de botón
const FavoritoCard = ({ platillo, index, onEliminar, onVerDetalles }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100 + index * 100);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-500 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div
        onClick={() => onVerDetalles(platillo)}
        className="w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left cursor-pointer"
      >
        <div className="bg-gradient-to-br from-[#B83227]/20 to-[#E85D4F]/10 p-4 rounded-2xl flex-shrink-0">
          <span className="text-4xl">🍽️</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-[#5D2E1A] mb-1 truncate">
            {platillo.nombre}
          </h3>
          <p className="text-sm text-[#5D2E1A]/60 line-clamp-2 mb-2">
            {platillo.descripcion || 'Platillo tradicional'}
          </p>
          <div className="flex items-center gap-2 text-[#2E7D32]">
            <DollarSign className="w-4 h-4" />
            <span className="font-bold">
              ${platillo.precio?.toFixed(0) || '0'} MXN
            </span>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onEliminar(platillo.id);
          }}
          className="p-3 hover:bg-red-50 rounded-xl transition-colors flex-shrink-0"
        >
          <Heart className="w-7 h-7 text-[#B83227] fill-[#B83227]" />
        </button>
      </div>
    </div>
  );
};

// Dish Details Modal Component
const DishDetailsModal = ({ platillo, onClose, onFavoritoChanged }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);
  const [slideIn, setSlideIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setSlideIn(true), 10);
    checkIfFavorite();
  }, []);

  const checkIfFavorite = async () => {
    try {
      const userId = localStorage.getItem('user_id');
      
      if (userId && platillo.id) {
        const esFav = await favoritoService.esFavorito(userId, platillo.id);
        setIsFavorite(esFav);
      }
    } catch (error) {
      console.error('Error verificando favorito:', error);
    }
  };

  const toggleFavorite = async () => {
    if (isLoadingFavorite) return;
    
    setIsLoadingFavorite(true);
    
    try {
      const userId = localStorage.getItem('user_id');
      
      if (!userId) throw new Error('No se encontró el usuario');
      
      if (isFavorite) {
        await favoritoService.eliminarFavorito(userId, platillo.id);
      } else {
        await favoritoService.agregarFavorito(userId, platillo.id);
      }
      
      setIsFavorite(!isFavorite);
      onFavoritoChanged();
      
      showNotification(
        isFavorite ? 'Eliminado de favoritos' : 'Agregado a favoritos',
        isFavorite ? 'info' : 'success'
      );
    } catch (error) {
      console.error('Error:', error);
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  const openMaps = () => {
    const lat = 17.0654;
    const lng = -96.7236;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  const shareContent = () => {
    const text = `¡Mira este platillo delicioso! 🍽️\n\n${platillo.nombre}\n${platillo.descripcion || ''}\n\nPrecio: $${platillo.precio?.toFixed(0) || '0'} MXN\n\nDescúbrelo en Sabor Oaxaca 🌮`;
    
    if (navigator.share) {
      navigator.share({
        title: platillo.nombre,
        text: text
      }).catch(err => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(text);
      showNotification('Texto copiado al portapapeles', 'success');
    }
  };

  const showNotification = (message, type) => {
    const colors = {
      success: '#2E7D32',
      error: '#B83227',
      info: '#5D2E1A'
    };
    
    const notification = document.createElement('div');
    notification.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${colors[type]};
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideDown 0.3s ease-out;
        font-weight: 500;
      ">
        ${message}
      </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[9999] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className={`bg-gradient-to-br from-white via-[#FFF5E1] to-white rounded-t-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl transition-transform duration-400 ${
          slideIn ? 'translate-y-0' : 'translate-y-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          {/* Handle */}
          <div className="flex justify-center mb-5">
            <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-[#F4A300]/20 to-[#FF8C00]/10 rounded-full flex items-center justify-center shadow-lg mb-5">
              <span className="text-5xl">🍽️</span>
            </div>
            <h2 className="text-3xl font-bold text-[#5D2E1A] mb-3">
              {platillo.nombre}
            </h2>
            <span className="inline-block bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white text-sm font-bold px-4 py-2 rounded-full">
              Auténtico de Oaxaca
            </span>
          </div>

          {/* Place Card */}
          <div className="bg-gradient-to-br from-[#F4A300]/10 to-[#FF8C00]/5 rounded-2xl p-4 mb-6 border border-[#F4A300]/30">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🏪</span>
              <div>
                <p className="text-xs text-[#5D2E1A]/60 font-semibold mb-1">
                  Disponible en
                </p>
                <p className="text-base font-bold text-[#5D2E1A]">
                  Restaurante Tradicional Oaxaqueño
                </p>
              </div>
            </div>
          </div>

          {/* Price & Rating */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-2xl p-4 text-center border border-green-200">
              <DollarSign className="w-7 h-7 text-green-700 mx-auto mb-2" />
              <p className="text-xs text-green-700 font-semibold mb-1">Precio</p>
              <p className="text-sm font-bold text-green-700">
                ${platillo.precio?.toFixed(0) || '0'} MXN
              </p>
            </div>
            <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-2xl p-4 text-center border border-yellow-200">
              <Star className="w-7 h-7 text-[#F4A300] mx-auto mb-2 fill-[#F4A300]" />
              <p className="text-xs text-[#F4A300] font-semibold mb-1">Calificación</p>
              <div className="flex items-center justify-center gap-1">
                <p className="text-sm font-bold text-[#F4A300]">4.8</p>
                <span>⭐</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl p-5 mb-6 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-6 h-6 text-[#F4A300]" />
              <h3 className="text-xl font-bold text-[#5D2E1A]">Descripción</h3>
            </div>
            <p className="text-[#5D2E1A]/80 leading-relaxed">
              {platillo.descripcion || 
                'Un platillo tradicional de la rica gastronomía oaxaqueña, preparado con recetas ancestrales que han pasado de generación en generación.'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={openMaps}
              className="flex-[2] bg-gradient-to-r from-[#F4A300] to-[#FF8C00] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg"
            >
              <MapPin className="w-5 h-5" />
              <span>Cómo llegar</span>
            </button>
            
            <button
              onClick={toggleFavorite}
              disabled={isLoadingFavorite}
              className="bg-white border-2 border-[#F4A300] p-4 rounded-2xl hover:bg-gray-50 transition-colors shadow-lg disabled:opacity-50"
            >
              {isLoadingFavorite ? (
                <Loader2 className="w-6 h-6 text-[#B83227] animate-spin" />
              ) : (
                <Heart className={`w-6 h-6 ${isFavorite ? 'text-[#B83227] fill-[#B83227]' : 'text-[#B83227]'}`} />
              )}
            </button>
            
            <button
              onClick={shareContent}
              className="bg-white border-2 border-[#F4A300] p-4 rounded-2xl hover:bg-gray-50 transition-colors shadow-lg"
            >
              <Share2 className="w-6 h-6 text-[#F4A300]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FavoritoPage;