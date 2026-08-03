import { client } from './client'

export const adminApi = {
  listUsers: () => client.get('/admin/users').then((r) => r.data),
  createUser: (payload) => client.post('/admin/users', payload).then((r) => r.data),
  deleteUser: (id) => client.delete(`/admin/users/${id}`),
  resetPassword: (id, newPassword) => client.put(`/admin/users/${id}/password`, { newPassword }),

  listBranches: () => client.get('/admin/branches').then((r) => r.data),
  createBranch: (payload) => client.post('/admin/branches', payload).then((r) => r.data),
  updateBranch: (id, payload) => client.put(`/admin/branches/${id}`, payload).then((r) => r.data),
  deleteBranch: (id) => client.delete(`/admin/branches/${id}`),

  listStockLocations: () => client.get('/admin/stock-locations').then((r) => r.data),
  createStockLocation: (payload) => client.post('/admin/stock-locations', payload).then((r) => r.data),
  deleteStockLocation: (id) => client.delete(`/admin/stock-locations/${id}`),

  allReports: () => client.get('/admin/reports').then((r) => r.data),
}
