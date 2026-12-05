import { useState, useEffect } from 'react'
import Icon from './common/Icon'
import * as adminService from '../services/admin.service'
import { ProductManagement } from './ProductManagement'

interface AdminDashboardProps {
  userName: string
  onLogout: () => void
  onShop: () => void
}

export function AdminDashboard({ userName, onLogout, onShop }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'orders' | 'products' | 'analytics'>('overview')
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [toast, setToast] = useState('')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'Health Foods',
    price: '',
    stock: '',
    sku: '',
    weight: '',
    shelfLife: '',
    ingredients: ''
  })

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchStats()
    } else if (activeTab === 'users') {
      fetchUsers()
    } else if (activeTab === 'orders') {
      fetchOrders()
    } else if (activeTab === 'products') {
      fetchProducts()
    }
  }, [activeTab])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const data = await adminService.getDashboardStats()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
      // Set fallback mock data if API fails
      setStats({
        users: {
          total: 2450,
          active: 2100,
          verified: 2200,
          newThisMonth: 145
        },
        orders: {
          total: 1280,
          pending: 120,
          completed: 480,
          processing: 210
        },
        revenue: {
          total: 4850000,
          thisMonth: 485000
        },
        recentOrders: [
          {
            _id: '1',
            userId: { name: 'Rahul Sharma', email: 'rahul@example.com' },
            items: [{ name: 'Classic Jaggery Cubes' }],
            totalAmount: 1299,
            status: 'processing',
            paymentMethod: 'UPI',
            createdAt: new Date().toISOString()
          },
          {
            _id: '2',
            userId: { name: 'Aman Verma', email: 'aman@example.com' },
            items: [{ name: 'Ginger Jaggery Bites' }],
            totalAmount: 899,
            status: 'shipped',
            paymentMethod: 'COD',
            createdAt: new Date(Date.now() - 3600000).toISOString()
          },
          {
            _id: '3',
            userId: { name: 'Priya Singh', email: 'priya@example.com' },
            items: [{ name: 'Sesame Gud Chikki' }],
            totalAmount: 599,
            status: 'delivered',
            paymentMethod: 'Online',
            createdAt: new Date(Date.now() - 7200000).toISOString()
          },
          {
            _id: '4',
            userId: { name: 'Neha Gupta', email: 'neha@example.com' },
            items: [{ name: 'Jaggery Gift Box' }],
            totalAmount: 1199,
            status: 'pending',
            paymentMethod: 'UPI',
            createdAt: new Date(Date.now() - 10800000).toISOString()
          },
          {
            _id: '5',
            userId: { name: 'Rohan Mehta', email: 'rohan@example.com' },
            items: [{ name: 'Organic Jaggery Powder' }],
            totalAmount: 799,
            status: 'processing',
            paymentMethod: 'Online',
            createdAt: new Date(Date.now() - 14400000).toISOString()
          }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const data = await adminService.getAllUsers({ page: 1, limit: 10 })
      setUsers(data.users)
    } catch (error) {
      console.error('Failed to fetch users:', error)
      // Set fallback mock data if API fails
      setUsers([
        {
          _id: '1',
          name: 'Rahul Sharma',
          email: 'rahul.sharma@example.com',
          isActive: true,
          isEmailVerified: true,
          role: 'customer',
          createdAt: new Date().toISOString()
        },
        {
          _id: '2',
          name: 'Priya Singh',
          email: 'priya.singh@example.com',
          isActive: true,
          isEmailVerified: true,
          role: 'customer',
          createdAt: new Date().toISOString()
        },
        {
          _id: '3',
          name: 'Aman Verma',
          email: 'aman.verma@example.com',
          isActive: false,
          isEmailVerified: false,
          role: 'customer',
          createdAt: new Date().toISOString()
        },
        {
          _id: '4',
          name: 'Neha Gupta',
          email: 'neha.gupta@example.com',
          isActive: true,
          isEmailVerified: true,
          role: 'customer',
          createdAt: new Date().toISOString()
        },
        {
          _id: '5',
          name: 'Rohan Mehta',
          email: 'rohan.mehta@example.com',
          isActive: true,
          isEmailVerified: true,
          role: 'customer',
          createdAt: new Date().toISOString()
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const data = await adminService.getAllOrders({ page: 1, limit: 10 })
      setOrders(data.orders)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      // Set fallback mock data if API fails
      setOrders([
        {
          _id: '1',
          userId: { name: 'Rahul Sharma', email: 'rahul@example.com' },
          items: [{ name: 'Classic Jaggery Cubes', quantity: 2 }],
          totalAmount: 1299,
          status: 'processing',
          paymentMethod: 'UPI',
          createdAt: new Date().toISOString()
        },
        {
          _id: '2',
          userId: { name: 'Priya Singh', email: 'priya@example.com' },
          items: [{ name: 'Ginger Jaggery Bites', quantity: 1 }],
          totalAmount: 899,
          status: 'pending',
          paymentMethod: 'COD',
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          _id: '3',
          userId: { name: 'Aman Verma', email: 'aman@example.com' },
          items: [{ name: 'Sesame Gud Chikki', quantity: 3 }],
          totalAmount: 1499,
          status: 'shipped',
          paymentMethod: 'Online',
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          _id: '4',
          userId: { name: 'Neha Gupta', email: 'neha@example.com' },
          items: [{ name: 'Jaggery Gift Box', quantity: 1 }],
          totalAmount: 699,
          status: 'delivered',
          paymentMethod: 'UPI',
          createdAt: new Date(Date.now() - 172800000).toISOString()
        },
        {
          _id: '5',
          userId: { name: 'Siddharth Mehta', email: 'siddharth@example.com' },
          items: [{ name: 'Organic Jaggery Powder', quantity: 2 }],
          totalAmount: 1199,
          status: 'cancelled',
          paymentMethod: 'Online',
          createdAt: new Date(Date.now() - 259200000).toISOString()
        },
        {
          _id: '6',
          userId: { name: 'Anjali Reddy', email: 'anjali@example.com' },
          items: [{ name: 'Premium Gud Pack', quantity: 1 }],
          totalAmount: 1499,
          status: 'processing',
          paymentMethod: 'UPI',
          createdAt: new Date(Date.now() - 345600000).toISOString()
        },
        {
          _id: '7',
          userId: { name: 'Vikram Patel', email: 'vikram@example.com' },
          items: [{ name: 'Jaggery Tea Mix', quantity: 2 }],
          totalAmount: 399,
          status: 'shipped',
          paymentMethod: 'COD',
          createdAt: new Date(Date.now() - 432000000).toISOString()
        },
        {
          _id: '8',
          userId: { name: 'Kavya Nair', email: 'kavya@example.com' },
          items: [{ name: 'Coconut Jaggery Ladoo', quantity: 4 }],
          totalAmount: 799,
          status: 'delivered',
          paymentMethod: 'Online',
          createdAt: new Date(Date.now() - 518400000).toISOString()
        },
        {
          _id: '9',
          userId: { name: 'Arjun Kumar', email: 'arjun@example.com' },
          items: [{ name: 'Jaggery Energy Bars', quantity: 3 }],
          totalAmount: 599,
          status: 'pending',
          paymentMethod: 'UPI',
          createdAt: new Date(Date.now() - 604800000).toISOString()
        },
        {
          _id: '10',
          userId: { name: 'Meera Joshi', email: 'meera@example.com' },
          items: [{ name: 'Traditional Gud Mithai', quantity: 1 }],
          totalAmount: 1099,
          status: 'processing',
          paymentMethod: 'COD',
          createdAt: new Date(Date.now() - 691200000).toISOString()
        },
        {
          _id: '11',
          userId: { name: 'Rohan Desai', email: 'rohan@example.com' },
          items: [{ name: 'Jaggery Protein Mix', quantity: 2 }],
          totalAmount: 999,
          status: 'shipped',
          paymentMethod: 'Online',
          createdAt: new Date(Date.now() - 777600000).toISOString()
        },
        {
          _id: '12',
          userId: { name: 'Ishita Sharma', email: 'ishita@example.com' },
          items: [{ name: 'Cardamom Gud Cubes', quantity: 2 }],
          totalAmount: 1299,
          status: 'delivered',
          paymentMethod: 'UPI',
          createdAt: new Date(Date.now() - 864000000).toISOString()
        },
        {
          _id: '13',
          userId: { name: 'Karan Singh', email: 'karan@example.com' },
          items: [{ name: 'Jaggery Coffee Mix', quantity: 3 }],
          totalAmount: 749,
          status: 'cancelled',
          paymentMethod: 'COD',
          createdAt: new Date(Date.now() - 950400000).toISOString()
        },
        {
          _id: '14',
          userId: { name: 'Divya Iyer', email: 'divya@example.com' },
          items: [{ name: 'Organic Gud Powder', quantity: 1 }],
          totalAmount: 599,
          status: 'processing',
          paymentMethod: 'Online',
          createdAt: new Date(Date.now() - 1036800000).toISOString()
        },
        {
          _id: '15',
          userId: { name: 'Aditya Rao', email: 'aditya@example.com' },
          items: [{ name: 'Festive Gift Hamper', quantity: 1 }],
          totalAmount: 1899,
          status: 'pending',
          paymentMethod: 'UPI',
          createdAt: new Date(Date.now() - 1123200000).toISOString()
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      // const data = await adminService.getAllProducts({ page: 1, limit: 10 })
      // setProducts(data.products)
      throw new Error('API not implemented yet')
    } catch (error) {
      console.error('Failed to fetch products:', error)
      // Set fallback mock data if API fails
      setProducts([
        {
          _id: '1',
          name: 'Gud Stuff Classic',
          description: 'Pure Jaggery Goodness',
          category: 'Health Foods',
          price: 199,
          stock: 120,
          status: 'active',
          image: '/api/placeholder/80/80',
          sku: 'GUD-001',
          createdAt: 'Nov 26, 2026'
        },
        {
          _id: '2',
          name: 'Gud Stuff Premium',
          description: 'Premium Jaggery Excellence',
          category: 'Premium',
          price: 299,
          stock: 80,
          status: 'active',
          image: '/api/placeholder/80/80',
          sku: 'GUD-002',
          createdAt: 'Nov 24, 2026'
        },
        {
          _id: '3',
          name: 'Gud Stuff Mini',
          description: 'Healthy Snacking Option',
          category: 'Snacks',
          price: 99,
          stock: 0,
          status: 'out_of_stock',
          image: '/api/placeholder/80/80',
          sku: 'GUD-003',
          createdAt: 'Nov 22, 2026'
        },
        {
          _id: '4',
          name: 'Gud Stuff Gift Box',
          description: 'Perfect for Gifting',
          category: 'Gift Packs',
          price: 499,
          stock: 60,
          status: 'active',
          image: '/api/placeholder/80/80',
          sku: 'GUD-004',
          createdAt: 'Nov 20, 2026'
        },
        {
          _id: '5',
          name: 'Gud Stuff Granules',
          description: 'Naturally Sweet',
          category: 'Health Foods',
          price: 149,
          stock: 200,
          status: 'active',
          image: '/api/placeholder/80/80',
          sku: 'GUD-005',
          createdAt: 'Nov 18, 2026'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = () => {
    // Validate form
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      showToast('Please fill in all required fields')
      return
    }

    // Generate SKU if not provided
    const sku = newProduct.sku || `GUD-${String(products.length + 1).padStart(3, '0')}`

    // Create new product
    const product = {
      _id: String(Date.now()),
      name: newProduct.name,
      description: newProduct.description,
      category: newProduct.category,
      price: parseInt(newProduct.price),
      stock: parseInt(newProduct.stock),
      status: parseInt(newProduct.stock) > 0 ? 'active' : 'out_of_stock',
      image: '/api/placeholder/80/80',
      sku: sku,
      createdAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      weight: newProduct.weight || '500g',
      shelfLife: newProduct.shelfLife || '12 months',
      ingredients: newProduct.ingredients || '100% Pure Jaggery'
    }

    // Add to products list
    setProducts([product, ...products])
    
    // Reset form
    setNewProduct({
      name: '',
      description: '',
      category: 'Health Foods',
      price: '',
      stock: '',
      sku: '',
      weight: '',
      shelfLife: '',
      ingredients: ''
    })
    
    setShowAddProduct(false)
    showToast('Product added successfully!')
  }

  const handleUserStatusToggle = async (userId: string, currentStatus: boolean) => {
    try {
      await adminService.updateUserStatus(userId, !currentStatus)
      showToast('User status updated successfully')
      fetchUsers()
    } catch (error) {
      showToast('Failed to update user status')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      await adminService.deleteUser(userId)
      showToast('User deleted successfully')
      fetchUsers()
    } catch (error) {
      showToast('Failed to delete user')
    }
  }

  const handleOrderStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await adminService.updateOrderStatus(orderId, newStatus)
      showToast('Order status updated successfully')
      fetchOrders()
    } catch (error) {
      showToast('Failed to update order status')
    }
  }

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f1ea' }}>
      {/* Left Sidebar - Dark Brown */}
      <aside style={{
        width: '200px',
        background: '#3d2817',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        left: 0,
        top: 0
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ 
            fontSize: '20px', 
            fontWeight: 'bold',
            fontFamily: 'Georgia, serif',
            letterSpacing: '0.05em'
          }}>
            GUD<span style={{ fontWeight: 'normal' }}>STUFF</span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '20px 0' }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: activeTab === 'overview' ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'overview' ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>🏠</span>
            Overview
          </button>

          <div style={{ 
            padding: '12px 20px', 
            fontSize: '11px', 
            color: 'rgba(255,255,255,0.5)', 
            fontWeight: '600',
            letterSpacing: '0.1em',
            marginTop: '16px'
          }}>
            STORE MANAGEMENT
          </div>

          <button
            onClick={() => setActiveTab('users')}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: activeTab === 'users' ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'users' ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>👥</span>
            Users
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: activeTab === 'orders' ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'orders' ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>📦</span>
            Orders
          </button>

          <button
            onClick={() => setActiveTab('products')}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: activeTab === 'products' ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'products' ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>🏷️</span>
            Products
          </button>

          {/* Inventory Section */}
          <div style={{
            padding: '8px 20px',
            fontSize: '11px',
            fontWeight: '600',
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            marginTop: '16px'
          }}>
            INVENTORY
          </div>

          <button
            onClick={() => {
              setActiveTab('products')
              setShowAddProduct(true)
            }}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: showAddProduct ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: showAddProduct ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>➕</span>
            Add Product
          </button>

          {/* Business Section */}
          <div style={{
            padding: '8px 20px',
            fontSize: '11px',
            fontWeight: '600',
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            marginTop: '16px'
          }}>
            BUSINESS
          </div>

          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              background: activeTab === 'analytics' ? '#d2691e' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'analytics' ? '600' : '400',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ fontSize: '16px' }}>📊</span>
            Analytics
          </button>
        </nav>

        {/* Bottom Section */}
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            onClick={onShop}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'transparent',
              color: 'white',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              marginBottom: '12px'
            }}
          >
            ← Back to Store
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '8px',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: '#d2691e',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              {userName[0]}
            </div>
            <div style={{ flex: 1, fontSize: '13px' }}>
              <div style={{ fontWeight: '600' }}>{userName}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>Admin</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            style={{
              width: '100%',
              padding: '10px',
              border: 'none',
              background: 'rgba(220,38,38,0.2)',
              color: '#fca5a5',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600'
            }}
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ marginLeft: '200px', flex: 1, padding: '24px' }}>
        {/* Top Bar - Only show for Overview tab */}
        {activeTab === 'overview' && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px'
          }}>
            <div>
              <div style={{ 
                fontSize: '11px', 
                fontWeight: '600', 
                color: '#6b3e26',
                letterSpacing: '0.1em',
                marginBottom: '8px'
              }}>
                WELCOME BACK,
              </div>
              <h1 style={{
                fontSize: '36px',
                fontWeight: '400',
                margin: 0,
                color: '#2d1810'
              }}>
                Namaste, <em style={{ color: '#d2691e', fontStyle: 'italic' }}>{userName}!</em>
              </h1>
              <p style={{ color: '#666', margin: '4px 0 0 0', fontSize: '14px' }}>
                Here's what's happening with your Gud Stuff store today.
              </p>
            </div>
            <button
              onClick={onShop}
              style={{
                padding: '12px 24px',
                background: '#3d2817',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              View Store →
            </button>
          </div>
        )}

        {/* Overview Tab Content */}
        {activeTab === 'overview' && (
          <>
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
            ) : stats ? (
              <>
                {/* Stats Cards */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '20px',
                  marginBottom: '24px'
                }}>
                  {/* Total Customers Card */}
                  <div style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: '#6b3e26',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        color: 'white'
                      }}>
                        👥
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                          Total Customers
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                            {stats.users.total.toLocaleString()}
                          </div>
                          <span style={{
                            fontSize: '12px',
                            color: '#16a34a',
                            fontWeight: '600'
                          }}>
                            ↑ 12%
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Mini sparkline chart */}
                    <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.3 }}>
                      <path
                        d="M0,20 L20,15 L40,18 L60,12 L80,16 L100,10 L120,14 L140,8 L160,12 L180,6 L200,10 L220,5 L240,8 L260,4 L280,7 L300,2 L320,5 L340,1"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>

                  {/* Total Orders Card */}
                  <div style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: '#d2691e',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        color: 'white'
                      }}>
                        🛒
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                          Total Orders
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                            {stats.orders.total.toLocaleString()}
                          </div>
                          <span style={{
                            fontSize: '12px',
                            color: '#16a34a',
                            fontWeight: '600'
                          }}>
                            ↑ 8%
                          </span>
                        </div>
                      </div>
                    </div>
                    <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.3 }}>
                      <path
                        d="M0,22 L20,18 L40,20 L60,15 L80,17 L100,13 L120,16 L140,11 L160,14 L180,9 L200,12 L220,7 L240,10 L260,6 L280,9 L300,4 L320,7 L340,3"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>

                  {/* Total Revenue Card */}
                  <div style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: '#16a34a',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        color: 'white',
                        fontWeight: 'bold'
                      }}>
                        ₹
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                          Total Revenue
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                            ₹{(stats.revenue.total / 100000).toFixed(1)}L
                          </div>
                          <span style={{
                            fontSize: '12px',
                            color: '#16a34a',
                            fontWeight: '600'
                          }}>
                            ↑ 14%
                          </span>
                        </div>
                      </div>
                    </div>
                    <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.3 }}>
                      <path
                        d="M0,24 L20,20 L40,22 L60,17 L80,19 L100,14 L120,17 L140,12 L160,15 L180,10 L200,13 L220,8 L240,11 L260,7 L280,10 L300,5 L320,8 L340,4"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>

                  {/* Products Card */}
                  <div style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: '#2563eb',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        color: 'white'
                      }}>
                        📦
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                          Products
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                            45
                          </div>
                          <span style={{
                            fontSize: '12px',
                            color: '#16a34a',
                            fontWeight: '600'
                          }}>
                            ↑ 0%
                          </span>
                        </div>
                      </div>
                    </div>
                    <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.3 }}>
                      <path
                        d="M0,18 L20,16 L40,17 L60,15 L80,16 L100,14 L120,15 L140,13 L160,14 L180,12 L200,13 L220,11 L240,12 L260,10 L280,11 L300,9 L320,10 L340,8"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>

                {/* Two Column Layout */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 350px',
                  gap: '20px',
                  marginBottom: '24px'
                }}>
                  {/* Order Statistics */}
                  <div style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🛒</span>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Order Statistics</h3>
                      </div>
                      <select style={{
                        padding: '6px 12px',
                        border: '1px solid #e8e3db',
                        borderRadius: '6px',
                        fontSize: '12px',
                        background: 'white',
                        cursor: 'pointer'
                      }}>
                        <option>Last 7 days</option>
                        <option>Last 30 days</option>
                        <option>Last 90 days</option>
                      </select>
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-around',
                      paddingTop: '16px'
                    }}>
                      {[
                        { icon: '⏳', label: 'Pending', count: stats.orders.pending || 120, color: '#f59e0b' },
                        { icon: '⚙️', label: 'Processing', count: 210, color: '#6b7280' },
                        { icon: '📦', label: 'Shipped', count: 340, color: '#3b82f6' },
                        { icon: '✅', label: 'Delivered', count: stats.orders.completed || 480, color: '#16a34a' },
                        { icon: '❌', label: 'Cancelled', count: 45, color: '#dc2626' }
                      ].map(item => (
                        <div key={item.label} style={{ textAlign: 'center' }}>
                          <div style={{
                            width: '48px',
                            height: '48px',
                            background: `${item.color}20`,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 8px',
                            fontSize: '20px'
                          }}>
                            {item.icon}
                          </div>
                          <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '18px', fontWeight: '700', color: item.color }}>
                            {item.count}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Revenue Overview with Chart */}
                  <div style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>📊</span>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Revenue Overview</h3>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {['Weekly', 'Monthly', 'Yearly'].map((period, idx) => (
                          <button
                            key={period}
                            style={{
                              padding: '6px 12px',
                              border: idx === 0 ? 'none' : '1px solid #e8e3db',
                              background: idx === 0 ? '#3d2817' : 'white',
                              color: idx === 0 ? 'white' : '#666',
                              borderRadius: '6px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              fontWeight: idx === 0 ? '600' : '400'
                            }}
                          >
                            {period}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                        ₹{(stats.revenue.thisMonth / 100000).toFixed(2)}L
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600' }}>
                        ↑ 14% vs last week
                      </div>
                    </div>

                    {/* Chart with area fill */}
                    <div style={{ position: 'relative', height: '140px', paddingTop: '16px' }}>
                      <svg width="100%" height="140" style={{ display: 'block' }}>
                        <defs>
                          <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" style={{ stopColor: '#f97316', stopOpacity: 0.3 }} />
                            <stop offset="100%" style={{ stopColor: '#f97316', stopOpacity: 0 }} />
                          </linearGradient>
                        </defs>
                        {/* Area fill */}
                        <path
                          d="M0,100 L40,80 L80,90 L120,65 L160,75 L200,55 L240,70 L280,45 L280,140 L0,140 Z"
                          fill="url(#chartGradient)"
                        />
                        {/* Line */}
                        <path
                          d="M0,100 L40,80 L80,90 L120,65 L160,75 L200,55 L240,70 L280,45"
                          fill="none"
                          stroke="#f97316"
                          strokeWidth="3"
                        />
                        {/* Dots */}
                        {[
                          [0, 100], [40, 80], [80, 90], [120, 65], [160, 75], [200, 55], [240, 70], [280, 45]
                        ].map(([x, y], idx) => (
                          <circle key={idx} cx={x} cy={y} r="4" fill="#f97316" />
                        ))}
                      </svg>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        paddingTop: '8px',
                        fontSize: '11px',
                        color: '#999'
                      }}>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                          <div key={day} style={{ flex: 1, textAlign: 'center' }}>{day}</div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Privacy Alerts */}
                  <div style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🛡️</span>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Privacy Alerts</h3>
                      </div>
                      <button style={{
                        padding: '4px 8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#d2691e',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}>
                        View All →
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{
                        padding: '12px',
                        background: '#fff4e6',
                        borderRadius: '8px',
                        border: '1px solid #fed7aa'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '16px' }}>🟠</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>3 Pending</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#92400e' }}>
                          Privacy Requests
                        </div>
                      </div>

                      <div style={{
                        padding: '12px',
                        background: '#eff6ff',
                        borderRadius: '8px',
                        border: '1px solid #bfdbfe'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '16px' }}>🔵</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>2 Pending</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#1e40af' }}>
                          Grievances
                        </div>
                      </div>

                      <div style={{
                        padding: '12px',
                        background: '#fef2f2',
                        borderRadius: '8px',
                        border: '1px solid #fecaca'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '16px' }}>📧</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>5 Consent</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#991b1b' }}>
                          Withdrawals
                        </div>
                      </div>

                      <div style={{
                        padding: '12px',
                        background: '#f5f3ff',
                        borderRadius: '8px',
                        border: '1px solid #ddd6fe'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '16px' }}>🟣</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>1 Security Alert</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#5b21b6' }}>
                          Requires attention
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Two Column Bottom Section */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr',
                  gap: '20px'
                }}>
                  {/* Recent Orders */}
                  <div style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>📦</span>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Recent Orders</h3>
                      </div>
                      <button
                        onClick={() => setActiveTab('orders')}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          background: 'transparent',
                          color: '#d2691e',
                          fontSize: '13px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        View All →
                      </button>
                    </div>

                    {/* Orders Table */}
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #e8e3db', textAlign: 'left' }}>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Order ID</th>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Customer</th>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Amount</th>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Payment</th>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Status</th>
                            <th style={{ padding: '12px 8px', fontWeight: '600', color: '#666' }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentOrders && stats.recentOrders.slice(0, 5).map((order: any, idx: number) => (
                            <tr key={order._id} style={{ borderBottom: '1px solid #f5f1ea' }}>
                              <td style={{ padding: '12px 8px', fontWeight: '600' }}>
                                #GS{(1001 + idx).toString()}
                              </td>
                              <td style={{ padding: '12px 8px' }}>
                                {order.userId?.name || 'Guest User'}
                              </td>
                              <td style={{ padding: '12px 8px', fontWeight: '600' }}>
                                ₹{order.totalAmount}
                              </td>
                              <td style={{ padding: '12px 8px' }}>
                                {order.paymentMethod || 'UPI'}
                              </td>
                              <td style={{ padding: '12px 8px' }}>
                                <span style={{
                                  padding: '4px 12px',
                                  borderRadius: '12px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  background: order.status === 'delivered' ? '#dcfce7' : 
                                             order.status === 'shipped' ? '#dbeafe' :
                                             order.status === 'processing' ? '#fef3c7' : '#fee2e2',
                                  color: order.status === 'delivered' ? '#16a34a' : 
                                         order.status === 'shipped' ? '#2563eb' :
                                         order.status === 'processing' ? '#d97706' : '#dc2626'
                                }}>
                                  {order.status || 'Processing'}
                                </span>
                              </td>
                              <td style={{ padding: '12px 8px', color: '#666' }}>
                                {new Date(order.createdAt).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Recent Activities */}
                  <div style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>⚡</span>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Recent Activities</h3>
                      </div>
                      <button style={{
                        padding: '6px 12px',
                        border: 'none',
                        background: 'transparent',
                        color: '#d2691e',
                        fontSize: '13px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}>
                        View All →
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {[
                        { icon: '🟢', text: 'New customer registered', time: '2 mins ago' },
                        { icon: '🟠', text: 'Order #GS1001 placed', time: '5 mins ago' },
                        { icon: '🔵', text: 'Privacy request received', time: '12 mins ago' },
                        { icon: '🟣', text: 'Product updated', time: '20 mins ago' },
                        { icon: '🔴', text: 'Marketing consent withdrawn', time: '1 hour ago' }
                      ].map((activity, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                          <div style={{ fontSize: '16px', marginTop: '2px' }}>{activity.icon}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '2px' }}>
                              {activity.text}
                            </div>
                            <div style={{ fontSize: '11px', color: '#999' }}>
                              {activity.time}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <>
            {/* Page Header */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <div>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: '600', 
                    color: '#6b3e26',
                    letterSpacing: '0.1em',
                    marginBottom: '8px'
                  }}>
                    USER MANAGEMENT
                  </div>
                  <h1 style={{
                    fontSize: '36px',
                    fontWeight: '400',
                    margin: '0 0 8px 0',
                    color: '#2d1810'
                  }}>
                    Manage <em style={{ color: '#d2691e', fontStyle: 'italic' }}>Users</em>
                  </h1>
                  <p style={{ color: '#666', margin: 0, fontSize: '14px' }}>
                    Manage, monitor and control all registered users on your platform.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button style={{
                    padding: '12px 24px',
                    background: 'white',
                    color: '#3d2817',
                    border: '1px solid #e8e3db',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    📥 Export CSV
                  </button>
                  <button style={{
                    padding: '12px 24px',
                    background: '#3d2817',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    + Add New User
                  </button>
                </div>
              </div>

              {/* Stats Cards Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '16px',
                marginTop: '24px'
              }}>
                <div style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid #e8e3db',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: '#6b3e26',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: 'white'
                    }}>
                      👥
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        Total Customers
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '24px', fontWeight: '700' }}>{users.length}</span>
                        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600' }}>↑ 12%</span>
                      </div>
                    </div>
                  </div>
                  <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2 }}>
                    <path d="M0,20 L40,15 L80,18 L120,12 L160,16 L200,10 L240,14 L280,8 L320,12 L360,6" fill="none" stroke="#f97316" strokeWidth="2" />
                  </svg>
                </div>

                <div style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid #e8e3db',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: '#16a34a',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: 'white'
                    }}>
                      ✓
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        Active Customers
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '24px', fontWeight: '700' }}>{users.filter(u => u.isActive).length}</span>
                        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600' }}>↑ 10%</span>
                      </div>
                    </div>
                  </div>
                  <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2 }}>
                    <path d="M0,22 L40,18 L80,20 L120,16 L160,18 L200,14 L240,16 L280,12 L320,14 L360,10" fill="none" stroke="#16a34a" strokeWidth="2" />
                  </svg>
                </div>

                <div style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid #e8e3db',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: '#dc2626',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: 'white'
                    }}>
                      ⏸
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        Inactive Customers
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '24px', fontWeight: '700' }}>{users.filter(u => !u.isActive).length}</span>
                        <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: '600' }}>↓ 5%</span>
                      </div>
                    </div>
                  </div>
                  <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2 }}>
                    <path d="M0,10 L40,12 L80,10 L120,13 L160,11 L200,14 L240,12 L280,15 L320,13 L360,16" fill="none" stroke="#fca5a5" strokeWidth="2" />
                  </svg>
                </div>

                <div style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid #e8e3db',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: '#f97316',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: 'white'
                    }}>
                      📢
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        Marketing Opt-ins
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '24px', fontWeight: '700' }}>{users.filter(u => u.isEmailVerified).length}</span>
                        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600' }}>↑ 8%</span>
                      </div>
                    </div>
                  </div>
                  <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2 }}>
                    <path d="M0,18 L40,16 L80,17 L120,14 L160,16 L200,13 L240,15 L280,11 L320,14 L360,10" fill="none" stroke="#f97316" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e8e3db', marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search by name, email or phone..."
                    style={{
                      width: '100%',
                      padding: '10px 10px 10px 40px',
                      border: '1px solid #e8e3db',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
                </div>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Status: All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Marketing: All</option>
                  <option>Opt-in</option>
                  <option>Opt-out</option>
                </select>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Joined: Any Time</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                </select>
                <button style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  ⚙️ More Filters
                </button>
              </div>

              {/* Filter Tabs */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{
                  padding: '8px 16px',
                  background: '#3d2817',
                  color: 'white',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}>
                  All Customers <span style={{ marginLeft: '6px', opacity: 0.7 }}>2,450</span>
                </button>
                <button style={{
                  padding: '8px 16px',
                  background: '#f5f1ea',
                  color: '#3d2817',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}>
                  Active <span style={{ marginLeft: '6px', opacity: 0.7 }}>2,120</span>
                </button>
                <button style={{
                  padding: '8px 16px',
                  background: '#f5f1ea',
                  color: '#3d2817',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}>
                  Inactive <span style={{ marginLeft: '6px', opacity: 0.7 }}>330</span>
                </button>
                <button style={{
                  padding: '8px 16px',
                  background: '#f5f1ea',
                  color: '#3d2817',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}>
                  Marketing Opt-in <span style={{ marginLeft: '6px', opacity: 0.7 }}>1,820</span>
                </button>
                <button style={{
                  padding: '8px 16px',
                  background: '#f5f1ea',
                  color: '#3d2817',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}>
                  Marketing Opt-out <span style={{ marginLeft: '6px', opacity: 0.7 }}>630</span>
                </button>
              </div>
            </div>

            {/* Users Table */}
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', background: 'white', borderRadius: '12px' }}>Loading users...</div>
            ) : (
              <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e8e3db', marginBottom: '20px' }}>
                <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e8e3db', background: '#fafafa' }}>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600', width: '40px' }}>
                        <input type="checkbox" />
                      </th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Customer</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Email</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Phone</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Orders</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Marketing</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Joined Date</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, idx) => (
                      <tr key={user._id} style={{ borderBottom: '1px solid #f5f1ea' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <input type="checkbox" />
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '36px',
                              height: '36px',
                              background: ['#6b3e26', '#d2691e', '#8b4513', '#d2691e', '#a0522d'][idx % 5],
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '14px'
                            }}>
                              {user.name[0]}
                            </div>
                            <div>
                              <div style={{ fontWeight: '600' }}>{user.name}</div>
                              <div style={{ fontSize: '12px', color: '#666' }}>{user.email.split('@')[0]}@...</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#666' }}>
                          {user.email}
                        </td>
                        <td style={{ padding: '14px 16px', color: '#666' }}>
                          +91 {['98765 43210', '87654 32109', '76543 21098', '65432 10987', '54321 09876'][idx % 5]}
                        </td>
                        <td style={{ padding: '14px 16px', fontWeight: '600' }}>
                          {[5, 2, 8, 1, 3][idx % 5]}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            background: idx % 3 === 0 ? '#dcfce7' : '#fee2e2',
                            color: idx % 3 === 0 ? '#16a34a' : '#dc2626'
                          }}>
                            ● {idx % 3 === 0 ? 'Opt-in' : 'Opt-out'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            background: user.isActive ? '#dcfce7' : '#fee2e2',
                            color: user.isActive ? '#16a34a' : '#dc2626'
                          }}>
                            ● {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#666' }}>
                          Nov {26 - idx}, 2026
                        </td>
                        <td style={{ padding: '14px 16px', position: 'relative' }}>
                          <button 
                            onClick={() => setOpenMenuId(openMenuId === user._id ? null : user._id)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              fontSize: '18px',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            ⋮
                          </button>
                          
                          {/* Dropdown Menu */}
                          {openMenuId === user._id && (
                            <>
                              {/* Backdrop to close menu */}
                              <div 
                                onClick={() => setOpenMenuId(null)}
                                style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  zIndex: 999
                                }}
                              />
                              
                              {/* Menu */}
                              <div style={{
                                position: 'absolute',
                                right: '40px',
                                top: '0',
                                background: 'white',
                                border: '1px solid #e8e3db',
                                borderRadius: '8px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                minWidth: '200px',
                                zIndex: 1000,
                                padding: '8px 0'
                              }}>
                                <button
                                  onClick={() => {
                                    setSelectedUser(user)
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>👤</span>
                                  View Profile
                                </button>
                                
                                <button
                                  onClick={() => {
                                    alert('Edit Details: ' + user.name)
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>✏️</span>
                                  Edit Details
                                </button>
                                
                                <button
                                  onClick={() => {
                                    alert('View History: ' + user.name)
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>📜</span>
                                  View History
                                </button>
                                
                                <button
                                  onClick={() => {
                                    alert('View Orders: ' + user.name)
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>🛒</span>
                                  View Orders
                                </button>
                                
                                <button
                                  onClick={() => {
                                    alert('Privacy Requests: ' + user.name)
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#f5f1ea'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>🔒</span>
                                  Privacy Requests
                                </button>
                                
                                <div style={{ 
                                  height: '1px', 
                                  background: '#e8e3db', 
                                  margin: '8px 0' 
                                }} />
                                
                                <button
                                  onClick={() => {
                                    if (confirm('Are you sure you want to deactivate this account?')) {
                                      handleUserStatusToggle(user._id, user.isActive)
                                    }
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: '#d97706',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#fff4e6'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>🚫</span>
                                  Deactivate Account
                                </button>
                                
                                <button
                                  onClick={() => {
                                    if (confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
                                      handleDeleteUser(user._id)
                                    }
                                    setOpenMenuId(null)
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: '#dc2626',
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = '#fef2f2'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  <span style={{ fontSize: '16px' }}>🗑️</span>
                                  Delete Account
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Pagination */}
                <div style={{ padding: '16px', borderTop: '1px solid #e8e3db', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', color: '#666' }}>
                    Showing 1-5 of 2,450 customers
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>←</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: '#3d2817', color: 'white', borderRadius: '6px', fontWeight: '600' }}>1</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>2</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>3</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>...</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>490</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>→</button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Sections */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Privacy & Compliance Overview */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e8e3db' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>🛡️</span>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Privacy & Compliance Overview</h3>
                  </div>
                  <button style={{
                    padding: '4px 8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#d2691e',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}>
                    View Details →
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                  {[
                    { icon: '📋', count: 3, label: 'Pending Privacy Requests', color: '#f59e0b' },
                    { icon: '💬', count: 1, label: 'Active Grievance', color: '#6b7280' },
                    { icon: '✅', count: '98%', label: 'Consent Rate', color: '#16a34a' },
                    { icon: '📄', count: 2, label: 'Data Retention Scheduled', color: '#dc2626' }
                  ].map((item, idx) => (
                    <div key={idx} style={{ textAlign: 'center' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: `${item.color}20`,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 8px',
                        fontSize: '20px'
                      }}>
                        {item.icon}
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: item.color, marginBottom: '4px' }}>
                        {item.count}
                      </div>
                      <div style={{ fontSize: '11px', color: '#666' }}>
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Customer Activity */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e8e3db' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>⚡</span>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Recent Customer Activity</h3>
                  </div>
                  <button style={{
                    padding: '4px 8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#d2691e',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}>
                    View All →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { icon: '🟢', text: 'New customer registered – Rahul Sharma', time: '2 mins ago' },
                    { icon: '🔵', text: 'Customer updated profile – Aman Verma', time: '16 mins ago' },
                    { icon: '🟡', text: 'Marketing consent withdrawn – Priya Singh', time: '1 hour ago' }
                  ].map((activity, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', paddingBottom: '12px', borderBottom: idx < 2 ? '1px solid #f5f1ea' : 'none' }}>
                      <div style={{ fontSize: '12px', marginTop: '2px' }}>{activity.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '2px' }}>
                          {activity.text}
                        </div>
                        <div style={{ fontSize: '11px', color: '#999' }}>
                          {activity.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <>
            {/* Page Header */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <div>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: '600', 
                    color: '#6b3e26',
                    letterSpacing: '0.1em',
                    marginBottom: '8px'
                  }}>
                    ORDER MANAGEMENT
                  </div>
                  <h1 style={{
                    fontSize: '36px',
                    fontWeight: '400',
                    margin: '0 0 8px 0',
                    color: '#2d1810'
                  }}>
                    Manage <em style={{ color: '#d2691e', fontStyle: 'italic' }}>Orders</em>
                  </h1>
                  <p style={{ color: '#666', margin: 0, fontSize: '14px' }}>
                    Track, manage and update all customer orders.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button style={{
                    padding: '12px 24px',
                    background: 'white',
                    color: '#3d2817',
                    border: '1px solid #e8e3db',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    📥 Export CSV
                  </button>
                  <button style={{
                    padding: '12px 24px',
                    background: '#3d2817',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    ↻ Update Orders
                  </button>
                </div>
              </div>

              {/* Stats Cards Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '16px',
                marginTop: '24px'
              }}>
                {[
                  { icon: '🛒', label: 'Total Orders', count: '1,280', change: '↑ 12%', color: '#6b3e26', changeColor: '#16a34a' },
                  { icon: '⏳', label: 'Pending', count: '120', change: '↑ 5%', color: '#f59e0b', changeColor: '#16a34a' },
                  { icon: '📦', label: 'Shipped', count: '340', change: '↑ 8%', color: '#3b82f6', changeColor: '#16a34a' },
                  { icon: '✅', label: 'Delivered', count: '740', change: '↑ 14%', color: '#16a34a', changeColor: '#16a34a' },
                  { icon: '❌', label: 'Cancelled', count: '80', change: '↓ 2%', color: '#dc2626', changeColor: '#dc2626' }
                ].map((stat, idx) => (
                  <div key={idx} style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e8e3db',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: stat.color,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        color: 'white'
                      }}>
                        {stat.icon}
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                          {stat.label}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <span style={{ fontSize: '24px', fontWeight: '700' }}>{stat.count}</span>
                          <span style={{ fontSize: '12px', color: stat.changeColor, fontWeight: '600' }}>
                            {stat.change}
                          </span>
                        </div>
                      </div>
                    </div>
                    <svg width="100%" height="30" style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2 }}>
                      <path d={`M0,${20 + idx * 2} L40,${18 + idx * 2} L80,${20 + idx * 2} L120,${16 + idx * 2} L160,${18 + idx * 2} L200,${14 + idx * 2} L240,${16 + idx * 2} L280,${12 + idx * 2} L320,${14 + idx * 2} L360,${10 + idx * 2}`} fill="none" stroke={stat.color} strokeWidth="2" />
                    </svg>
                  </div>
                ))}
              </div>
            </div>

            {/* Search and Filters */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e8e3db', marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search by Order ID, Customer Name or Email..."
                    style={{
                      width: '100%',
                      padding: '10px 10px 10px 40px',
                      border: '1px solid #e8e3db',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
                </div>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Order Status</option>
                  <option>Pending</option>
                  <option>Processing</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Payment Status</option>
                  <option>Paid</option>
                  <option>Pending</option>
                  <option>Failed</option>
                </select>
                <select style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white'
                }}>
                  <option>Date Range</option>
                  <option>Today</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                </select>
                <button style={{
                  padding: '10px 16px',
                  border: '1px solid #e8e3db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  ⚙️ More Filters
                </button>
              </div>

              {/* Filter Tabs */}
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { label: 'All Orders', count: '1,280', active: true },
                  { label: 'Pending', count: '120' },
                  { label: 'Processing', count: '210' },
                  { label: 'Shipped', count: '340' },
                  { label: 'Delivered', count: '740' },
                  { label: 'Cancelled', count: '80' }
                ].map((tab, idx) => (
                  <button key={idx} style={{
                    padding: '8px 16px',
                    background: tab.active ? '#3d2817' : '#f5f1ea',
                    color: tab.active ? 'white' : '#3d2817',
                    border: 'none',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}>
                    {tab.label} <span style={{ marginLeft: '6px', opacity: 0.7 }}>{tab.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Orders Table */}
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', background: 'white', borderRadius: '12px' }}>Loading orders...</div>
            ) : (
              <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e8e3db', marginBottom: '20px' }}>
                <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e8e3db', background: '#fafafa' }}>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600', width: '40px' }}>
                        <input type="checkbox" />
                      </th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Order ID</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Customer</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Payment</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Order Date</th>
                      <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order, idx) => {
                      const orderStatuses = ['Processing', 'Pending', 'Shipped', 'Delivered', 'Cancelled']
                      const orderStatus = orderStatuses[idx % 5]
                      const paymentMethods = ['UPI', 'COD', 'Online', 'UPI', 'Online']
                      
                      return (
                        <tr key={order._id} style={{ borderBottom: '1px solid #f5f1ea', cursor: 'pointer' }} onClick={() => setSelectedOrder(order)}>
                          <td style={{ padding: '14px 16px' }} onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" />
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: '600', color: '#3d2817' }}>
                            #GS{(1001 + idx).toString()}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '32px',
                                height: '32px',
                                background: ['#6b3e26', '#d2691e', '#8b4513', '#d2691e', '#a0522d'][idx % 5],
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '12px'
                              }}>
                                {order.userId?.name?.[0] || 'G'}
                              </div>
                              <div>
                                <div style={{ fontWeight: '500', fontSize: '13px' }}>{order.userId?.name || 'Guest User'}</div>
                                <div style={{ fontSize: '11px', color: '#999' }}>{order.userId?.email || 'guest@example.com'}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: '600' }}>
                            ₹{order.totalAmount}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '14px' }}>💳</span>
                              <span style={{ fontSize: '13px' }}>{paymentMethods[idx % 5]}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              padding: '6px 12px',
                              borderRadius: '12px',
                              fontSize: '12px',
                              fontWeight: '600',
                              background: orderStatus === 'Delivered' ? '#dcfce7' : 
                                         orderStatus === 'Shipped' ? '#dbeafe' :
                                         orderStatus === 'Processing' ? '#dbeafe' :
                                         orderStatus === 'Pending' ? '#fef3c7' : '#fee2e2',
                              color: orderStatus === 'Delivered' ? '#16a34a' : 
                                     orderStatus === 'Shipped' ? '#2563eb' :
                                     orderStatus === 'Processing' ? '#2563eb' :
                                     orderStatus === 'Pending' ? '#d97706' : '#dc2626'
                            }}>
                              ● {orderStatus}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#666', fontSize: '13px' }}>
                            Dec {5 - idx}, 2026
                          </td>
                          <td style={{ padding: '14px 16px' }} onClick={(e) => e.stopPropagation()}>
                            <button style={{
                              background: 'transparent',
                              border: 'none',
                              fontSize: '18px',
                              cursor: 'pointer',
                              padding: '4px 8px'
                            }}>
                              ⋮
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                
                {/* Pagination */}
                <div style={{ padding: '16px', borderTop: '1px solid #e8e3db', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', color: '#666' }}>
                    Showing 1-5 of 1,280 orders
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>←</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: '#3d2817', color: 'white', borderRadius: '6px', fontWeight: '600' }}>1</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>2</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>3</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>...</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>256</button>
                    <button style={{ padding: '6px 12px', border: '1px solid #e8e3db', background: 'white', borderRadius: '6px', cursor: 'pointer' }}>→</button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Sections */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Recent Orders Activity */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e8e3db' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>⚡</span>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Recent Orders Activity</h3>
                  </div>
                  <button style={{
                    padding: '4px 8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#d2691e',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}>
                    View All →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { icon: '🟠', text: 'New order #GS1006 placed by Priya Singh', time: '2 mins ago' },
                    { icon: '🔵', text: 'Order #GS1005 shipped to Rahul Sharma', time: '10 mins ago' },
                    { icon: '🟢', text: 'Order #GS1004 delivered', time: '25 mins ago' },
                    { icon: '🔴', text: 'Order #GS1003 cancelled', time: '1 hour ago' }
                  ].map((activity, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      paddingBottom: '12px',
                      borderBottom: idx < 3 ? '1px solid #f5f1ea' : 'none'
                    }}>
                      <div style={{ fontSize: '12px', marginTop: '2px' }}>{activity.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '2px' }}>
                          {activity.text}
                        </div>
                        <div style={{ fontSize: '11px', color: '#999' }}>
                          {activity.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Insights */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e8e3db' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>📊</span>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Order Insights</h3>
                  </div>
                  <select style={{
                    padding: '4px 8px',
                    border: '1px solid #e8e3db',
                    borderRadius: '6px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    background: 'white'
                  }}>
                    <option>Last 30 Days</option>
                    <option>Last 7 Days</option>
                    <option>Last 90 Days</option>
                  </select>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: '#2d1810' }}>
                    ₹4,85,000
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    Total Revenue
                  </div>
                </div>

                {/* Chart */}
                <div style={{ position: 'relative', height: '100px' }}>
                  <svg width="100%" height="100" style={{ display: 'block' }}>
                    <defs>
                      <linearGradient id="orderChartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#f97316', stopOpacity: 0.3 }} />
                        <stop offset="100%" style={{ stopColor: '#f97316', stopOpacity: 0 }} />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,70 L40,60 L80,65 L120,50 L160,55 L200,40 L240,45 L280,30 L320,35 L360,25 L400,30"
                      fill="url(#orderChartGradient)"
                    />
                    <path
                      d="M0,70 L40,60 L80,65 L120,50 L160,55 L200,40 L240,45 L280,30 L320,35 L360,25 L400,30"
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="2"
                    />
                  </svg>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: '8px',
                    fontSize: '10px',
                    color: '#999'
                  }}>
                    {['Nov 20', 'Nov 23', 'Nov 26', 'Nov 29', 'Dec 02', 'Dec 05'].map((date, idx) => (
                      <div key={idx}>{date}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <ProductManagement onToast={showToast} />
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div style={{ background: 'white', padding: '60px 24px', borderRadius: '12px', border: '1px solid #e8e3db', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <h3 style={{ fontSize: '20px', marginBottom: '8px', fontWeight: '600' }}>Analytics Coming Soon</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>Advanced analytics and reporting features will be available here.</p>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#3d2817',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000
        }}>
          {toast}
        </div>
      )}
    </div>
  )
}