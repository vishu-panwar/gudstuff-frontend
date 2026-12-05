const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface Product {
  _id: string;
  name: string;
  hindi: string;
  price: number;
  size: string;
  tone: 'gold' | 'green' | 'orange' | 'rose';
  category: 'Everyday Gud' | 'Functional Bites' | 'Wholesome Treats' | 'Gift Boxes';
  inStock: boolean;
  image?: string | null;
  featured: boolean;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  hindi: string;
  price: number;
  size: string;
  tone: 'gold' | 'green' | 'orange' | 'rose';
  category: 'Everyday Gud' | 'Functional Bites' | 'Wholesome Treats' | 'Gift Boxes';
  inStock?: boolean;
  featured?: boolean;
  sortOrder?: number;
  image?: string | null;
  isPublished?: boolean;
}

// Get all products (public)
export const fetchProducts = async (filters?: {
  category?: string;
  inStock?: boolean;
  featured?: boolean;
}): Promise<Product[]> => {
  const queryParams = new URLSearchParams();
  if (filters?.category) queryParams.append('category', filters.category);
  if (filters?.inStock !== undefined) queryParams.append('inStock', String(filters.inStock));
  if (filters?.featured !== undefined) queryParams.append('featured', String(filters.featured));

  const response = await fetch(`${API_URL}/products?${queryParams}`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }

  const data = await response.json();
  return data.data;
};

// Get single product
export const fetchProductById = async (id: string): Promise<Product> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch product');
  }

  const data = await response.json();
  return data.data;
};

// Create product (admin only)
export const createProduct = async (productData: CreateProductData): Promise<Product> => {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create product');
  }

  const data = await response.json();
  return data.data;
};

// Update product (admin only)
export const updateProduct = async (id: string, productData: Partial<CreateProductData>): Promise<Product> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update product');
  }

  const data = await response.json();
  return data.data;
};

// Delete product (admin only)
export const deleteProduct = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete product');
  }
};

// Toggle stock status (admin only)
export const toggleStockStatus = async (productIds: string[], inStock: boolean): Promise<void> => {
  const response = await fetch(`${API_URL}/products/toggle-stock`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ productIds, inStock }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to toggle stock status');
  }
};
