import api from '../api/axios';

export const rolService = {
  // Obtener todos los roles
  getAll: () => api.get('/roles'),
  
  // Obtener rol por ID
  getById: (id) => api.get(`/roles/${id}`),
  
  // Obtener rol por nombre
  getByNombre: (nombre) => api.get(`/roles/nombre/${nombre}`),
  
  // Crear rol
  create: (rol) => api.post('/roles', rol),
  
  // Actualizar rol
  update: (id, rol) => api.put(`/roles/${id}`, rol),
  
  // Eliminar rol
  delete: (id) => api.delete(`/roles/${id}`)
};