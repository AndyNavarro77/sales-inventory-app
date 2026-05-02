import api from './api'

const categoryService = {
  getAll: async () => {
    const response = await api.get('/categories')
    return response.data.data
  },

  create: async (categoryData) => {
    const response = await api.post('/categories', categoryData)
    return response.data.data
  },
}

export default categoryService