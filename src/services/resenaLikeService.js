// ResenaLikeService.js
const BASE_URL = 'http://localhost:8080/api/resenas';

class ResenaLikeService {
  // Obtener likes de una reseña (total y si yo le di like)
  async getLikes(resenaId, usuarioId = null) {
    try {
      const url = usuarioId
        ? `${BASE_URL}/${resenaId}/likes?usuarioId=${usuarioId}`
        : `${BASE_URL}/${resenaId}/likes`;

      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.status === 200) {
        return await res.json(); // { total, likedByMe }
      }
      return { total: 0, likedByMe: false };
    } catch (e) {
      console.error('❌ Error getLikes:', e);
      return { total: 0, likedByMe: false };
    }
  }

  // Toggle like (si ya existe lo quita, si no existe lo agrega)
  async toggleLike(resenaId, usuarioId) {
    try {
      const res = await fetch(`${BASE_URL}/${resenaId}/likes?usuarioId=${usuarioId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.status === 200) {
        return await res.json(); // { total, likedByMe }
      }

      throw new Error(`toggleLike status ${res.status}`);
    } catch (e) {
      console.error('❌ Error toggleLike:', e);
      throw e;
    }
  }
}

export default new ResenaLikeService();
