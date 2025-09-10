const { createClient } = require('@supabase/supabase-js');
const mongoose = require('mongoose');
const redis = require('redis');

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

let supabase = null;
if (supabaseUrl && supabaseServiceKey) {
  supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
} else {
  console.warn('Supabase configuration missing. Using mock database.');
}

// MongoDB configuration
let mongoClient = null;
const connectMongoDB = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      mongoClient = mongoose.connection;
      console.log('MongoDB connected successfully');
    } else {
      console.warn('MongoDB URI not provided. Using local storage.');
    }
  } catch (error) {
    console.error('MongoDB connection failed:', error);
  }
};

// Redis configuration
let redisClient = null;
const connectRedis = async () => {
  try {
    if (process.env.REDIS_URL) {
      redisClient = redis.createClient({
        url: process.env.REDIS_URL
      });
      
      redisClient.on('error', (err) => {
        console.error('Redis connection error:', err);
      });
      
      await redisClient.connect();
      console.log('Redis connected successfully');
    } else {
      console.warn('Redis URL not provided. Caching disabled.');
    }
  } catch (error) {
    console.error('Redis connection failed:', error);
  }
};

// Initialize all database connections
const initializeDatabases = async () => {
  await connectMongoDB();
  await connectRedis();
};

module.exports = {
  supabase,
  mongoClient,
  redisClient,
  initializeDatabases
};
