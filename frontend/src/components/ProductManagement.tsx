import { useState, useEffect } from 'react';
import * as productService from '../services/product.service';
import * as uploadService from '../services/upload.service';

interface ProductManagementProps {
  onToast: (message: string) => void;
}

export function ProductManagement({ onToast }: ProductManagementProps) {
  const [products, setProducts] = useState<productService.Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<productService.Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    hindi: '',
    price: '',
    size: '',
    tone: 'gold' as const,
    category: 'Everyday Gud' as const,
    inStock: true,
    featured: false,
    isPublished: true,
    sortOrder: 0,
    image: null as string | null,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      onToast('Please upload a JPG, PNG, or WEBP image');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      onToast('Image size should be less than 5MB');
      return;
    }

    try {
      setUploadingImage(true);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        setImagePreview(base64Data);

        // Upload to Cloudinary
        try {
          const result = await uploadService.uploadProductImage(base64Data);
          setFormData({ ...formData, image: result.url });
          onToast('Image uploaded successfully!');
        } catch (error: any) {
          onToast(error.message || 'Failed to upload image');
          setImagePreview(null);
        } finally {
          setUploadingImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error: any) {
      onToast(error.message || 'Failed to process image');
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData({ ...formData, image: null });
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.fetchProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      onToast('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.hindi || !formData.price || !formData.size) {
      onToast('Please fill in all required fields');
      return;
    }

    try {
      const productData = {
        ...formData,
        price: parseInt(formData.price),
        sortOrder: formData.sortOrder || products.length + 1,
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct._id, productData);
        onToast('Product updated successfully!');
      } else {
        await productService.createProduct(productData);
        onToast('Product added successfully!');
      }

      resetForm();
      fetchProducts();
    } catch (error: any) {
      onToast(error.message || 'Failed to save product');
    }
  };

  const handleEdit = (product: productService.Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      hindi: product.hindi,
      price: product.price.toString(),
      size: product.size,
      tone: product.tone,
      category: product.category,
      inStock: product.inStock,
      featured: product.featured,
      isPublished: product.isPublished,
      sortOrder: product.sortOrder,
      image: product.image || null,
    });
    setImagePreview(product.image || null);
    setShowAddProduct(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await productService.deleteProduct(id);
      onToast('Product deleted successfully!');
      fetchProducts();
    } catch (error: any) {
      onToast(error.message || 'Failed to delete product');
    }
  };

  const toggleStock = async (id: string, currentStatus: boolean) => {
    try {
      await productService.toggleStockStatus([id], !currentStatus);
      onToast('Stock status updated!');
      fetchProducts();
    } catch (error: any) {
      onToast(error.message || 'Failed to update stock status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      hindi: '',
      price: '',
      size: '',
      tone: 'gold',
      category: 'Everyday Gud',
      inStock: true,
      featured: false,
      isPublished: true,
      sortOrder: 0,
      image: null,
    });
    setImagePreview(null);
    setEditingProduct(null);
    setShowAddProduct(false);
  };

  if (showAddProduct) {
    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <button
            onClick={resetForm}
            style={{
              padding: '8px 16px',
              background: 'transparent',
              border: '1px solid #ccc',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ← Back to Products
          </button>
        </div>

        <div style={{ background: 'white', padding: '32px', borderRadius: '12px', maxWidth: '800px' }}>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '11px', fontWeight: '600', color: '#d2691e', letterSpacing: '0.1em', marginBottom: '8px' }}>
              PRODUCT MANAGEMENT
            </div>
            <h2 style={{ fontSize: '28px', margin: 0, color: '#2d1810' }}>
              {editingProduct ? 'Edit' : 'Add'} <em style={{ color: '#d2691e' }}>Product</em>
            </h2>
            <p style={{ color: '#666', margin: '8px 0 0 0' }}>
              {editingProduct ? 'Update product details' : 'Create a new product and make it available to customers'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* SECTION A: PRODUCT INFORMATION */}
            <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '2px solid #f0f0f0' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#3d2817' }}>
                📦 Product Information
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Classic Jaggery Cubes"
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Hindi Name *
                  </label>
                  <input
                    type="text"
                    value={formData.hindi}
                    onChange={(e) => setFormData({ ...formData, hindi: e.target.value })}
                    placeholder="e.g., देसी गुड़ के टुकड़े"
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                  }}
                >
                  <option value="Everyday Gud">Everyday Gud</option>
                  <option value="Functional Bites">Functional Bites</option>
                  <option value="Wholesome Treats">Wholesome Treats</option>
                  <option value="Gift Boxes">Gift Boxes</option>
                </select>
              </div>

              {/* Product Image Upload */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                  Product Image {!editingProduct && '*'}
                </label>
                <div style={{
                  border: '2px dashed #ddd',
                  borderRadius: '8px',
                  padding: '20px',
                  textAlign: 'center',
                  background: '#fafafa'
                }}>
                  {uploadingImage ? (
                    <div>
                      <div style={{ fontSize: '48px', marginBottom: '12px' }}>⏳</div>
                      <p style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
                        Uploading to cloud...
                      </p>
                      <div style={{
                        width: '200px',
                        height: '4px',
                        background: '#e0e0e0',
                        borderRadius: '2px',
                        margin: '0 auto',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: '50%',
                          height: '100%',
                          background: '#d2691e',
                          animation: 'loading 1.5s ease-in-out infinite'
                        }} />
                      </div>
                    </div>
                  ) : imagePreview ? (
                    <div>
                      <img 
                        src={imagePreview} 
                        alt="Product preview" 
                        style={{
                          maxWidth: '200px',
                          maxHeight: '200px',
                          objectFit: 'contain',
                          marginBottom: '12px',
                          borderRadius: '8px'
                        }}
                      />
                      <div>
                        <button
                          type="button"
                          onClick={removeImage}
                          style={{
                            padding: '8px 16px',
                            background: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '48px', marginBottom: '8px' }}>📸</div>
                      <p style={{ marginBottom: '12px', fontSize: '14px', color: '#666' }}>
                        Click to upload product image
                      </p>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleImageSelect}
                        style={{ display: 'none' }}
                        id="imageInput"
                      />
                      <label
                        htmlFor="imageInput"
                        style={{
                          padding: '10px 20px',
                          background: '#6b3e26',
                          color: 'white',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          display: 'inline-block'
                        }}
                      >
                        Choose Image
                      </label>
                      <p style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                        JPG, PNG, or WEBP (Max 5MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION B: PRICING & PACKAGING */}
            <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '2px solid #f0f0f0' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#3d2817' }}>
                💰 Pricing & Packaging
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="199"
                    required
                    min="0"
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Size *
                  </label>
                  <input
                    type="text"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    placeholder="e.g., 500g"
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* SECTION C: DISPLAY SETTINGS */}
            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#3d2817' }}>
                ⚙️ Product Display Settings
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Card Color (Tone) *
                  </label>
                  <select
                    value={formData.tone}
                    onChange={(e) => setFormData({ ...formData, tone: e.target.value as any })}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  >
                    <option value="gold">Gold (Orange/Yellow)</option>
                    <option value="green">Green</option>
                    <option value="orange">Orange (Deep)</option>
                    <option value="rose">Rose (Pink)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    min="0"
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px',
                    }}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>Lower numbers appear first</small>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.inStock}
                    onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>✅ In Stock</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>⭐ Featured (Show on Home Page)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.isPublished}
                    onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>🌐 Published (Visible to Public)</span>
                </label>
              </div>
            </div>

            <div style={{ marginTop: '32px', display: 'flex', gap: '12px' }}>
              <button
                type="submit"
                style={{
                  padding: '12px 32px',
                  background: '#d2691e',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                🔥 {editingProduct ? 'Update' : 'Save'} Product
              </button>
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '12px 32px',
                  background: 'transparent',
                  color: '#666',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: '600', color: '#d2691e', letterSpacing: '0.1em', marginBottom: '8px' }}>
            INVENTORY MANAGEMENT
          </div>
          <h2 style={{ fontSize: '28px', margin: 0, color: '#2d1810' }}>
            Manage <em style={{ color: '#d2691e' }}>Products</em>
          </h2>
          <p style={{ color: '#666', margin: '8px 0 0 0' }}>
            {products.length} products in your store
          </p>
        </div>
        <button
          onClick={() => setShowAddProduct(true)}
          style={{
            padding: '12px 24px',
            background: '#d2691e',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          ➕ Add Product
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>Loading products...</div>
      ) : (
        <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9f6f1', borderBottom: '1px solid #e8e3db' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>IMAGE</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>PRODUCT</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>CATEGORY</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>PRICE</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>SIZE</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>STOCK</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>STATUS</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#6b3e26' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '16px' }}>
                    {product.image ? (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid #e0e0e0'
                        }}
                      />
                    ) : (
                      <div style={{
                        width: '60px',
                        height: '60px',
                        background: '#f5f5f5',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px'
                      }}>
                        📦
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>{product.name}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{product.hindi}</div>
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px' }}>{product.category}</td>
                  <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600' }}>₹{product.price}</td>
                  <td style={{ padding: '16px', fontSize: '14px' }}>{product.size}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        background: product.inStock ? '#d4edda' : '#f8d7da',
                        color: product.inStock ? '#155724' : '#721c24',
                      }}
                    >
                      {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        background: product.isPublished ? '#d1fae5' : '#fee2e2',
                        color: product.isPublished ? '#065f46' : '#991b1b',
                      }}
                    >
                      {product.isPublished ? '🌐 Published' : '📝 Draft'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleEdit(product)}
                        style={{
                          padding: '6px 12px',
                          background: 'transparent',
                          border: '1px solid #d2691e',
                          color: '#d2691e',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleStock(product._id, product.inStock)}
                        style={{
                          padding: '6px 12px',
                          background: 'transparent',
                          border: '1px solid #666',
                          color: '#666',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Toggle Stock
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        style={{
                          padding: '6px 12px',
                          background: 'transparent',
                          border: '1px solid #dc2626',
                          color: '#dc2626',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
