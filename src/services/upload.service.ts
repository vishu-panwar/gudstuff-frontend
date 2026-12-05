const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

/**
 * Upload product image to Cloudinary via backend
 * @param imageData Base64 encoded image data
 * @returns Upload result with Cloudinary URL
 */
export const uploadProductImage = async (imageData: string): Promise<UploadResult> => {
  const response = await fetch(`${API_URL}/upload/product-image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ image: imageData }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload image');
  }

  const data = await response.json();
  return data.data;
};

/**
 * Delete product image from Cloudinary
 * @param publicId Cloudinary public ID
 */
export const deleteProductImage = async (publicId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/upload/product-image`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ publicId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete image');
  }
};
