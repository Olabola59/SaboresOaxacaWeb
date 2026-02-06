// ResenaService.js
const BASE_URL = 'http://localhost:8080/api/resenas';

class ResenaService {
  // Crear una nueva reseña
  async crearResena({ usuarioId, platilloId, calificacion, comentario = '' }) {
    try {
      console.log('📤 Creando reseña - Usuario:', usuarioId, 'Platillo:', platilloId, 'Calificación:', calificacion);

      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usuarioId,
          platilloId,
          calificacion,
          comentario: comentario || '',
        }),
      });

      console.log('📥 Status:', response.status);

      if (response.status === 201 || response.status === 200) {
        const data = await response.json();
        console.log('✅ Reseña creada exitosamente:', data.id);
        return data;
      } else {
        console.log('❌ Error al crear reseña:', response.status);
        throw new Error(`Error al crear reseña: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Excepción al crear reseña:', error);
      throw error;
    }
  }

  // Obtener todas las reseñas de un platillo
  async getResenasPorPlatillo(platilloId) {
    try {
      console.log('📤 Obteniendo reseñas del platillo:', platilloId);

      const response = await fetch(`${BASE_URL}/platillo/${platilloId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();
        console.log('✅', data.length, 'reseñas obtenidas');
        return data;
      } else {
        console.log('❌ Error al obtener reseñas:', response.status);
        throw new Error('Error al obtener reseñas del platillo');
      }
    } catch (error) {
      console.error('❌ Excepción al obtener reseñas:', error);
      throw error;
    }
  }

  // Verificar si el usuario ya tiene una reseña para este platillo
  async usuarioTieneResena(usuarioId, platilloId) {
    try {
      console.log('📤 Verificando si usuario', usuarioId, 'tiene reseña en platillo', platilloId);

      const response = await fetch(
        `${BASE_URL}/usuario/${usuarioId}/platillo/${platilloId}/existe`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const tieneResena = await response.json();
        console.log('✅ Usuario', tieneResena ? 'SÍ' : 'NO', 'tiene reseña');
        return tieneResena;
      } else {
        console.log('❌ Error al verificar reseña:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Excepción al verificar reseña:', error);
      return false;
    }
  }

  // Obtener todas las reseñas de un usuario
  async getResenasPorUsuario(usuarioId) {
    try {
      console.log('📤 Obteniendo reseñas del usuario:', usuarioId);

      const response = await fetch(`${BASE_URL}/usuario/${usuarioId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();
        console.log('✅', data.length, 'reseñas del usuario obtenidas');
        return data;
      } else {
        console.log('❌ Error al obtener reseñas del usuario:', response.status);
        throw new Error('Error al obtener reseñas del usuario');
      }
    } catch (error) {
      console.error('❌ Excepción al obtener reseñas del usuario:', error);
      throw error;
    }
  }

  // Obtener el promedio de calificación de un platillo
  async getPromedioCalificacion(platilloId) {
    try {
      console.log('📤 Obteniendo promedio de calificación del platillo:', platilloId);

      const response = await fetch(`${BASE_URL}/platillo/${platilloId}/promedio`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const promedio = await response.json();
        console.log('✅ Promedio obtenido:', promedio);
        return promedio;
      } else {
        console.log('❌ Error al obtener promedio:', response.status);
        return 0.0;
      }
    } catch (error) {
      console.error('❌ Excepción al obtener promedio:', error);
      return 0.0;
    }
  }

  // Obtener la cantidad de reseñas de un platillo
  async getCantidadResenas(platilloId) {
    try {
      console.log('📤 Obteniendo cantidad de reseñas del platillo:', platilloId);

      const response = await fetch(`${BASE_URL}/platillo/${platilloId}/cantidad`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const cantidad = await response.json();
        console.log('✅ Cantidad de reseñas:', cantidad);
        return cantidad;
      } else {
        console.log('❌ Error al obtener cantidad:', response.status);
        return 0;
      }
    } catch (error) {
      console.error('❌ Excepción al obtener cantidad:', error);
      return 0;
    }
  }

  // Actualizar una reseña existente
  async actualizarResena({ resenaId, calificacion, comentario = '' }) {
    try {
      console.log('📤 Actualizando reseña', resenaId);

      const response = await fetch(`${BASE_URL}/${resenaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          calificacion,
          comentario: comentario || '',
        }),
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();
        console.log('✅ Reseña actualizada exitosamente');
        return data;
      } else {
        console.log('❌ Error al actualizar reseña:', response.status);
        return null;
      }
    } catch (error) {
      console.error('❌ Excepción al actualizar reseña:', error);
      return null;
    }
  }

  // Eliminar una reseña
  async eliminarResena(resenaId) {
    try {
      console.log('📤 Eliminando reseña', resenaId);

      const response = await fetch(`${BASE_URL}/${resenaId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 204 || response.status === 200) {
        console.log('✅ Reseña eliminada exitosamente');
        return true;
      } else {
        console.log('❌ Error al eliminar reseña:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Excepción al eliminar reseña:', error);
      return false;
    }
  }

  // Obtener una reseña por ID
  async getResenaPorId(resenaId) {
    try {
      console.log('📤 Obteniendo reseña por ID:', resenaId);

      const response = await fetch(`${BASE_URL}/${resenaId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();
        console.log('✅ Reseña obtenida');
        return data;
      } else {
        console.log('❌ Error al obtener reseña:', response.status);
        return null;
      }
    } catch (error) {
      console.error('❌ Excepción al obtener reseña:', error);
      return null;
    }
  }

  // Obtener todas las reseñas
  async getAllResenas() {
    try {
      console.log('📤 Obteniendo todas las reseñas');

      const response = await fetch(BASE_URL, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();
        console.log('✅', data.length, 'reseñas totales obtenidas');
        return data;
      } else {
        console.log('❌ Error al obtener todas las reseñas:', response.status);
        throw new Error('Error al obtener todas las reseñas');
      }
    } catch (error) {
      console.error('❌ Excepción al obtener todas las reseñas:', error);
      throw error;
    }
  }

  // Obtener nombre de usuario por ID
  async getNombreUsuario(usuarioId) {
    try {
      console.log('📤 Obteniendo nombre del usuario:', usuarioId);

      const usuarioUrl = `http://localhost:8080/api/usuarios/${usuarioId}`;

      const response = await fetch(usuarioUrl, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Status:', response.status);

      if (response.status === 200) {
        const data = await response.json();

        // Intenta obtener el nombre del usuario
        const nombre =
          data.nombre ||
          data.username ||
          data.email?.split('@')[0] ||
          `Usuario ${usuarioId}`;

        console.log('✅ Nombre del usuario:', nombre);
        return nombre;
      } else {
        console.log('❌ Error al obtener usuario:', response.status);
        return `Usuario ${usuarioId}`;
      }
    } catch (error) {
      console.error('❌ Excepción al obtener nombre del usuario:', error);
      return `Usuario ${usuarioId}`;
    }
  }
}

// Exportar una instancia única del servicio
export default new ResenaService();