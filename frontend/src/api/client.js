import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────
export const loginApi = (email, password) =>
  api.post('/auth/login', { email, password })

export const registerApi = (name, email, password) =>
  api.post('/auth/register', { name, email, password })

// ─── Tasks ────────────────────────────────────────────────────────────────
export const getTasksApi = (params = {}) =>
  api.get('/tasks', { params })

export const getTaskApi = (id) => api.get(`/tasks/${id}`)

export const createTaskApi = (data) => api.post('/tasks', data)

export const updateTaskApi = (id, status) =>
  api.patch(`/tasks/${id}`, { status })

export const deleteTaskApi = (id) => api.delete(`/tasks/${id}`)

// ─── Documents ────────────────────────────────────────────────────────────
export const getDocumentsApi = () => api.get('/documents')

export const uploadDocumentApi = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/documents', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteDocumentApi = (id) => api.delete(`/documents/${id}`)

// ─── Search ───────────────────────────────────────────────────────────────
export const searchApi = (q, top_k = 5) =>
  api.get('/search', { params: { q, top_k } })

// ─── Analytics ────────────────────────────────────────────────────────────
export const getAnalyticsApi = () => api.get('/analytics')

// ─── Users ────────────────────────────────────────────────────────────────
export const getUsersApi = () => api.get('/users')

export const getMeApi = () => api.get('/users/me')

export default api
