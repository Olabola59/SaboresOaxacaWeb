// src/components/CamaraPage.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { authService } from '../services/authService';

// Filtros predefinidos (se aplican en canvas para imagen y como CSS filter para preview de video)
const FOOD_FILTERS = [
  { id: 'none', name: 'Original', icon: '⭕', filter: 'none' },
  { id: 'vibrant', name: 'Vibrante', icon: '🌟', filter: 'contrast(1.1) saturate(1.4) brightness(1.05)' },
  { id: 'warm', name: 'Cálido', icon: '🔥', filter: 'sepia(0.15) saturate(1.3) brightness(1.05) contrast(1.05)' },
  { id: 'fresh', name: 'Fresco', icon: '🌿', filter: 'saturate(1.2) brightness(1.1) contrast(0.95) hue-rotate(-5deg)' },
  { id: 'delicious', name: 'Delicioso', icon: '😋', filter: 'contrast(1.15) saturate(1.5) brightness(1.03)' },
  { id: 'gourmet', name: 'Gourmet', icon: '👨‍🍳', filter: 'contrast(1.2) saturate(1.1) brightness(0.98) sepia(0.1)' },
  { id: 'sunset', name: 'Atardecer', icon: '🌅', filter: 'sepia(0.25) saturate(1.4) hue-rotate(-10deg) brightness(1.05)' },
  { id: 'vintage', name: 'Vintage', icon: '📷', filter: 'sepia(0.3) contrast(1.1) saturate(1.2) brightness(1.05)' },
  { id: 'crispy', name: 'Crujiente', icon: '✨', filter: 'contrast(1.25) saturate(1.3) brightness(1.08)' },
  { id: 'natural', name: 'Natural', icon: '🍃', filter: 'saturate(1.1) brightness(1.05) contrast(1.02)' }
];

// Imagen: reducir tamaño y exportar JPEG para evitar payload gigante
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

const dataURLToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl);
  return await res.blob();
};

