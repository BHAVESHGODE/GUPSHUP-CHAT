// Import Express, controllers, and middleware
import express from "express";
import { getMessages, sendMessage } from "../controllers/message.controller.js";
import protectRoute from "../middleware/protectRoute.js";

const router = express.Router();

// Route to get all messages with a specific user (protected)
router.get("/:id", protectRoute, getMessages);

// Route to send a message to a specific user (protected)
router.post("/send/:id", protectRoute, sendMessage);

// Export the router for use in server setup
export default router;
