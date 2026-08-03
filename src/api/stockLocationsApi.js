import { client } from './client'

export function listStockLocations() {
  return client.get('/stock-locations').then((r) => r.data)
}
