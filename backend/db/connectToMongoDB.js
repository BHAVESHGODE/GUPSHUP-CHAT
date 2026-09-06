// Import Mongoose for MongoDB connection
import mongoose from "mongoose";
import { seedDatabase } from "./seed.js";

// Async function to connect to MongoDB using environment variable URI
const connectToMongoDB = async () => {
  try {
    // Log the current environment (development/production)
    console.log("Current NODE_ENV:", process.env.NODE_ENV);
    // Connect to MongoDB using the URI from environment variables
    await mongoose.connect(process.env.MONGO_DB_URI);
    console.log("Connected to MongoDB");

    // Clean up any legacy obsolete indexes (e.g. email_1) on users collection
    try {
      await mongoose.connection.db.collection("users").dropIndex("email_1");
      console.log("Cleaned up legacy email_1 index from users collection");
    } catch (e) {
      // Ignore if index doesn't exist
    }

    // Seed database with sample users if empty
    await seedDatabase();
  } catch (error) {
    // Log any connection errors
    console.log("Error connecting to MongoDB", error.message);
  }
};

// Export the connection function for use in server setup
export default connectToMongoDB;
