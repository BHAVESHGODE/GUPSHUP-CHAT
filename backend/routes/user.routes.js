// Import Express, middleware, and controller
import express from "express";
import protectRoute from "../middleware/protectRoute.js";
import { getUsersForSidebar, updateUserProfile } from "../controllers/user.controller.js";

const router = express.Router();

// Route to get all users for sidebar (protected)
router.get("/", protectRoute, getUsersForSidebar);

// Route to update user profile (protected)
router.put("/profile", protectRoute, updateUserProfile);

// Export the router for use in server setup
export default router;
