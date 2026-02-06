/* src/api/axios.js
import axios from 'axios';

const raw = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// fuerza /api
const baseURL = raw.endsWith('/api')
  ? raw
  : `${raw.replace(/\/$/, '')}/api`;

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  const url = config.url || '';
  const isAuth = url.startsWith('/auth/');
  const isPublic = url.startsWith('/onboarding/preguntas');

  if (token && !isAuth && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});


api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      localStorage.removeItem('usuarioId');
    }
    return Promise.reject(err);
  }
);

export default api;*/

// src/api/axios.js



// Adjunta token si existe

/*api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('Error en la petición:', err);
    return Promise.reject(err);
  }
);

export default api;


import axios from 'axios';

// Vite: lee VITE_API_URL desde .env (ej: http://localhost:8080/api)
const baseURL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:8080/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token JWT en cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores y token expirado
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      localStorage.removeItem('usuarioId');
      localStorage.removeItem('user_id');
      localStorage.removeItem('user_name');
      window.location.href = '/login';
    }

    console.error('Error en la petición:', error);
    return Promise.reject(error);
  }
);

export default api;
*/
////////////BUENA VERSION /////////////
/*import axios from 'axios';

const raw = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const baseURL = raw.endsWith('/api') ? raw : `${raw.replace(/\/$/, '')}/api`;

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;

    // 👇 si el token expiró o no sirve, no te quedes “atorada” con ese token
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      localStorage.removeItem('usuarioId');
      // si usas react-router, normalmente haces navigate
      window.location.href = '/login';
    }

    console.error('Error en la petición:', err);
    return Promise.reject(err);
  }
);

export default api;
*/

// src/api/axios.js


/*
import axios from "axios";

const raw = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const baseURL = raw.endsWith("/api") ? raw : `${raw.replace(/\/$/, "")}/api`;

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Endpoints públicos (NO deben mandar Authorization)
const isPublicAuthEndpoint = (url = "") => {
  // url viene como "/auth/login", "/auth/forgot-password", etc.
  return (
    url.startsWith("/auth/") ||
    url.startsWith("/api/auth/") // por si alguna vez mandas url absoluta interna
  );
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const url = config.url || "";

  // ✅ NO adjuntar token en /auth/*
  if (token && !isPublicAuthEndpoint(url)) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const url = err?.config?.url || "";

    // ✅ Si el error es en /auth/* NO redirijas
    if ((status === 401 || status === 403) && !isPublicAuthEndpoint(url)) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      localStorage.removeItem("usuarioId");
      localStorage.removeItem("user_id");
      localStorage.removeItem("user_name");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

export default api;
*/



// src/api/axios.js
import axios from "axios";

const raw = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const baseURL = raw.endsWith("/api") ? raw : `${raw.replace(/\/$/, "")}/api`;

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Endpoints públicos (NO deben mandar Authorization)
const isPublicAuthEndpoint = (url = "") => {
  return (
    url.startsWith("/auth/") ||
    url.startsWith("/api/auth/") // por si alguna vez mandas url absoluta interna
  );
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const url = config.url || "";

  // ✅ NO adjuntar token en /auth/*
  if (token && !isPublicAuthEndpoint(url)) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  } else if (config.headers?.Authorization) {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const url = err?.config?.url || "";

    // ✅ Si el error es en /auth/* NO redirijas
    if ((status === 401 || status === 403) && !isPublicAuthEndpoint(url)) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      localStorage.removeItem("usuarioId");
      localStorage.removeItem("user_id");
      localStorage.removeItem("user_name");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

// ✅ Export BOTH (para evitar el error de "no default export" si algún módulo importa distinto)
export { api };
export default api;

