import api from '../api/axios';

export const usuarioService = {
  // Obtener todos los usuarios
  getAll: () => api.get('/usuarios'),
  
  // Obtener usuario por ID
  getById: (id) => api.get(`/usuarios/${id}`),
  
  // Obtener usuario por email
  getByEmail: (email) => api.get(`/usuarios/email/${email}`),
  
  // Buscar usuarios por nombre
  buscarPorNombre: (nombre) => api.get(`/usuarios/buscar?nombre=${nombre}`),
  
  // Crear usuario
  create: (usuario) => api.post('/usuarios', usuario),
  
  // Actualizar usuario
  update: (id, usuario) => api.put(`/usuarios/${id}`, usuario),
  
  // Eliminar usuario
  delete: (id) => api.delete(`/usuarios/${id}`)
};