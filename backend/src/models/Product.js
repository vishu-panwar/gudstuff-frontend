import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    hindi: {
      type: String,
      required: [true, 'Hindi name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      trim: true,
    },
    tone: {
      type: String,
      required: [true, 'Tone/color is required'],
      enum: ['gold', 'green', 'orange', 'rose'],
      default: 'gold',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Everyday Gud', 'Functional Bites', 'Wholesome Treats', 'Gift Boxes'],
      default: 'Everyday Gud',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: null,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true, // Products are published by default when created
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
productSchema.index({ category: 1, sortOrder: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ inStock: 1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
