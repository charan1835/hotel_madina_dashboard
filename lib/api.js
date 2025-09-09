import { gql, request } from 'graphql-request';

const MASTER_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
const HYGRAPH_TOKEN = process.env.NEXT_PUBLIC_HYGRAPH_TOKEN;

if (!MASTER_URL) {
  console.error("NEXT_PUBLIC_BACKEND_API_URL is not defined.");
}

if (!HYGRAPH_TOKEN) {
  console.error("NEXT_PUBLIC_HYGRAPH_TOKEN is not defined.");
}

// Request headers with authentication
const requestHeaders = {
  authorization: `Bearer ${HYGRAPH_TOKEN}`,
};

// Rate limiting utilities
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Request wrapper with retry logic and rate limiting
const requestWithRetry = async (url, query, variables = {}, headers = {}, maxRetries = 3) => {
  let retryCount = 0;
  
  while (retryCount < maxRetries) {
    try {
      // Add delay between requests to avoid rate limiting
      if (retryCount > 0) {
        const waitTime = Math.pow(2, retryCount) * 1000; // Exponential backoff: 2s, 4s, 8s
        console.log(`⏳ Waiting ${waitTime}ms before retry ${retryCount}/${maxRetries}`);
        await delay(waitTime);
      }
      
      const result = await request(url, query, variables, headers);
      return result;
    } catch (error) {
      if (error.response?.status === 429 && retryCount < maxRetries - 1) {
        retryCount++;
        console.log(`🔄 Rate limit hit, retrying... (${retryCount}/${maxRetries})`);
        continue;
      }
      throw error;
    }
  }
};

// Get all orders for admin dashboard
const getAllOrders = async () => {
  const query = gql`
    query GetAllOrders {
      orders(orderBy: orderdate_DESC) {
        id
        username
        useremail
        total
        subtotal
        orderdate
        paymentmode
        items
        gst
        deliveryfee
        address
        statue
        createdAt
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, query, {}, requestHeaders);
    return res.orders || [];
  } catch (error) {
    console.error("❌ Error fetching all orders:", error);
    throw error;
  }
};

// Get orders by status
const getOrdersByStatus = async (status) => {
  const query = gql`
    query GetOrdersByStatus($status: String!) {
      orders(where: { statue: $status }, orderBy: orderdate_DESC) {
        id
        username
        useremail
        total
        subtotal
        orderdate
        paymentmode
        items
        gst
        deliveryfee
        address
        statue
        createdAt
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, query, { status }, requestHeaders);
    return res.orders || [];
  } catch (error) {
    console.error("❌ Error fetching orders by status:", error);
    throw error;
  }
};

// Get orders by date range
const getOrdersByDateRange = async (startDate, endDate) => {
  const query = gql`
    query GetOrdersByDateRange($startDate: DateTime!, $endDate: DateTime!) {
      orders(
        where: { 
          orderdate_gte: $startDate, 
          orderdate_lte: $endDate 
        }, 
        orderBy: orderdate_DESC
      ) {
        id
        username
        useremail
        total
        subtotal
        orderdate
        paymentmode
        items
        gst
        deliveryfee
        address
        statue
        createdAt
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, query, { 
      startDate: startDate.toISOString(), 
      endDate: endDate.toISOString() 
    }, requestHeaders);
    return res.orders || [];
  } catch (error) {
    console.error("❌ Error fetching orders by date range:", error);
    throw error;
  }
};

// Search orders
const searchOrders = async (searchTerm) => {
  const query = gql`
    query SearchOrders($searchTerm: String!) {
      orders(
        where: {
          OR: [
            { username_contains: $searchTerm }
            { useremail_contains: $searchTerm }
            { id_contains: $searchTerm }
          ]
        }
        orderBy: orderdate_DESC
      ) {
        id
        username
        useremail
        total
        subtotal
        orderdate
        paymentmode
        items
        gst
        deliveryfee
        address
        statue
        createdAt
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, query, { searchTerm }, requestHeaders);
    return res.orders || [];
  } catch (error) {
    console.error("❌ Error searching orders:", error);
    throw error;
  }
};

// Update order status
const updateOrderStatus = async (orderId, status) => {
  const mutation = gql`
    mutation UpdateOrderStatus($id: ID!, $status: String!) {
      updateOrder(where: { id: $id }, data: { statue: $status }) {
        id
        statue
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, mutation, { id: orderId, status }, requestHeaders);
    
    // Publish the updated order
    const publishMutation = gql`
      mutation PublishOrder($id: ID!) {
        publishOrder(where: { id: $id }, to: PUBLISHED) {
          id
        }
      }
    `;
    
    await requestWithRetry(MASTER_URL, publishMutation, { id: orderId }, requestHeaders);
    
    return res.updateOrder;
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    throw error;
  }
};

// Get order statistics
const getOrderStats = async () => {
  const query = gql`
    query GetOrderStats {
      orders {
        id
        total
        statue
        orderdate
        createdAt
      }
    }
  `;

  try {
    const res = await requestWithRetry(MASTER_URL, query, {}, requestHeaders);
    const orders = res.orders || [];
    
    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + (order.total || 0), 0),
      pendingOrders: orders.filter(order => order.statue === 'pending').length,
      completedOrders: orders.filter(order => order.statue === 'completed').length,
      cancelledOrders: orders.filter(order => order.statue === 'cancelled').length,
      processingOrders: orders.filter(order => order.statue === 'processing').length,
      todayOrders: orders.filter(order => {
        const orderDate = new Date(order.orderdate);
        const today = new Date();
        return orderDate.toDateString() === today.toDateString();
      }).length,
      thisWeekOrders: orders.filter(order => {
        const orderDate = new Date(order.orderdate);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= weekAgo;
      }).length,
      thisMonthOrders: orders.filter(order => {
        const orderDate = new Date(order.orderdate);
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return orderDate >= monthAgo;
      }).length
    };
    
    return stats;
  } catch (error) {
    console.error("❌ Error fetching order statistics:", error);
    throw error;
  }
};

export {
  getAllOrders,
  getOrdersByStatus,
  getOrdersByDateRange,
  searchOrders,
  updateOrderStatus,
  getOrderStats
};
