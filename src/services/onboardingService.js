import api from '../api/axios';

export const onboardingService = {
  // Obtener todas las preguntas del onboarding
  getPreguntas: () => api.get('/onboarding/preguntas'),
  
  // Obtener gustos/preferencias de un usuario
  getGustos: (usuarioId) => api.get(`/onboarding/gustos/${usuarioId}`),
  
  // Guardar preferencias del usuario
  guardarGustos: (usuarioId, preferencias) => 
    api.post(`/onboarding/gustos/${usuarioId}`, preferencias)
};