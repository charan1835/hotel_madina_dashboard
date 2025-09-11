const { Server } = require('socket.io');
const http = require('http');
const express = require('express');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const PORT = process.env.PORT || 3001;

app.prepare().then(() => {
  const server = express();
  const httpServer = http.createServer(server);
  
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Store connected admins
  const admins = new Set();

  io.on('connection', (socket) => {
    console.log('A user connected');
    
    // Admin authentication
    socket.on('admin:login', () => {
      admins.add(socket.id);
      console.log('Admin connected:', socket.id);
    });

    // Handle new order from client
    socket.on('newOrder', (order) => {
      console.log('New order received:', order);
      // Broadcast to all connected admins
      admins.forEach(adminId => {
        io.to(adminId).emit('newOrder', order);
      });
    });

    // Handle order status updates
    socket.on('orderStatus', (update) => {
      console.log('Order status updated:', update);
      // Broadcast to all connected admins
      admins.forEach(adminId => {
        io.to(adminId).emit('orderStatus', update);
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('User disconnected');
      admins.delete(socket.id);
    });
  });

  // Handle Next.js requests
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  httpServer.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('Error starting server:', err);
  process.exit(1);
});
