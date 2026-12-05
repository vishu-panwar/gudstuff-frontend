import express from 'express';
import * as uploadController from '../controllers/upload.controller.js';
import verifyJWT from '../middleware/auth.middleware.js';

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

// All upload routes require admin authentication
router.use(verifyJWT, isAdmin);

// Upload product image
router.post('/product-image', uploadController.uploadProductImage);

// Delete product image
router.delete('/product-image', uploadController.deleteProductImage);

export default router;
