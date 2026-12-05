import { apiFetch } from './api'

export interface DashboardStats {
  totalOrders: number
  totalSpent: number
  savedFavorites: number
}

export interface Order {
  _id: string
  orderNumber: string
  items: Array<{
    productName: string
    quantity: number
    price: number
  }>
  total: number
  status: string
  createdAt: string
  updatedAt: string
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await apiFetch<{ success: boolean; data: DashboardStats }>('/dashboard/stats')
  return response.data
}

export async function fetchUserOrders(): Promise<Order[]> {
  const response = await apiFetch<{ success: boolean; data: { orders: Order[] } }>('/dashboard/orders')
  return response.data.orders
}

export async function fetchUserProfile() {
  const response = await apiFetch<{ success: boolean; data: { user: any } }>('/dashboard/profile')
  return response.data.user
}
