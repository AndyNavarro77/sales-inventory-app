import api from './api'

const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password })
    return response.data.data  // { token, username, email, role, expiresAt }
  },

  register: async (username, email, password) => {
    const response = await api.post('/auth/register', { username, email, password })
    return response.data.data
  },
}

export default authService