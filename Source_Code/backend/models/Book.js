const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, default: 'Unknown Author' },
  coverUrl: { type: String, default: '' },
  openLibraryKey: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Want to Read', 'Currently Reading', 'Completed'],
    default: 'Want to Read'
  },
  currentPage: { type: Number, default: 0, min: 0 },
  totalPages: { type: Number, default: 0, min: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
