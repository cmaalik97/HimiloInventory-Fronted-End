import { client } from './client'

function dateParams(from, to) {
  const params = {}
  if (from) params.from = from
  if (to) params.to = to
  return params
}

export const stockerApi = {
  dashboard: () => client.get('/stocker/dashboard').then((r) => r.data),

  createItem: (payload) => client.post('/stocker/items', payload).then((r) => r.data),
  stockOut: (payload) => client.post('/stocker/stock-out', payload).then((r) => r.data),
  lotsForItem: (itemName) =>
    client.get(`/stocker/items/${encodeURIComponent(itemName)}/lots`).then((r) => r.data),

  createdHistory: (from, to) =>
    client.get('/stocker/history/created', { params: dateParams(from, to) }).then((r) => r.data),
  stockedOutHistory: (from, to) =>
    client.get('/stocker/history/stocked-out', { params: dateParams(from, to) }).then((r) => r.data),
  deleteCreatedEntry: (id) => client.delete(`/stocker/history/created/${id}`),
  deleteStockOutEntry: (id) => client.delete(`/stocker/history/stocked-out/${id}`),
  updateCreatedEntry: (id, payload) => client.put(`/stocker/history/created/${id}`, payload).then((r) => r.data),
  updateStockOutEntry: (id, payload) => client.put(`/stocker/history/stocked-out/${id}`, payload).then((r) => r.data),

  inventory: () => client.get('/stocker/inventory').then((r) => r.data),
}
