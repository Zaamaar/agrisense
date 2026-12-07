const BASE = import.meta.env.VITE_API_URL ?? ''

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Cannot reach the Farm with Plotly server. Is the backend running?')
  }
  if (res.status === 204) return null
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = body?.detail
    const message = Array.isArray(detail)
      ? detail.map((d) => `${d.loc?.slice(-1)[0]}: ${d.msg}`).join('; ')
      : detail || `Request failed (${res.status})`
    throw new Error(message)
  }
  return body
}

export const api = {
  listFarms: () => request('/api/farms'),
  getFarm: (id) => request(`/api/farms/${id}`),
  createFarm: (farm) => request('/api/farms', { method: 'POST', body: JSON.stringify(farm) }),
  updateFarm: (id, farm) => request(`/api/farms/${id}`, { method: 'PUT', body: JSON.stringify(farm) }),
  deleteFarm: (id) => request(`/api/farms/${id}`, { method: 'DELETE' }),
  getReport: (id) => request(`/api/farms/${id}/report`),
  ask: (id, question) => request(`/api/farms/${id}/advisor`, { method: 'POST', body: JSON.stringify({ question }) }),
  contact: (msg) => request('/api/contact', { method: 'POST', body: JSON.stringify(msg) }),
}
