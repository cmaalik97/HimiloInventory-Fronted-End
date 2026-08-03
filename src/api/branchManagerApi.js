import { client } from './client'

function dateParams(from, to) {
  const params = {}
  if (from) params.from = from
  if (to) params.to = to
  return params
}

export const branchManagerApi = {
  pendingStockOuts: () => client.get('/branch-manager/pending-stock-outs').then((r) => r.data),
  recordAcceptance: (payload) => client.post('/branch-manager/acceptance', payload).then((r) => r.data),
  recordSale: (payload) => client.post('/branch-manager/sales', payload).then((r) => r.data),

  acceptanceHistory: (from, to) =>
    client.get('/branch-manager/history/acceptance', { params: dateParams(from, to) }).then((r) => r.data),
  salesHistory: (from, to) =>
    client.get('/branch-manager/history/sales', { params: dateParams(from, to) }).then((r) => r.data),
  deleteAcceptance: (id) => client.delete(`/branch-manager/history/acceptance/${id}`),
  deleteSale: (id) => client.delete(`/branch-manager/history/sales/${id}`),
  updateAcceptance: (id, payload) => client.put(`/branch-manager/history/acceptance/${id}`, payload).then((r) => r.data),
  updateSale: (id, payload) => client.put(`/branch-manager/history/sales/${id}`, payload).then((r) => r.data),

  inventory: () => client.get('/branch-manager/inventory').then((r) => r.data),
  debtSummary: () => client.get('/branch-manager/debt-summary').then((r) => r.data),

  recordRemainingStock: (payload) => client.post('/branch-manager/remaining-stock', payload).then((r) => r.data),
  remainingStockHistory: (from, to) =>
    client.get('/branch-manager/history/remaining-stock', { params: dateParams(from, to) }).then((r) => r.data),
  deleteRemainingStock: (id) => client.delete(`/branch-manager/history/remaining-stock/${id}`),
}
