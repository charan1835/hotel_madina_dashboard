'use client';

import { useState, useEffect } from 'react';
import { 
  getAllOrders, 
  getOrdersByStatus, 
  getOrdersByDateRange, 
  searchOrders, 
  updateOrderStatus, 
  getOrderStats 
} from '../lib/api';
import { 
  Search, 
  Filter, 
  Calendar, 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import OrderTable from './components/OrderTable';
import StatsCards from './components/StatsCards';
import OrderChart from './components/OrderChart';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const statusOptions = [
    { value: 'all', label: 'All Orders', color: 'gray' },
    { value: 'pending', label: 'Pending', color: 'yellow' },
    { value: 'processing', label: 'Processing', color: 'blue' },
    { value: 'completed', label: 'Completed', color: 'green' },
    { value: 'cancelled', label: 'Cancelled', color: 'red' }
  ];

  const dateOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'custom', label: 'Custom Range' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [orders, searchTerm, statusFilter, dateFilter, startDate, endDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const ordersData = await getAllOrders();
      setOrders(ordersData);
      
      // Calculate stats locally from the orders data
      const calculatedStats = calculateStats(ordersData);
      setStats(calculatedStats);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    let filtered = [...orders];

    // Search filter
    if (searchTerm) {
      try {
        const searchResults = await searchOrders(searchTerm);
        filtered = searchResults;
      } catch (error) {
        console.error('Search error:', error);
        // Fallback to local search
        filtered = orders.filter(order => 
          order.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.useremail.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.statue === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let start, end;

      switch (dateFilter) {
        case 'today':
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
          break;
        case 'week':
          start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          end = now;
          break;
        case 'month':
          start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          end = now;
          break;
        case 'custom':
          if (startDate && endDate) {
            start = new Date(startDate);
            end = new Date(endDate);
          }
          break;
      }

      if (start && end) {
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.orderdate);
          return orderDate >= start && orderDate <= end;
        });
      }
    }

    setFilteredOrders(filtered);
  };

  const calculateStats = (ordersData) => {
    const stats = {
      totalOrders: ordersData.length,
      totalRevenue: ordersData.reduce((sum, order) => sum + (order.total || 0), 0),
      pendingOrders: ordersData.filter(order => order.statue === 'pending').length,
      completedOrders: ordersData.filter(order => order.statue === 'completed').length,
      cancelledOrders: ordersData.filter(order => order.statue === 'cancelled').length,
      processingOrders: ordersData.filter(order => order.statue === 'processing').length,
      todayOrders: ordersData.filter(order => {
        const orderDate = new Date(order.orderdate);
        const today = new Date();
        return orderDate.toDateString() === today.toDateString();
      }).length,
      thisWeekOrders: ordersData.filter(order => {
        const orderDate = new Date(order.orderdate);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= weekAgo;
      }).length,
      thisMonthOrders: ordersData.filter(order => {
        const orderDate = new Date(order.orderdate);
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return orderDate >= monthAgo;
      }).length
    };
    return stats;
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      
      // Update the order status locally for immediate UI update
      const updatedOrders = orders.map(order => 
        order.id === orderId ? { ...order, statue: newStatus } : order
      );
      setOrders(updatedOrders);
      
      // Calculate and update stats locally
      const updatedStats = calculateStats(updatedOrders);
      setStats(updatedStats);
      
      toast.success('Order status updated successfully');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update order status');
    }
  };

  const handleRefresh = () => {
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-800 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Hotel Madiina Dashboard</h1>
              <p className="text-gray-700 mt-1 font-medium">Manage all orders and track performance</p>
            </div>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Chart */}
        <div className="mt-8">
          <OrderChart orders={orders} />
        </div>

        {/* Filters */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-600"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Date Filter */}
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
            >
              {dateOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Custom Date Range */}
            {dateFilter === 'custom' && (
              <div className="flex gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Orders Table */}
        <div className="mt-8">
          <OrderTable 
            orders={filteredOrders} 
            onStatusUpdate={handleStatusUpdate}
            statusOptions={statusOptions}
          />
        </div>
      </div>
    </div>
  );
}
