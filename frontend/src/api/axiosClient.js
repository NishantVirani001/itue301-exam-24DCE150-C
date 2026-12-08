import axios from 'axios'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
})

axiosClient.interceptors.request.use((config) => {
  let token = null

  if (typeof localStorage !== 'undefined') {
    try {
      const auth = JSON.parse(localStorage.getItem('medislot-auth') || '{}')
      token = auth.token || localStorage.getItem('token')
    } catch {
      token = localStorage.getItem('token')
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export const getApiError = (error, fallback) => {
  const message = error.response?.data?.message
  return Array.isArray(message) ? message.join('. ') : message || fallback
}

export default axiosClient
