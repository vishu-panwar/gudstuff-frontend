import Order from "../models/Order.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// ==============================
// GET DASHBOARD STATS
// ==============================
export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get total orders count
    const totalOrders = await Order.countDocuments({ user: userId });

    // Get total spent
    const orders = await Order.find({ user: userId, paymentStatus: "paid" });
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);

    // For now, favorites count is 0 (can be implemented later)
    const savedFavorites = 0;

    return res.status(200).json(
      new ApiResponse(200, {
        totalOrders,
        totalSpent,
        savedFavorites,
      }, "Dashboard stats fetched successfully")
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// GET USER ORDERS
// ==============================
export const getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json(
      new ApiResponse(200, { orders }, "Orders fetched successfully")
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// GET USER PROFILE
// ==============================
export const getUserProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
      new ApiResponse(200, { user }, "Profile fetched successfully")
    );
  } catch (error) {
    next(error);
  }
};
