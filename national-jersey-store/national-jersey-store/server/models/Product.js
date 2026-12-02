const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['home', 'away', 'third', 'retro', 'goalkeeper', 'kids'],
      default: 'home',
    },
    team: { type: String, default: 'Super Eagles' },
    season: { type: String, default: '2025/26' },
    price: { type: Number, required: true, min: 0 }, // stored in Naira (kobo-free)
    oldPrice: { type: Number, default: 0 },
    image: { type: String, default: '' }, // path under /images/jerseys
    colors: { type: [String], default: ['green'] },
    sizes: { type: [String], default: ['S', 'M', 'L', 'XL', 'XXL'] },
    stock: { type: Number, default: 50, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);
