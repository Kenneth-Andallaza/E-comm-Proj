import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    brand: String,
    images: [String],
    inventory: { type: Number, default: 0, min: 0 },
    sku: { type: String, unique: true, sparse: true },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'active' },
    featured: { type: Boolean, default: false },
    salesCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

productSchema.methods.recalculateRating = function recalculateRating() {
  this.reviewCount = this.reviews.length;
  this.rating = this.reviewCount
    ? Number((this.reviews.reduce((sum, review) => sum + review.rating, 0) / this.reviewCount).toFixed(1))
    : 0;
};

const Product = mongoose.model('Product', productSchema);
export default Product;

