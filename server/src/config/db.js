import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Reads the connection URI strictly from environment variables.
 * 
 * @param {string} [uri] Optional URI override (useful for testing)
 * @returns {Promise<typeof mongoose>}
 */
export const connectDB = async (uri) => {
  const connectionString = uri || process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!connectionString) {
    const errorMsg = 'MongoDB connection failed: MONGO_URI is not defined in environment variables.';
    console.error(`[Database Error] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  try {
    const conn = await mongoose.connect(connectionString, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging indefinitely
      family: 4, // Force IPv4 connection to Atlas
    });

    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[Database Connection Error] Could not connect to MongoDB: ${error.message}`);
    throw error;
  }
};

export default connectDB;
