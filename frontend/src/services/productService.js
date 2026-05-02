import api from './api'

const productService = {
  getAll: async (params = {}) => {
    const response = await api.get('/products', { params })
    return response.data.data  // { items, totalCount, page, pageSize, totalPages }
  },

  getById: async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data.data
  },

  getLowStock: async () => {
    const response = await api.get('/products/low-stock')
    return response.data.data
  },

  create: async (productData) => {
    const response = await api.post('/products', productData)
    return response.data.data
  },

  update: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData)
    return response.data.data
  },

  delete: async (id) => {
    const response = await api.delete(`/products/${id}`)
    return response.data
  },
}

export default productService