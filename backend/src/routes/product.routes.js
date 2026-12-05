import express from 'express';
import * as productController from '../controllers/product.controller.js';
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

// Public routes - anyone can view products
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin only routes
router.use(verifyJWT, isAdmin);
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.post('/toggle-stock', productController.toggleStockStatus);

export default router;
