// FavoritoService.js
class FavoritoService {
  constructor() {
    this.baseUrl = 'http://localhost:8080/api';
  }

  async getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async agregarFavorito(usuarioId, platilloId) {
    try {
      console.log('🔵 Agregando favorito:', { usuarioId, platilloId });
      
      const response = await fetch(`${this.baseUrl}/favoritos`, {
        method: 'POST',
        headers: await this.getAuthHeaders(),
        body: JSON.stringify({ usuarioId, platilloId })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Error al agregar favorito');
      }

      const data = await response.json();
      console.log('✅ Favorito agregado exitosamente');
      return data;
    } catch (error) {
      console.error('🔴 Error en agregarFavorito:', error);
      throw error;
    }
  }

  async eliminarFavorito(usuarioId, platilloId) {
    try {
      console.log('🔵 Eliminando favorito:', { usuarioId, platilloId });
      
      const response = await fetch(`${this.baseUrl}/favoritos/${usuarioId}/${platilloId}`, {
        method: 'DELETE',
        headers: await this.getAuthHeaders()
      });

      if (!response.ok && response.status !== 204) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Error al eliminar favorito');
      }

      console.log('✅ Favorito eliminado exitosamente');
      return true;
    } catch (error) {
      console.error('🔴 Error en eliminarFavorito:', error);
      throw error;
    }
  }

  async obtenerFavoritos(usuarioId) {
    try {
      console.log('🔵 Obteniendo favoritos del usuario:', usuarioId);
      
      const response = await fetch(`${this.baseUrl}/favoritos/usuario/${usuarioId}`, {
        headers: await this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Error al obtener favoritos');
      }

      const data = await response.json();
      const platillosIds = data.map(item => 
        item.platilloId || item.platillo_id || item.id
      );
      
      console.log('✅ Favoritos obtenidos:', platillosIds.length);
      return platillosIds;
    } catch (error) {
      console.error('🔴 Error en obtenerFavoritos:', error);
      return [];
    }
  }

  async esFavorito(usuarioId, platilloId) {
    try {
      console.log('🔵 Verificando si es favorito:', { usuarioId, platilloId });
      
      const response = await fetch(
        `${this.baseUrl}/favoritos/usuario/${usuarioId}/platillo/${platilloId}`,
        { headers: await this.getAuthHeaders() }
      );

      if (response.status === 404) {
        return false;
      }

      if (!response.ok) {
        return false;
      }
      
      const data = await response.json();
      const esFav = data.esFavorito || false;
      console.log('✅ Es favorito:', esFav);
      return esFav;
    } catch (error) {
      console.error('🔴 Error en esFavorito:', error);
      return false;
    }
  }

  async obtenerPlatillosFavoritos(usuarioId) {
    try {
      console.log('🔵 Obteniendo platillos favoritos del usuario:', usuarioId);
      
      const response = await fetch(
        `${this.baseUrl}/favoritos/usuario/${usuarioId}/platillos`,
        { headers: await this.getAuthHeaders() }
      );

      if (!response.ok) {
        throw new Error('Error al obtener platillos favoritos');
      }

      const platillos = await response.json();
      console.log('✅ Platillos favoritos obtenidos:', platillos.length);
      return platillos;
    } catch (error) {
      console.error('🔴 Error en obtenerPlatillosFavoritos:', error);
      return [];
    }
  }
}

export default FavoritoService;