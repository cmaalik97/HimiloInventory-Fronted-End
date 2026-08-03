import { client } from './client'

export const managerApi = {
  dashboard: () => client.get('/manager/dashboard').then((r) => r.data),
  warehouseSummary: () => client.get('/manager/warehouse-summary').then((r) => r.data),
  branchPerformance: () => client.get('/manager/branch-performance').then((r) => r.data),
  itemReports: () => client.get('/manager/item-reports').then((r) => r.data),
  stockReports: () => client.get('/manager/stock-reports').then((r) => r.data),
  stockDetail: (stockName) =>
    client.get(`/manager/stock-reports/${encodeURIComponent(stockName)}`).then((r) => r.data),
}
