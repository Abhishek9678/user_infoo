const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Connection options
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    console.log('Attempting to connect to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGO_URL, options);
    
    // Connection events
    mongoose.connection.on('connected', () => {
      console.log(`✅ MongoDB connected successfully to: ${conn.connection.host}`);
      console.log(`📊 Database name: ${conn.connection.name}`);
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('ℹ️  MongoDB disconnected');
    });

    // Log when the connection is ready
    if (mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB is connected and ready to use!');
    }

    return conn;
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    console.log('Please check if:');
    console.log('1. MongoDB server is running');
    console.log('2. Your connection string in .env is correct');
    console.log('3. Your network allows connections to MongoDB');
    process.exit(1);
  }
};

// Function to check connection status
const checkConnection = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    4: 'uninitialized'
  };
  
  console.log('🔌 MongoDB Connection Status:', states[state]);
  return states[state];
};

module.exports = { connectDB, checkConnection };