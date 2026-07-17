// Import Express and create a router instance
import express from "express";
const router = express.Router();

// Import authentication controller functions
import { login, logout, signup } from "../controllers/auth.controller.js";

// Route for user signup
router.post("/signup", signup);

// Route for user login
router.post("/login", login);

// Route for user logout
router.post("/logout", logout);

// Export the router for use in server setup
export default router;
