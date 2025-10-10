// File: frontend/src/components/Dashboard/Dashboard.jsx
// Final corrected version with all pages integrated

import { useState, useEffect } from 'react';
import { Package, ShoppingCart, Truck, AlertTriangle, TrendingUp, BarChart3, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

// Import all page components
import InventoryPage from '../Inventory/InventoryPage';
import OrdersPage from '../Orders/OrdersPage';
import AnalyticsPage from '../Analytics/AnalyticsPage';
// You will also need to import the DeliveryPage once you create it
// import DeliveryPage from '../Delivery/DeliveryPage';
import DeliveriesPage from '../Deliveries/DeliveriesPage';

export default function Dashboard() {
  const [stats, setStats] = useState({
    inventory: { totalProducts: 0, lowStock: 0, outOfStock: 0, totalInventoryValue: 0 },
    orders: { totalOrders: 0, pendingOrders: 0, shippedOrders: 0, deliveredOrders: 0, totalRevenue: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        window.location.href = '/';
        return;
      }

      const inventoryRes = await fetch('http://localhost:5000/api/products/stats/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const inventoryData = await inventoryRes.json();

      const ordersRes = await fetch('http://localhost:5000/api/orders/stats/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ordersData = await ordersRes.json();

      if (inventoryData.success && ordersData.success) {
        setStats({
          inventory: inventoryData.data,
          orders: ordersData.data
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <Package className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Smart Logistics</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:block w-64 bg-white border-r border-gray-200 min-h-screen fixed lg:sticky top-16 z-20`}>
          <nav className="p-4 space-y-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'inventory', label: 'Inventory', icon: Package },
              { id: 'orders', label: 'Orders', icon: ShoppingCart },
              { id: 'deliveries', label: 'Deliveries', icon: Truck },
              { id: 'analytics', label: 'Analytics', icon: TrendingUp }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
                <p className="text-gray-600">Welcome back, {user?.name}! Here's your supply chain summary.</p>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  Inventory Metrics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard
                    title="Total Products"
                    value={stats.inventory.totalProducts}
                    icon={Package}
                    color="bg-blue-600"
                  />
                  <StatCard
                    title="Low Stock Items"
                    value={stats.inventory.lowStock}
                    icon={AlertTriangle}
                    color="bg-yellow-500"
                    subtitle="Need attention"
                  />
                  <StatCard
                    title="Out of Stock"
                    value={stats.inventory.outOfStock}
                    icon={AlertTriangle}
                    color="bg-red-500"
                    subtitle="Urgent restock"
                  />
                  <StatCard
                    title="Inventory Value"
                    value={`₹${(stats.inventory.totalInventoryValue / 1000).toFixed(1)}K`}
                    icon={TrendingUp}
                    color="bg-green-600"
                  />
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-purple-600" />
                  Order Metrics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                  <StatCard
                    title="Total Orders"
                    value={stats.orders.totalOrders}
                    icon={ShoppingCart}
                    color="bg-purple-600"
                  />
                  <StatCard
                    title="Pending"
                    value={stats.orders.pendingOrders}
                    icon={AlertTriangle}
                    color="bg-orange-500"
                  />
                  <StatCard
                    title="Shipped"
                    value={stats.orders.shippedOrders}
                    icon={Truck}
                    color="bg-blue-500"
                  />
                  <StatCard
                    title="Delivered"
                    value={stats.orders.deliveredOrders}
                    icon={Package}
                    color="bg-green-500"
                  />
                  <StatCard
                    title="Total Revenue"
                    value={`₹${(stats.orders.totalRevenue / 1000).toFixed(1)}K`}
                    icon={TrendingUp}
                    color="bg-emerald-600"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left group"
                  >
                    <Package className="w-8 h-8 text-blue-600 mb-3" />
                    <h4 className="font-semibold text-gray-900 mb-1">Manage Inventory</h4>
                    <p className="text-sm text-gray-600">Add, update, or view products</p>
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-purple-500 hover:shadow-md transition-all text-left group"
                  >
                    <ShoppingCart className="w-8 h-8 text-purple-600 mb-3" />
                    <h4 className="font-semibold text-gray-900 mb-1">Process Orders</h4>
                    <p className="text-sm text-gray-600">View and manage orders</p>
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-green-500 hover:shadow-md transition-all text-left group"
                  >
                    <BarChart3 className="w-8 h-8 text-green-600 mb-3" />
                    <h4 className="font-semibold text-gray-900 mb-1">View Analytics</h4>
                    <p className="text-sm text-gray-600">AI predictions and insights</p>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'inventory' && <InventoryPage />}

          {activeTab === 'orders' && <OrdersPage />}

          {activeTab === 'analytics' && <AnalyticsPage />}

          {/* {activeTab === 'deliveries' && <DeliveryPage />} */}

          {activeTab === 'deliveries' && <DeliveriesPage />}

          {!['overview', 'inventory', 'orders', 'deliveries', 'analytics'].includes(activeTab) && (
    <div className="bg-white rounded-xl shadow-sm p-8 text-center">
      <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Coming Soon
      </h3>
      <p className="text-gray-600">
        This section is under development
      </p>
    </div>
  )}
        </main>
      </div>
    </div>
  );
}