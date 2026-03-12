import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
})

export interface QueryRequest {
  question: string
  user_id?: number
  stream?: boolean
}

export interface QueryResponse {
  answer: string
  visualization?: any
  reasoning?: string[]
  intent: string
  tokens_used: number
}

export const queryApi = {
  ask: (data: QueryRequest) => api.post<QueryResponse>('/query', data)
}

export const reportsApi = {
  list: () => api.get('/reports'),
  get: (id: number) => api.get(`/reports/${id}`),
  create: (data: any) => api.post('/reports', data),
  generate: (id: number) => api.post(`/reports/${id}/generate`),
  createAndGenerate: (data: any) => api.post('/reports/generate', data)
}

export const datasourcesApi = {
  list: () => api.get('/datasources'),
  create: (data: any) => api.post('/datasources', data)
}
