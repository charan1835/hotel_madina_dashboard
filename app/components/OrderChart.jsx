'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { Calendar, PieChart as PieChartIcon } from 'lucide-react';

const OrderChart = ({ orders }) => {
  const [chartType, setChartType] = useState('bar');

  // Process data for charts
  const processChartData = () => {
    const last7Days = [];
    const today = new Date();
    
    // Generate last 7 days data
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayOrders = orders.filter(order => {
        const orderDate = new Date(order.orderdate).toISOString().split('T')[0];
        return orderDate === dateStr;
      });
      
      last7Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, order) => sum + (order.total || 0), 0)
      });
    }

    // Status distribution
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.statue] = (acc[order.statue] || 0) + 1;
      return acc;
    }, {});

    const statusData = Object.entries(statusCounts).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: getStatusColor(status)
    }));

    return { last7Days, statusData };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'processing': return '#3b82f6';
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const { last7Days, statusData } = processChartData();

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Order Analytics</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setChartType('bar')}
            className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              chartType === 'bar' 
                ? 'bg-primary-100 text-primary-700' 
                : 'text-gray-800 hover:bg-gray-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Daily Orders
          </button>
          <button
            onClick={() => setChartType('pie')}
            className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              chartType === 'pie' 
                ? 'bg-primary-100 text-primary-700' 
                : 'text-gray-800 hover:bg-gray-100'
            }`}
          >
            <PieChartIcon className="w-4 h-4" />
            Status Distribution
          </button>
        </div>
      </div>

      <div className="h-80">
        {chartType === 'bar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'orders' ? value : `₹${value.toLocaleString()}`,
                  name === 'orders' ? 'Orders' : 'Revenue'
                ]}
              />
              <Bar dataKey="orders" fill="#f97316" name="orders" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-800 mb-1">Average Order Value</h4>
          <p className="text-2xl font-bold text-gray-900">
            ₹{orders.length > 0 ? (orders.reduce((sum, order) => sum + (order.total || 0), 0) / orders.length).toFixed(0) : 0}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-800 mb-1">Orders Today</h4>
          <p className="text-2xl font-bold text-gray-900">
            {last7Days[last7Days.length - 1]?.orders || 0}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-800 mb-1">Revenue Today</h4>
          <p className="text-2xl font-bold text-gray-900">
            ₹{last7Days[last7Days.length - 1]?.revenue || 0}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderChart;
