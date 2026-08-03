import { client } from './client'

function dateParams(from, to) {
  const params = {}
  if (from) params.from = from
  if (to) params.to = to
  return params
}

export const receiverManagerApi = {
  dashboard: () => client.get('/receiver-manager/dashboard').then((r) => r.data),

  addDebt: (payload) => client.post('/receiver-manager/debts', payload).then((r) => r.data),
  receivePayment: (payload) => client.post('/receiver-manager/payments', payload).then((r) => r.data),

  debtHistory: (from, to) =>
    client.get('/receiver-manager/history/debts', { params: dateParams(from, to) }).then((r) => r.data),
  paymentHistory: (from, to) =>
    client.get('/receiver-manager/history/payments', { params: dateParams(from, to) }).then((r) => r.data),
  deleteDebt: (id) => client.delete(`/receiver-manager/history/debts/${id}`),
  deletePayment: (id) => client.delete(`/receiver-manager/history/payments/${id}`),
  updateDebt: (id, payload) => client.put(`/receiver-manager/history/debts/${id}`, payload).then((r) => r.data),
  updatePayment: (id, payload) => client.put(`/receiver-manager/history/payments/${id}`, payload).then((r) => r.data),

  customers: () => client.get('/receiver-manager/customers').then((r) => r.data),
}
