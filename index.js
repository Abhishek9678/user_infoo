const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const { connectDB, checkConnection } = require("./config/mongodb");
const { errorHandler } = require("./middleware/errorMiddleware");

// Load environment variables
dotenv.config();

// Log environment variables for debugging
console.log('Environment Variables:', {
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV
});

const app = express();

// Swagger setup
const { specs, swaggerUi } = require('./swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, { 
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'User Authentication API',
  customfavIcon: 'https://your-logo-url/favicon.ico'
}));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Test MongoDB connection route
app.get("/api/test-db", async (req, res) => {
  try {
    const status = checkConnection();
    res.json({
      status: 'success',
      dbStatus: status,
      message: status === 'connected'
        ? 'MongoDB is connected and ready!'
        : `MongoDB connection status: ${status}`
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to check MongoDB connection',
      error: error.message
    });
  }
});

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the API",
    database: checkConnection() === 'connected' ? '🟢 Connected' : '🔴 Disconnected',
    endpoints: {
      auth: {
        register: 'POST /api/users/register',
        login: 'POST /api/users/login',
        profile: 'GET /api/users/profile (protected)'
      },
      test: 'GET /api/test-db (check database connection)'
    }
  });
});

// API Routes
app.use("/api/users", require("./route/userRoutes"));

// Error handling middleware
app.use(errorHandler);

// Using port 4000 to avoid conflicts
const PORT = 4000;
console.log(`Starting server on port: ${PORT}`);

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is now listening on http://localhost:${PORT}`);
      console.log(`\n🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`🌐 Server running on port ${PORT}`);
      console.log(`🔌 MongoDB Status: ${checkConnection() === 'connected' ? '🟢 Connected' : '🔴 Disconnected'}`);
      console.log(`\n📡 API Endpoints:`);
      console.log(`   - GET  /              - Check API status`);
      console.log(`   - GET  /api/test-db   - Test database connection`);
      console.log(`   - POST /api/users/register - Register a new user`);
      console.log(`   - POST /api/users/login    - User login`);
      console.log(`   - GET  /api/users/profile  - Get user profile (protected)\n`);
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err, promise) => {
      console.error(`❌ Unhandled Rejection: ${err.message}`);
      // Close server & exit process
      server.close(() => process.exit(1));
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();