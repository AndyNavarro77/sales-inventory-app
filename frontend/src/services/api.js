import axios from 'axios'

// Instancia base de axios apuntando al backend
const api = axios.create({
  baseURL: 'http://localhost:5130/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de request — agrega el token JWT automáticamente a cada llamada
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor de response — si el token expiró, redirige al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api