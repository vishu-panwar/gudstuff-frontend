import { apiFetch } from './api'

export interface DashboardStats {
  users: {
    total: number
    active: number
    verified: number
    newThisMonth: number
  }
  orders: {
    total: number
    pending: number
    completed: number
  }
  revenue: {
    total: number
    thisMonth: number
  }
  recentOrders: any[]
}

export interface User {
  _id: string
  name: string
  email: string
  role: string
  isActive: boolean
  isEmailVerified: boolean
  createdAt: string
}

export interface Order {
  _id: string
  userId: {
    name: string
    email: string
  }
  items: any[]
  totalAmount: number
  status: string
  createdAt: string
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiFetch<{ data: DashboardStats }>('/admin/stats')
  return response.data
}

export async function getAllUsers(params: {
  page?: number
  limit?: number
  search?: string
  status?: string
}): Promise<{ users: User[]; total: number; totalPages: number }> {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.append('page', params.page.toString())
  if (params.limit) queryParams.append('limit', params.limit.toString())
  if (params.search) queryParams.append('search', params.search)
  if (params.status) queryParams.append('status', params.status)

  const response = await apiFetch<{ data: { users: User[]; total: number; totalPages: number } }>(
    `/admin/users?${queryParams.toString()}`
  )
  return response.data
}

export async function getAllOrders(params: {
  page?: number
  limit?: number
  status?: string
}): Promise<{ orders: Order[]; total: number; totalPages: number }> {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.append('page', params.page.toString())
  if (params.limit) queryParams.append('limit', params.limit.toString())
  if (params.status) queryParams.append('status', params.status)

  const response = await apiFetch<{ data: { orders: Order[]; total: number; totalPages: number } }>(
    `/admin/orders?${queryParams.toString()}`
  )
  return response.data
}

export async function updateUserStatus(userId: string, isActive: boolean): Promise<void> {
  await apiFetch(`/admin/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive })
  })
}

export async function deleteUser(userId: string): Promise<void> {
  await apiFetch(`/admin/users/${userId}`, {
    method: 'DELETE'
  })
}

export async function updateOrderStatus(orderId: string, status: string): Promise<void> {
  await apiFetch(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
}

export async function getAnalytics(period: string = '7days'): Promise<any> {
  const response = await apiFetch<{ data: any }>(`/admin/analytics?period=${period}`)
  return response.data
}
