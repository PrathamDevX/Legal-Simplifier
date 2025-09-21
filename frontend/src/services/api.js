import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for document processing
})

export const simplifyDocument = async (formData) => {
  try {
    const response = await api.post('/simplify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Failed to simplify document')
  }
}

export const askQuestion = async (question, documentText) => {
  try {
    const formData = new FormData()
    formData.append('question', question)
    formData.append('document_text', documentText)
    
    const response = await api.post('/ask', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Failed to get answer')
  }
}

export const healthCheck = async () => {
  try {
    const response = await api.get('/health')
    return response.data
  } catch (error) {
    throw new Error('Backend is not available')
  }
}
