import api from './api'

const saleService = {
  getAll: async (params = {}) => {
    const response = await api.get('/sales', { params })
    return response.data.data
  },

  getById: async (id) => {
    const response = await api.get(`/sales/${id}`)
    return response.data.data
  },

  create: async (saleData) => {
    const response = await api.post('/sales', saleData)
    return response.data.data
  },

  cancel: async (id) => {
    const response = await api.delete(`/sales/${id}/cancel`)
    return response.data
  },
}

export default saleService