const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// [CREATE] Add book to shelf
router.post('/', async (req, res) => {
  try {
    const { title, author, coverUrl, openLibraryKey, totalPages, status } = req.body;
    const newBook = new Book({
      title,
      author,
      coverUrl,
      openLibraryKey,
      totalPages: totalPages || 0,
      status: status || 'Want to Read'
    });
    const saved = await newBook.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// [READ ALL] Get books with optional ?status= query filter
router.get('/', async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const books = await Book.find(filter).sort({ updatedAt: -1 });
    res.status(200).json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// [READ ONE] Get individual book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// [UPDATE] Patch progress, rating, notes or shelf state
router.patch('/:id', async (req, res) => {
  try {
    const updated = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// [DELETE] Remove book from personal shelf
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