const CameraPage = () => {
  const navigate = useNavigate();

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const [selectedFilter, setSelectedFilter] = useState('none');

  // Archivo seleccionado (imagen o video)
  const [selectedFile, setSelectedFile] = useState(null); // File
  const [fileKind, setFileKind] = useState(null); // "image" | "video" | null

  // Imagen
  const [rawImageSrc, setRawImageSrc] = useState(null);     // dataURL original
  const [finalImageSrc, setFinalImageSrc] = useState(null); // dataURL final (con filtro + resize)

  // Video
  const [videoObjectUrl, setVideoObjectUrl] = useState(null); // ObjectURL para preview

  const [showReviewModal, setShowReviewModal] = useState(false);

  const currentFilter = useMemo(
    () => FOOD_FILTERS.find(f => f.id === selectedFilter)?.filter || 'none',
    [selectedFilter]
  );

  // Aplicar filtro + resize SOLO para imagen
  useEffect(() => {
    const apply = async () => {
      if (fileKind !== 'image' || !rawImageSrc) {
        setFinalImageSrc(null);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = img.width;
        const h = img.height;
        const maxSide = Math.max(w, h);
        const scale = maxSide > MAX_DIMENSION ? (MAX_DIMENSION / maxSide) : 1;

        const newW = Math.round(w * scale);
        const newH = Math.round(h * scale);

        canvas.width = newW;
        canvas.height = newH;

        ctx.clearRect(0, 0, newW, newH);
        ctx.filter = currentFilter;
        ctx.drawImage(img, 0, 0, newW, newH);

        const out = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        setFinalImageSrc(out);
      };
      img.onerror = () => setFinalImageSrc(null);
      img.src = rawImageSrc;
    };

    apply();
  }, [rawImageSrc, currentFilter, fileKind]);

  const pickMedia = () => fileInputRef.current?.click();

  const clearAll = () => {
    setSelectedFilter('none');
    setSelectedFile(null);
    setFileKind(null);

    setRawImageSrc(null);
    setFinalImageSrc(null);

    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    setVideoObjectUrl(null);

    setShowReviewModal(false);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getUserId = () => {
    const u = authService.getCurrentUser?.();
    const stored = localStorage.getItem('usuarioId') || localStorage.getItem('user_id');
    return Number(u?.id || stored || 0) || null;
  };

  const handleSelectFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // reset previo
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    setVideoObjectUrl(null);
    setRawImageSrc(null);
    setFinalImageSrc(null);

    setSelectedFile(file);

    if (file.type.startsWith('image/')) {
      setFileKind('image');

      const reader = new FileReader();
      reader.onload = () => setRawImageSrc(reader.result);
      reader.readAsDataURL(file);
      return;
    }

    if (file.type.startsWith('video/')) {
      setFileKind('video');

      // ✅ validar duración < 30s
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = url;

      video.onloadedmetadata = () => {
        const duration = Number(video.duration || 0);
        if (Number.isFinite(duration) && duration > 30) {
          URL.revokeObjectURL(url);
          alert('❌ El video debe durar máximo 30 segundos.');
          clearAll();
          return;
        }

        // OK: guardar url para preview
        setVideoObjectUrl(url);
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        alert('❌ No se pudo leer el video.');
        clearAll();
      };

      return;
    }

    alert('❌ Solo se permite imagen o video.');
    clearAll();
  };

  const downloadImage = () => {
    if (!finalImageSrc) return;
    const a = document.createElement('a');
    a.href = finalImageSrc;
    a.download = `sabores_${Date.now()}.jpg`;
    a.click();
  };

  const downloadVideoOriginal = () => {
    if (!selectedFile || fileKind !== 'video') return;
    const url = URL.createObjectURL(selectedFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sabores_${Date.now()}.${(selectedFile.name.split('.').pop() || 'mp4')}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Modal para publicar reseña con media (imagen o video)
  const PublishReviewModal = ({ onClose, onDone }) => {
    const [platillos, setPlatillos] = useState([]);
    const [platilloId, setPlatilloId] = useState('');
    const [rating, setRating] = useState(5);
    const [comentario, setComentario] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      (async () => {
        try {
          const res = await api.get('/platillos');
          setPlatillos(Array.isArray(res.data) ? res.data : []);
        } catch {
          setPlatillos([]);
        }
      })();
    }, []);

    const submit = async () => {
      const userId = getUserId();
      if (!userId) return alert('Inicia sesión para publicar reseña.');
      if (!platilloId) return alert('Selecciona un platillo.');
      if (!selectedFile || !fileKind) return alert('Selecciona una imagen o video.');

      setLoading(true);
      try {
        // 1) Crear reseña (debe permitir múltiples en backend/BD)
        const res = await api.post('/resenas', {
          usuarioId: userId,
          platilloId: Number(platilloId),
          calificacion: Number(rating),
          comentario: comentario?.trim() || null
        });

        const created = res.data;
        const resenaId = created?.id;
        if (!resenaId) {
          alert('No se pudo obtener el ID de la reseña creada.');
          setLoading(false);
          return;
        }

        // 2) Subir media (imagen o video)
        const form = new FormData();

        if (fileKind === 'image') {
          // Subimos la imagen YA COMPRIMIDA (canvas) para evitar payload enorme
          if (!finalImageSrc) {
            alert('La imagen aún se está procesando. Intenta de nuevo.');
            setLoading(false);
            return;
          }
          const blob = await dataURLToBlob(finalImageSrc);
          form.append('file', blob, `resena_${resenaId}.jpg`);
        } else {
          // Video: subimos el archivo original (ya validamos <30s en frontend)
          form.append('file', selectedFile, selectedFile.name || `resena_${resenaId}.mp4`);
        }

        // ✅ Endpoint de media (debe existir en backend)
        await api.post(`/resenas/${resenaId}/media`, form, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        onDone?.();
      } catch (err) {
        // Mostrar más info si viene del backend
        const msg = err?.response?.data?.message || err?.message || 'Error publicando reseña';
        console.error(err);
        alert(`❌ ${msg}`);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
        <div className="bg-white rounded-t-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-center py-3 sticky top-0 bg-white z-10">
            <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-bold text-[#5D2E1A] text-lg">Publicar como reseña</div>
              <button
                onClick={onClose}
                className="px-3 py-2 rounded-xl hover:bg-black/5"
                disabled={loading}
              >
                ✕
              </button>
            </div>

            {/* Preview */}
            <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-black/5 flex items-center justify-center">
              {fileKind === 'image' && finalImageSrc ? (
                <img src={finalImageSrc} alt="final" className="w-full h-full object-contain" />
              ) : null}

              {fileKind === 'video' && videoObjectUrl ? (
                <video
                  src={videoObjectUrl}
                  controls
                  className="w-full h-full object-contain"
                  style={{ filter: currentFilter }}
                />
              ) : null}

              {!finalImageSrc && fileKind === 'image' ? (
                <div className="p-6 text-center text-gray-500">Procesando imagen...</div>
              ) : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#5D2E1A]">Platillo</label>
              <select
                value={platilloId}
                onChange={(e) => setPlatilloId(e.target.value)}
                className="w-full border border-black/10 rounded-xl p-3"
                disabled={loading}
              >
                <option value="">Selecciona un platillo...</option>
                {platillos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#5D2E1A]">Calificación</label>
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setRating(n)}
                    className={`px-4 py-2 rounded-xl border ${
                      rating === n ? 'bg-[#F59E0B] text-white' : 'bg-white'
                    }`}
                    disabled={loading}
                    type="button"
                  >
                    {n} ⭐
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#5D2E1A]">Comentario</label>
              <textarea
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                className="w-full border border-black/10 rounded-xl p-3 min-h-[90px]"
                placeholder="Escribe tu comentario..."
                disabled={loading}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={submit}
                className="flex-1 bg-[#F59E0B] text-white font-bold py-3 rounded-2xl disabled:opacity-60"
                disabled={loading}
                type="button"
              >
                {loading ? 'Publicando...' : '✅ Publicar reseña'}
              </button>

              <button
                onClick={onClose}
                className="px-6 py-3 rounded-2xl border border-black/10 disabled:opacity-60"
                disabled={loading}
                type="button"
              >
                Cancelar
              </button>
            </div>

            <div className="text-xs text-gray-500 pt-1">
              Se usa <b>/api/resenas</b> y luego <b>/api/resenas/{"{id}"}/media</b>.
            </div>
          </div>
        </div>
      </div>
    );
  };

  const canPublish =
    (fileKind === 'image' && !!finalImageSrc) ||
    (fileKind === 'video' && !!videoObjectUrl);

  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-0 bg-white z-10 border-b border-black/5">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="px-3 py-2 rounded-xl hover:bg-black/5" type="button">
            ←
          </button>
          <div>
            <div className="font-bold text-[#5D2E1A]">Editor de Imagen/Video</div>
            <div className="text-xs text-gray-500">Aplica filtros y publica como reseña o descarga</div>
          </div>
          <button onClick={clearAll} className="px-4 py-2 rounded-xl bg-black/5 hover:bg-black/10" type="button">
            Limpiar
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleSelectFile}
          className="hidden"
        />

        <canvas ref={canvasRef} className="hidden" />

        {!selectedFile ? (
          <div className="p-10 border border-dashed rounded-3xl text-center">
            <div className="text-4xl mb-3">📸🎥</div>
            <div className="font-bold text-[#5D2E1A] mb-2">Selecciona una imagen o video</div>
            <div className="text-sm text-gray-500">Video máximo 30 segundos</div>
            <button
              onClick={pickMedia}
              className="mt-4 px-6 py-3 rounded-2xl bg-[#F59E0B] text-white font-bold"
              type="button"
            >
              Elegir archivo
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-3xl overflow-hidden bg-black/5">
              {fileKind === 'image' ? (
                finalImageSrc ? (
                  <img src={finalImageSrc} alt="final" className="w-full max-h-[520px] object-contain" />
                ) : (
                  <div className="p-6 text-center text-gray-500">Procesando imagen...</div>
                )
              ) : null}

              {fileKind === 'video' ? (
                videoObjectUrl ? (
                  <video
                    src={videoObjectUrl}
                    controls
                    className="w-full max-h-[520px] object-contain"
                    style={{ filter: currentFilter }}
                  />
                ) : (
                  <div className="p-6 text-center text-gray-500">Cargando video...</div>
                )
              ) : null}
            </div>

            {/* Filtros */}
            <div className="flex gap-3 overflow-x-auto pb-2">
              {FOOD_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-4 py-3 rounded-2xl border whitespace-nowrap ${
                    selectedFilter === f.id
                      ? 'bg-[#F59E0B] text-white border-transparent'
                      : 'bg-white border-black/10'
                  }`}
                  type="button"
                >
                  <span className="mr-2">{f.icon}</span>
                  {f.name}
                </button>
              ))}
            </div>

            {/* Acciones */}
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => setShowReviewModal(true)}
                className="flex-1 min-w-[220px] py-4 rounded-2xl bg-[#F59E0B] text-white font-bold disabled:opacity-60"
                disabled={!canPublish}
                type="button"
              >
                Publicar como reseña
              </button>

              {fileKind === 'image' ? (
                <button
                  onClick={downloadImage}
                  className="px-6 py-4 rounded-2xl border border-black/10 disabled:opacity-60"
                  disabled={!finalImageSrc}
                  type="button"
                >
                  Descargar
                </button>
              ) : (
                <button
                  onClick={downloadVideoOriginal}
                  className="px-6 py-4 rounded-2xl border border-black/10 disabled:opacity-60"
                  disabled={!videoObjectUrl}
                  type="button"
                  title="Nota: descargar video con filtros requeriría procesamiento (ffmpeg)."
                >
                  Descargar (video original)
                </button>
              )}

              <button
                onClick={clearAll}
                className="px-6 py-4 rounded-2xl border border-black/10"
                type="button"
              >
                Cancelar
              </button>
            </div>

            {fileKind === 'video' ? (
              <div className="text-xs text-gray-500">
                Nota: el filtro se aplica para vista previa. Para “descargar video con filtros” se necesita procesamiento
                (por ejemplo ffmpeg en backend). Si quieres, lo implementamos del lado servidor.
              </div>
            ) : null}
          </div>
        )}
      </div>

      {showReviewModal && (
        <PublishReviewModal
          onClose={() => setShowReviewModal(false)}
          onDone={() => {
            setShowReviewModal(false);
            clearAll();
            alert('✅ Reseña publicada.');
          }}
        />
      )}
    </div>
  );
};

export default CameraPage;
