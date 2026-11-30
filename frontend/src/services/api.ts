import axios from 'axios';
import { toast } from 'react-toastify';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Rotas em que o 401 significa "senha errada", não "sessão expirada".
// Quem trata a mensagem é a própria tela de login/cadastro.
const isAuthRoute = (url?: string) =>
  !!url && (url.startsWith('/auth/login') || url.startsWith('/auth/register'));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 && isAuthRoute(error.config?.url)) {
      // deixa o formulário mostrar "Email ou senha inválidos"
    } else if (status === 401) {
      // sessão expirada: limpa o token e volta para o login
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } else if (error.response?.data?.error) {
      toast.error(error.response.data.error);
    } else {
      toast.error('Erro inesperado na requisição');
    }
    return Promise.reject(error);
  },
);

export default api;
