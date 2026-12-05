import { uploadImage, deleteImage } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Upload product image to Cloudinary
 * Expects base64 image data in request body
 */
export const uploadProductImage = async (req, res, next) => {
  try {
    const { image } = req.body;

    if (!image) {
      throw new ApiError(400, 'No image data provided');
    }

    // Validate base64 format
    if (!image.startsWith('data:image/')) {
      throw new ApiError(400, 'Invalid image format. Please provide a base64 encoded image.');
    }

    // Upload to Cloudinary
    const result = await uploadImage(image, 'gudstuff/products');

    res.status(200).json(
      new ApiResponse(200, {
        url: result.url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      }, 'Image uploaded successfully')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete product image from Cloudinary
 * Expects publicId in request body
 */
export const deleteProductImage = async (req, res, next) => {
  try {
    const { publicId } = req.body;

    if (!publicId) {
      throw new ApiError(400, 'No publicId provided');
    }

    const result = await deleteImage(publicId);

    if (!result.success) {
      throw new ApiError(500, 'Failed to delete image from Cloudinary');
    }

    res.status(200).json(
      new ApiResponse(200, null, 'Image deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};
