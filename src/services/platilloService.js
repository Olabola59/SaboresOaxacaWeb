/*import api from '../api/axios';

export const platilloService = {
  async getAll() {
    const res = await api.get('/platillos');
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/platillos/${id}`);
    return res.data;
  },

  async getPorLugar(lugarId) {
    const res = await api.get(`/platillos/lugar/${lugarId}`);
    return res.data;
  },

  async getRecomendados(usuarioId) {
    const res = await api.get(`/platillos/recomendados/${usuarioId}`);
    return res.data;
  },

  async getPorCategoria(categoria) {
    const res = await api.get('/platillos/categoria', { params: { categoria } });
    return res.data;
  },

  async create(platillo) {
    const res = await api.post('/platillos', platillo);
    return res.data;
  },

  async update(id, platillo) {
    const res = await api.put(`/platillos/${id}`, platillo);
    return res.data;
  },

  async remove(id) {
    await api.delete(`/platillos/${id}`);
    return true;
  },

  uploadFoto: async (platilloId, file) => {
    const formData = new FormData();
    formData.append('foto', file);

    const res = await api.post(`/platillos/${platilloId}/foto`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return res.data;
  },

};
*/

import api from '../api/axios';

export const platilloService = {
  async getAll() {
    const res = await api.get('/platillos');
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/platillos/${id}`);
    return res.data;
  },

  async getPorLugar(lugarId) {
    const res = await api.get(`/platillos/lugar/${lugarId}`);
    return res.data;
  },

  async getRecomendados(usuarioId) {
    const res = await api.get(`/platillos/recomendados/${usuarioId}`);
    return res.data;
  },

  async getPorCategoria(categoria) {
    const res = await api.get('/platillos/categoria', { params: { categoria } });
    return res.data;
  },

  async create(platillo) {
    const res = await api.post('/platillos', platillo);
    return res.data;
  },

  // ✅ NUEVO: crear platillo + foto en una sola petición
  async createConFoto(platillo, file) {
    const formData = new FormData();

    // parte JSON
    formData.append(
      'platillo',
      new Blob([JSON.stringify(platillo)], { type: 'application/json' })
    );

    // parte archivo (opcional)
    if (file) formData.append('foto', file);

    const res = await api.post('/platillos/con-foto', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return res.data;
  },

  async update(id, platillo) {
    const res = await api.put(`/platillos/${id}`, platillo);
    return res.data;
  },

  async remove(id) {
    await api.delete(`/platillos/${id}`);
    return true;
  },

  uploadFoto: async (platilloId, file) => {
    const formData = new FormData();
    formData.append('foto', file);

    const res = await api.post(`/platillos/${platilloId}/foto`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return res.data;
  },
};
