
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://crimevision-gymw.onrender.com',
  timeout: 20000,
})

// Automatically attach the login token to every API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crimevision_token')

  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle expired or invalid login sessions.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('crimevision_token')
      sessionStorage.removeItem('crimevision-session')
      sessionStorage.removeItem('crimevision-user')

      if (
        typeof window !== 'undefined' &&
        !window.location.pathname.includes('/login')
      ) {
        window.dispatchEvent(
          new CustomEvent('crimevision:session-expired')
        )
      }
    }

    return Promise.reject(error)
  }
)

export default api
