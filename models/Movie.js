const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  poster: { type: String, default: '' },
  description: { type: String, default: '' },
  year: { type: Number },
  rating: { type: Number, default: 0 },
  duration: { type: String, default: '' },
  country: { type: String, default: '' },
  genres: [{ type: String }],
  category: { type: String, default: 'tarjima_kinolar' },
  isSerial: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  trailer: { type: String, default: '' },
  tmdbId: { type: Number },
  videos: [{
    quality: { type: String },
    url: { type: String }
  }],
  episodes: [{
    season: { type: Number },
    episode: { type: Number },
    title: { type: String },
    videos: [{
      quality: { type: String },
      url: { type: String }
    }]
  }],
  createdAt: { type: Date, default: Date.now }
});

movieSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Movie', movieSchema);