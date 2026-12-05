import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";
import {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  updateOrderStatus,
  updateUserStatus,
  deleteUser,
  getAnalytics,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Admin role check middleware
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required."
    });
  }
  next();
};

// All routes require authentication and admin role
router.use(verifyJWT);
router.use(isAdmin);

// ==============================
// ADMIN ROUTES
// ==============================

// Dashboard stats
router.get("/stats", getDashboardStats);

// Analytics
router.get("/analytics", getAnalytics);

// Users management
router.get("/users", getAllUsers);
router.patch("/users/:userId/status", updateUserStatus);
router.delete("/users/:userId", deleteUser);

// Orders management
router.get("/orders", getAllOrders);
router.patch("/orders/:orderId/status", updateOrderStatus);

export default router;
