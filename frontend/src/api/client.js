import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
})

export const getApiError = (error, fallback) => {
  const message = error.response?.data?.message
  return Array.isArray(message) ? message.join('. ') : message || fallback
}

export const authHeaders = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
})

export default api
