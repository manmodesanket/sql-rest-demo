// Books API Routes
const express = require('express');
const router = express.Router();
const booksController = require('../controllers/booksController');

// Basic CRUD operations
router.get('/', booksController.getAllBooks);           // GET /api/books
router.get('/available', booksController.getAvailableBooks); // GET /api/books/available
router.get('/:id', booksController.getBookById);       // GET /api/books/:id
router.post('/', booksController.createBook);          // POST /api/books
router.put('/:id', booksController.updateBook);        // PUT /api/books/:id
router.delete('/:id', booksController.deleteBook);     // DELETE /api/books/:id

// Advanced endpoints
router.get('/search/:query', booksController.searchBooks); // GET /api/books/search/:query

module.exports = router;
