import mongoose from 'mongoose'

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: {
    type: String,
    enum: ['books', 'electronics', 'clothing', 'furniture', 'other'],
    required: true
  },
  images: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  university: { type: mongoose.Schema.Types.ObjectId, ref: 'University' },
  sold: { type: Boolean, default: false },
}, { timestamps: true })

// So that the database finds the newest listings, and the listings of one seller, without reading all
listingSchema.index({ sold: 1, isFeatured: -1, createdAt: -1, _id: -1 })
listingSchema.index({ seller: 1, createdAt: -1 })

export default mongoose.model('Listing', listingSchema)