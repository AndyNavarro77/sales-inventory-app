import axios from 'axios'

// Instancia separada — apunta al microservicio Python en puerto 8000
const analyticsApi = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

const analyticsService = {
  getSummary: async () => {
    const response = await analyticsApi.get('/analytics/summary')
    return response.data
  },

  getTrends: async (days = 30) => {
    const response = await analyticsApi.get('/analytics/trends', { params: { days } })
    return response.data
  },

  getTopProducts: async (limit = 5) => {
    const response = await analyticsApi.get('/analytics/top-products', { params: { limit } })
    return response.data
  },

  getSalesByCategory: async () => {
    const response = await analyticsApi.get('/analytics/sales-by-category')
    return response.data
  },

  getStockForecast: async () => {
    const response = await analyticsApi.get('/analytics/stock-forecast')
    return response.data
  },
}

export default analyticsService