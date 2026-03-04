import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 403) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  registerAdmin: (data) => api.post('/auth/register/admin', data),
  login: (data) => api.post('/auth/login', data),
}

// Tasks
export const taskApi = {
  getAll: () => api.get('/tasks/get'),
  getById: (id) => api.get(`/tasks/get/${id}`),
  create: (data) => api.post('/tasks/create', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  getHistory: (id) => api.get(`/tasks/${id}/history`),
  getCompleted: () => api.get('/tasks/completed'),
  getDashboard: () => api.get('/tasks/dashboard'),
}

// Users
export const userApi = {
  getAll: () => api.get('/users/get'),
  getById: (id) => api.get(`/users/get/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  deactivate: (id) => api.put(`/users/${id}/deactivate`),
  activate: (id) => api.put(`/users/${id}/activate`),
}

export default api
