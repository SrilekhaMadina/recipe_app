import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
})

export async function fetchRecipes(page = 1, limit = 15) {
  const res = await api.get('/api/recipes', {params: {page, limit}})
  return res.data
}

export async function searchRecipes(params = {}) {
  // remove empty
  const q = {}
  Object.keys(params).forEach(k => {
    const v = params[k]
    if (v !== undefined && v !== null && String(v).trim() !== '') q[k] = v
  })
  const res = await api.get('/api/recipes/search', {params: q})
  return res.data
}
