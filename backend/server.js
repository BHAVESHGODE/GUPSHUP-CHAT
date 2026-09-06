// Import core modules and middleware
import path from "path"; // Node.js utility for file paths
import { fileURLToPath } from "url"; // For ESM __dirname/__filename
import express from "express"; // Express framework
import dotenv from "dotenv"; // Loads environment variables
import cookieParser from "cookie-parser"; // Parses cookies from requests
import cors from "cors"; // Enables Cross-Origin Resource Sharing
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Import route handlers
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";
import userRoutes from "./routes/user.routes.js";

// Import database connection and socket setup
import connectToMongoDB from "./db/connectToMongoDB.js";
import { app, server } from "./socket/socket.js";

// Resolve __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, ".env") });

// Set the server port from environment or default to 5000
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend origins and allow credentials (cookies)
app.use(cors({
  origin: (origin, callback) => {
    // Allow local development and any onrender.com subdomains
    if (!origin || origin.includes("localhost") || origin.includes("onrender.com")) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true
}));

// Apply security headers
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for ease of serving external avatars and assets
}));

// Apply rate limiting to all api endpoints in production mode only
if (process.env.NODE_ENV === "production") {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // Limit each IP to 300 requests per window
    message: { error: "Too many requests, please try again later." },
  });
  app.use("/api", limiter);
}

// Parse incoming JSON requests and cookies
app.use(express.json()); 
app.use(cookieParser());

// Mount API route handlers
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

// Serve static files from the frontend build directory
app.use(express.static(path.join(__dirname, "..", "frontend", "dist")));

// For any other route, serve the frontend's index.html (SPA fallback)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "dist", "index.html"));
});

// Start the server and connect to MongoDB
server.listen(PORT, () => {
  connectToMongoDB();
  console.log(`Server Running on port ${PORT}`);
});
