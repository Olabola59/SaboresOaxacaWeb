import api from '../api/axios';

export const lugarService = {
  // Obtener todos los lugares
  getAll: () => api.get('/lugares'),
  
  // Obtener lugar por ID
  getById: (id) => api.get(`/lugares/${id}`),
  
  // Crear lugar
  create: (lugar) => api.post('/lugares', lugar),
  
  // Actualizar lugar
  update: (id, lugar) => api.put(`/lugares/${id}`, lugar),
  
  // Eliminar lugar
  delete: (id) => api.delete(`/lugares/${id}`)
};