import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

// Get all products (public - only published products)
export const getAllProducts = async (req, res, next) => {
  try {
    const { category, inStock, featured } = req.query;
    
    const filter = { isPublished: true }; // Only show published products to public
    if (category) filter.category = category;
    if (inStock !== undefined) filter.inStock = inStock === 'true';
    if (featured !== undefined) filter.featured = featured === 'true';

    const products = await Product.find(filter).sort({ sortOrder: 1, createdAt: -1 });

    res.json(
      new ApiResponse(200, products, 'Products fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Get single product by ID (public)
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    res.json(
      new ApiResponse(200, product, 'Product fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Create new product (admin only)
export const createProduct = async (req, res, next) => {
  try {
    const { name, hindi, price, size, tone, category, inStock, featured, sortOrder, image, isPublished } = req.body;

    const product = await Product.create({
      name,
      hindi,
      price,
      size,
      tone,
      category,
      inStock: inStock !== undefined ? inStock : true,
      featured: featured || false,
      sortOrder: sortOrder || 0,
      image: image || null,
      isPublished: isPublished !== undefined ? isPublished : true,
    });

    res.status(201).json(
      new ApiResponse(201, product, 'Product created successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Update product (admin only)
export const updateProduct = async (req, res, next) => {
  try {
    const { name, hindi, price, size, tone, category, inStock, featured, sortOrder, image, isPublished } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        hindi,
        price,
        size,
        tone,
        category,
        inStock,
        featured,
        sortOrder,
        image,
        isPublished,
      },
      { new: true, runValidators: true }
    );

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    res.json(
      new ApiResponse(200, product, 'Product updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Delete product (admin only)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    res.json(
      new ApiResponse(200, null, 'Product deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Bulk toggle stock status (admin only)
export const toggleStockStatus = async (req, res, next) => {
  try {
    const { productIds, inStock } = req.body;

    await Product.updateMany(
      { _id: { $in: productIds } },
      { inStock }
    );

    res.json(
      new ApiResponse(200, null, 'Stock status updated successfully')
    );
  } catch (error) {
    next(error);
  }
};
