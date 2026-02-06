import api from '../api/axios';

export const authService = {
  // =========================
  // LOGIN con JWT
  // =========================
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { id, nombre, email: userEmail, token } = response.data;

      // Guardar token y datos del usuario
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify({ id, nombre, email: userEmail }));
      localStorage.setItem('usuarioId', String(id));

      // ✅ Compatibilidad con pantallas que usan keys antiguas
      localStorage.setItem('user_id', String(id));
      localStorage.setItem('user_name', nombre || 'Usuario');

      return { success: true, usuario: { id, nombre, email: userEmail }, token };
    } catch (error) {
      console.error('Error en login:', error);
      const message = error.response?.data?.message || 'Credenciales incorrectas';
      return { success: false, error: message };
    }
  },

  // =========================
  // REGISTER (SIN login automático)
  // Flujo: register -> correo -> verify -> login
  // =========================
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);

      // NO guardar token aquí aunque venga (evita entrar sin verificar)
      const usuario =
        response.data.usuario ??
        {
          id: response.data.id,
          nombre: response.data.nombre,
          email: response.data.email
        };

      const emailEnviado = !!response.data?.emailEnviado;

      return {
        success: true,
        usuario,
        emailEnviado,
        message: response.data?.message || 'Cuenta creada. Revisa tu correo para verificar tu cuenta.'
      };
    } catch (error) {
      console.error('Error en registro:', error);
      const message = error.response?.data?.message || 'Error al registrar usuario';
      return { success: false, error: message };
    }
  },

  // =========================
  // LOGOUT
  // =========================
  logout: () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
  },

  // Helper extra (por si quieres limpiar sesión sin “logout UI”)
  clearSession: () => {
    authService.logout();
  },

  // =========================
  // USUARIO ACTUAL
  // =========================
  getCurrentUser: () => {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  },

  getCurrentUserId: () => {
    const u = authService.getCurrentUser();
    if (u?.id) return Number(u.id);
    const fallback = localStorage.getItem('usuarioId') || localStorage.getItem('user_id');
    return fallback ? Number(fallback) : null;
  },

  // =========================
  // TOKEN / AUTH
  // =========================
  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    return localStorage.getItem('token') !== null;
  }
};





/*import api from '../api/axios';

export const authService = {
  // Login con JWT
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { id, nombre, email: userEmail, token } = response.data;

      // Guardar token y datos del usuario (formato nuevo)
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify({ id, nombre, email: userEmail }));
      localStorage.setItem('usuarioId', String(id));

      // ✅ Compatibilidad con pantallas que usan keys antiguas
      localStorage.setItem('user_id', String(id));
      localStorage.setItem('user_name', nombre || 'Usuario');

      return { success: true, usuario: { id, nombre, email: userEmail }, token };
    } catch (error) {
      console.error('Error en login:', error);
      const message = error.response?.data?.message || 'Credenciales incorrectas';
      return { success: false, error: message };
    }
  },

  // Registro con JWT
  /*
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { email } = response.data;

      // Después de registrar, hacer login automático
      const loginResult = await authService.login(email, userData.password);
      return loginResult;
    } catch (error) {
      console.error('Error en registro:', error);
      const message = error.response?.data?.message || 'Error al registrar usuario';
      return { success: false, error: message };
    }
  },


  // Registro con JWT
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);

      // ✅ Si el backend devuelve token en register, NO hacemos login (evita 403)
      if (response.data?.token) {
        // Tu backend a veces manda usuario completo, a veces solo id/nombre/email.
        const usuario =
          response.data.usuario ??
          {
            id: response.data.id,
            nombre: response.data.nombre,
            email: response.data.email
          };

        const token = response.data.token;

        // Guardar token y datos del usuario
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));
        localStorage.setItem('usuarioId', String(usuario.id));

        // ✅ Compatibilidad con pantallas que usan keys antiguas
        localStorage.setItem('user_id', String(usuario.id));
        localStorage.setItem('user_name', usuario.nombre || 'Usuario');

        return { success: true, usuario, token };
      }

      // 🔁 FALLBACK: si no viene token, entonces sí hacemos login automático
      const { email } = response.data;
      const loginResult = await authService.login(email, userData.password);
      return loginResult;

    } catch (error) {
      console.error('Error en registro:', error);
      const message = error.response?.data?.message || 'Error al registrar usuario';
      return { success: false, error: message };
    }
  },


  // Logout
  logout: () => {
    // ✅ Borra todo lo relacionado para evitar “usuario null”
    localStorage.removeItem('usuario');
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  },

  // Obtener ID usuario actual (helper)
  getCurrentUserId: () => {
    const u = authService.getCurrentUser();
    if (u?.id) return Number(u.id);
    const fallback = localStorage.getItem('usuarioId') || localStorage.getItem('user_id');
    return fallback ? Number(fallback) : null;
  },

  // Obtener token
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    return localStorage.getItem('token') !== null;
  }
};*/