import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";
import {
  getDashboardStats,
  getUserOrders,
  getUserProfile,
} from "../controllers/dashboard.controller.js";

const router = express.Router();

// All dashboard routes require authentication
router.use(verifyJWT);

// ==============================
// DASHBOARD ROUTES
// ==============================

// Get dashboard statistics
router.get("/stats", getDashboardStats);

// Get user orders
router.get("/orders", getUserOrders);

// Get user profile
router.get("/profile", getUserProfile);

export default router;
