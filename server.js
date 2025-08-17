// Library Management System - Express.js Server with Supabase
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { testConnection } = require('./config/database');

// Import routes
const booksRoutes = require('./routes/books');
const membersRoutes = require('./routes/members');
const borrowingsRoutes = require('./routes/borrowings');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan('combined')); // Request logging
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Library Management API',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/books', booksRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/borrowings', borrowingsRoutes);

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Library Management System API',
    version: '1.0.0',
    endpoints: {
      books: '/api/books',
      members: '/api/members',
      borrowings: '/api/borrowings',
      health: '/health'
    },
    documentation: {
      'List all books': 'GET /api/books',
      'Get book by ID': 'GET /api/books/:id',
      'Add new book': 'POST /api/books',
      'Update book': 'PUT /api/books/:id',
      'Delete book': 'DELETE /api/books/:id',
      'List all members': 'GET /api/members',
      'Borrow a book': 'POST /api/borrowings',
      'Return a book': 'PUT /api/borrowings/:id/return'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  // Supabase specific errors
  if (err.message && err.message.includes('supabase')) {
    return res.status(500).json({
      error: 'Database Error',
      message: 'Unable to connect to database',
      ...(process.env.NODE_ENV === 'development' && { details: err.message })
    });
  }
  
  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }
  
  // Default server error
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /',
      'GET /health',
      'GET /api/books',
      'GET /api/members',
      'GET /api/borrowings'
    ]
  });
});

// Start server
async function startServer() {
  try {
    // Test database connection
    console.log('🔌 Testing database connection...');
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('❌ Failed to connect to database. Please check your Supabase configuration.');
      process.exit(1);
    }
    
    // Start server
    app.listen(PORT, () => {
      console.log('🚀 Server is running!');
      console.log(`📡 API available at: http://localhost:${PORT}`);
      console.log(`📚 Endpoints:`);
      console.log(`   - Books: http://localhost:${PORT}/api/books`);
      console.log(`   - Members: http://localhost:${PORT}/api/members`);
      console.log(`   - Borrowings: http://localhost:${PORT}/api/borrowings`);
      console.log(`   - Health: http://localhost:${PORT}/health`);
      console.log('📖 Visit http://localhost:3000 for API documentation');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
