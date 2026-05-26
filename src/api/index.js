import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

api.interceptors.response.use(res => res.data, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('user_token')
  }
  return Promise.reject(err)
})

export default api