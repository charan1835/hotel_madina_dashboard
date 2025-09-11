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

// Upload asset (image) to Hygraph
const uploadAsset = async (file) => {
  const form = new FormData();
  form.append('fileUpload', file);

  try {
    const res = await fetch(`/api/hygraph-upload`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      if (text.includes('legacy asset upload api')) {
        throw new Error('This Hygraph project does not support direct file uploads. Please use an image URL instead.');
      }
      throw new Error(`Upload failed: ${res.status} ${text}`);
    }
    const data = await res.json();
    return data; // { id, url, ... }
  } catch (error) {
    console.error('❌ Error uploading asset:', error);
    throw error;
  }
};

// Create an asset in Hygraph from a remote URL and publish it
const createAssetFromUrl = async (fileUrl) => {
  const sanitized = (() => {
    const trimmed = (fileUrl || '').trim().replace(/&+$/,'');
    return encodeURI(trimmed);
  })();
  const createMutation = gql`
    mutation CreateAssetFromUrl($fileUrl: String!) {
      createAsset(data: { fileUrl: $fileUrl }) {
        id
        url
      }
    }
  `;

  const publishMutation = gql`
    mutation PublishAsset($id: ID!) {
      publishAsset(where: { id: $id }, to: PUBLISHED) { id }
    }
  `;

  try {
    const created = await requestWithRetry(MASTER_URL, createMutation, { fileUrl: sanitized }, requestHeaders);
    const asset = created.createAsset;
    if (!asset?.id) throw new Error('Asset not created');
    await requestWithRetry(MASTER_URL, publishMutation, { id: asset.id }, requestHeaders);
    return asset;
  } catch (error) {
    console.error('❌ Error creating asset from URL:', error);
    throw error;
  }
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

// Get all categories
const getCategories = async () => {
  const query = gql`
    query GetCategories {
      categories {
        id
        name
        slug
        icon {
          url
        }
      }
    }
  `;
  try {
    const res = await requestWithRetry(MASTER_URL, query, {}, requestHeaders);
    return res.categories || [];
  } catch (error) {
    console.error("❌ Error fetching categories:", error);
    throw error;
  }
};

// Create a new category
const createCategory = async (name, slug, iconAssetId) => {
  try {
    let created;
    if (iconAssetId) {
      const mutationWithIcon = gql`
        mutation CreateCategoryWithIcon($name: String!, $slug: String!, $iconId: ID!) {
          createCategory(data: { name: $name, slug: $slug, icon: { connect: { id: $iconId } } }) {
            id
            name
            slug
            icon { id url }
          }
        }
      `;
      const res = await requestWithRetry(MASTER_URL, mutationWithIcon, { name, slug, iconId: iconAssetId }, requestHeaders);
      created = res.createCategory;
    } else {
      const mutationNoIcon = gql`
        mutation CreateCategoryNoIcon($name: String!, $slug: String!) {
          createCategory(data: { name: $name, slug: $slug }) {
            id
            name
            slug
          }
        }
      `;
      const res = await requestWithRetry(MASTER_URL, mutationNoIcon, { name, slug }, requestHeaders);
      created = res.createCategory;
    }

    // Publish the created category
    const publishMutation = gql`
      mutation PublishCategory($id: ID!) {
        publishCategory(where: { id: $id }, to: PUBLISHED) {
          id
        }
      }
    `;
    await requestWithRetry(MASTER_URL, publishMutation, { id: created.id }, requestHeaders);
    return created;
  } catch (error) {
    console.error("❌ Error creating category:", error);
    throw error;
  }
};

// Delete a category
const deleteCategory = async (id) => {
  const mutation = gql`
    mutation DeleteCategory($id: ID!) {
      deleteCategory(where: { id: $id }) {
        id
      }
    }
  `;
  try {
    const res = await requestWithRetry(MASTER_URL, mutation, { id }, requestHeaders);
    return res.deleteCategory;
  } catch (error) {
    console.error("❌ Error deleting category:", error);
    throw error;
  }
};

// Update a category to set or change its icon by asset ID and publish
const updateCategoryIcon = async (categoryId, assetId) => {
  const mutation = gql`
    mutation UpdateCategoryIcon($categoryId: ID!, $assetId: ID!) {
      updateCategory(where: { id: $categoryId }, data: { icon: { connect: { id: $assetId } } }) {
        id
        icon { id url }
      }
    }
  `;
  const publishMutation = gql`
    mutation PublishCategory($id: ID!) {
      publishCategory(where: { id: $id }, to: PUBLISHED) { id }
    }
  `;
  try {
    const res = await requestWithRetry(MASTER_URL, mutation, { categoryId, assetId }, requestHeaders);
    await requestWithRetry(MASTER_URL, publishMutation, { id: categoryId }, requestHeaders);
    return res.updateCategory;
  } catch (error) {
    console.error('❌ Error updating category icon:', error);
    throw error;
  }
};

// ===================== MENU ITEMS =====================

// Get menu items, optionally filtered by category slug
const getMenuItems = async (categorySlug) => {
  const query = gql`
    query GetMenuItems($slug: String) {
      menuitems(where: { category_some: { slug: $slug } }, orderBy: createdAt_DESC) {
        id
        name
        price
        description
        img { url }
        category { id name slug }
      }
    }
  `;
  try {
    const variables = { slug: categorySlug || null };
    const res = await requestWithRetry(MASTER_URL, query, variables, requestHeaders);
    return res.menuitems || [];
  } catch (error) {
    console.error('❌ Error fetching menu items:', error);
    throw error;
  }
};

// Create a new menu item with optional category connections
const createMenuItem = async ({ name, price, description = '', categoryIds = [] }) => {
  const mutationWithCategories = gql`
    mutation CreateMenuItemWithCats(
      $name: String!
      $price: Float!
      $description: String
      $categoryConnect: [CategoryWhereUniqueInput!]
    ) {
      createMenuitem(data: {
        name: $name
        price: $price
        description: $description
        category: { connect: $categoryConnect }
      }) {
        id
        name
        price
        description
      }
    }
  `;

  const mutationNoCategories = gql`
    mutation CreateMenuItemNoCats($name: String!, $price: Float!, $description: String) {
      createMenuitem(data: { name: $name, price: $price, description: $description }) {
        id
        name
        price
        description
      }
    }
  `;

  const publishMutation = gql`
    mutation PublishMenuItem($id: ID!) {
      publishMenuitem(where: { id: $id }, to: PUBLISHED) { id }
    }
  `;

  try {
    const baseVars = { name, price: Number(price), description };
    let created;
    if (categoryIds && categoryIds.length > 0) {
      const categoryConnect = categoryIds.map((id) => ({ id }));
      const res = await requestWithRetry(
        MASTER_URL,
        mutationWithCategories,
        { ...baseVars, categoryConnect },
        requestHeaders
      );
      created = res.createMenuitem;
    } else {
      const res = await requestWithRetry(MASTER_URL, mutationNoCategories, baseVars, requestHeaders);
      created = res.createMenuitem;
    }

    await requestWithRetry(MASTER_URL, publishMutation, { id: created.id }, requestHeaders);
    return created;
  } catch (error) {
    console.error('❌ Error creating menu item:', error);
    throw error;
  }
};

// Delete a menu item
const deleteMenuItem = async (id) => {
  const mutation = gql`
    mutation DeleteMenuItem($id: ID!) {
      deleteMenuitem(where: { id: $id }) { id }
    }
  `;
  try {
    const res = await requestWithRetry(MASTER_URL, mutation, { id }, requestHeaders);
    return res.deleteMenuitem;
  } catch (error) {
    console.error('❌ Error deleting menu item:', error);
    throw error;
  }
};

export {
  getAllOrders,
  getOrdersByStatus,
  getOrdersByDateRange,
  searchOrders,
  updateOrderStatus,
  getOrderStats,
  getCategories,
  createCategory,
  deleteCategory,
  uploadAsset,
  createAssetFromUrl,
  updateCategoryIcon,
  getMenuItems,
  createMenuItem,
  deleteMenuItem,
};
