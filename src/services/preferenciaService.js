/*import api from '../api/axios';

export const preferenciaService = {
  // --- Usuario ---
  listarPorUsuario: (usuarioId) => api.get(`/preferencias/usuarios/${usuarioId}`),
  
  agregarAUsuario: (usuarioId, palabraId) => 
    api.post(`/preferencias/usuarios/${usuarioId}/add`, { palabraId }),
  
  quitarDeUsuario: (usuarioId, palabraId) => 
    api.delete(`/preferencias/usuarios/${usuarioId}/remove/${palabraId}`),
  
  // --- Lugar ---
  listarPorLugar: (lugarId) => api.get(`/preferencias/lugares/${lugarId}`),
  
  agregarALugar: (lugarId, palabraId) => 
    api.post(`/preferencias/lugares/${lugarId}/add`, { palabraId }),
  
  quitarDeLugar: (lugarId, palabraId) => 
    api.delete(`/preferencias/lugares/${lugarId}/remove/${palabraId}`)
};*/

import api from '../api/axios';

export const preferenciaService = {
  // --- Usuario ---
  listarPorUsuario: (usuarioId) => api.get(`/preferencias/usuarios/${usuarioId}`),

  agregarAUsuario: (usuarioId, palabraId) =>
    api.post(`/preferencias/usuarios/${usuarioId}/add`, { palabraId }),

  quitarDeUsuario: (usuarioId, palabraId) =>
    api.delete(`/preferencias/usuarios/${usuarioId}/remove/${palabraId}`),

  // --- Lugar ---
  listarPorLugar: (lugarId) => api.get(`/preferencias/lugares/${lugarId}`),

  agregarALugar: (lugarId, palabraId) =>
    api.post(`/preferencias/lugares/${lugarId}/add`, { palabraId }),

  quitarDeLugar: (lugarId, palabraId) =>
    api.delete(`/preferencias/lugares/${lugarId}/remove/${palabraId}`),

  // --- Platillo (NUEVO) ---
  listarPorPlatillo: (platilloId) => api.get(`/preferencias/platillos/${platilloId}`),

  agregarAPlatillo: (platilloId, palabraId) =>
    api.post(`/preferencias/platillos/${platilloId}/add`, { palabraId }),

  quitarDePlatillo: (platilloId, palabraId) =>
    api.delete(`/preferencias/platillos/${platilloId}/remove/${palabraId}`),
};
