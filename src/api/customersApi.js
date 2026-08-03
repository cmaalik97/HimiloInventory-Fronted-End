import { client } from './client'

export function listCustomers(branchId) {
  const params = branchId ? { branchId } : {}
  return client.get('/customers', { params }).then((r) => r.data)
}
