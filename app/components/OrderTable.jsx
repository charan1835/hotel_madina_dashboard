'use client';

import React, { useState } from 'react';
import { 
  Eye, 
  Edit, 
  MoreVertical, 
  ChevronDown, 
  ChevronUp,
  IndianRupee,
  Calendar,
  User,
  Mail,
  MapPin,
  CreditCard,
  Package
} from 'lucide-react';
import { format } from 'date-fns';

const OrderTable = ({ orders, onStatusUpdate, statusOptions }) => {
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [sortField, setSortField] = useState('orderdate');
  const [sortDirection, setSortDirection] = useState('desc');

  const toggleRowExpansion = (orderId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedRows(newExpanded);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const sortedOrders = [...orders].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === 'orderdate') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }

    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const formatItems = (items) => {
    if (!items) return 'No items';
    
    try {
      // If items is a string, parse it as JSON
      let parsedItems = items;
      if (typeof items === 'string') {
        parsedItems = JSON.parse(items);
      }
      
      // If it's an array, display each item
      if (Array.isArray(parsedItems)) {
        return parsedItems.map((item, index) => (
          <div key={index} className="text-sm mb-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="font-semibold text-gray-900 mb-1">{item.name || item.itemname || 'Unknown Item'}</div>
            <div className="text-gray-700 text-sm">
              Quantity: <span className="font-medium">{item.quantity || 1}</span> | Price: <span className="font-medium text-green-600">₹{item.price || 0}</span>
            </div>
            {item.description && (
              <div className="text-xs text-gray-600 mt-2 italic">{item.description}</div>
            )}
          </div>
        ));
      }
      
      // If it's an object (single item), display it
      if (typeof parsedItems === 'object' && parsedItems !== null) {
        return (
          <div className="text-sm p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="font-semibold text-gray-900 mb-1">{parsedItems.name || parsedItems.itemname || 'Unknown Item'}</div>
            <div className="text-gray-700 text-sm">
              Quantity: <span className="font-medium">{parsedItems.quantity || 1}</span> | Price: <span className="font-medium text-green-600">₹{parsedItems.price || 0}</span>
            </div>
            {parsedItems.description && (
              <div className="text-xs text-gray-600 mt-2 italic">{parsedItems.description}</div>
            )}
          </div>
        );
      }
      
      return 'Invalid item format';
    } catch (error) {
      console.error('Error parsing items:', error);
      return (
        <div className="text-sm text-red-600">
          Error displaying items: {error.message}
        </div>
      );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Orders ({orders.length})
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('id')}
              >
                <div className="flex items-center gap-1">
                  Order ID
                  {sortField === 'id' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('username')}
              >
                <div className="flex items-center gap-1">
                  Customer
                  {sortField === 'username' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('orderdate')}
              >
                <div className="flex items-center gap-1">
                  Date
                  {sortField === 'orderdate' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('total')}
              >
                <div className="flex items-center gap-1">
                  Total
                  {sortField === 'total' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('statue')}
              >
                <div className="flex items-center gap-1">
                  Status
                  {sortField === 'statue' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedOrders.map((order) => (
              <React.Fragment key={order.id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.id.slice(-8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">{order.username}</div>
                    <div className="text-sm text-gray-700">{order.useremail}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(order.orderdate), 'MMM dd, yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    <div className="flex items-center">
                      <IndianRupee className="w-4 h-4 mr-1" />
                      {order.total}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.statue)}`}>
                      {order.statue}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleRowExpansion(order.id)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <select
                        value={order.statue}
                        onChange={(e) => onStatusUpdate(order.id, e.target.value)}
                        className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors duration-200 min-w-[120px]"
                      >
                        {statusOptions.filter(opt => opt.value !== 'all').map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
                {expandedRows.has(order.id) && (
                  <tr className="bg-gray-50">
                    <td colSpan="6" className="px-6 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Customer Details
                          </h4>
                          <div className="space-y-3 text-sm">
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 mr-3 text-blue-500" />
                              <span className="text-gray-800 font-medium">{order.useremail}</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-3 text-blue-500" />
                              <span className="text-gray-800 font-medium">{order.address}</span>
                            </div>
                            <div className="flex items-center">
                              <CreditCard className="w-4 h-4 mr-3 text-blue-500" />
                              <span className="text-gray-800 font-medium">{order.paymentmode}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Package className="w-4 h-4 mr-2" />
                            Order Details
                          </h4>
                          <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-medium">Subtotal:</span>
                              <span className="text-gray-900 font-semibold">₹{order.subtotal}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-medium">GST:</span>
                              <span className="text-gray-900 font-semibold">₹{order.gst}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-medium">Delivery Fee:</span>
                              <span className="text-gray-900 font-semibold">₹{order.deliveryfee}</span>
                            </div>
                            <div className="flex justify-between items-center font-bold border-t border-gray-300 pt-3 mt-3">
                              <span className="text-gray-900 text-base">Total:</span>
                              <span className="text-green-600 text-lg">₹{order.total}</span>
                            </div>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <h4 className="font-semibold text-gray-900 mb-3">Order Items</h4>
                          <div className="bg-white rounded-lg p-4 border">
                            {formatItems(order.items)}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms.</p>
        </div>
      )}
    </div>
  );
};

export default OrderTable;
