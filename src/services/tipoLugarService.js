import api from '../api/axios';

export const tipoLugarService = {
  async getAll() {
    const res = await api.get('/tipos-lugar');
    return res.data;
  },
};
