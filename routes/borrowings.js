// Borrowings API Routes
const express = require('express');
const router = express.Router();
const borrowingsController = require('../controllers/borrowingsController');

// Core borrowing operations
router.get('/', borrowingsController.getAllBorrowings);        // GET /api/borrowings
router.get('/active', borrowingsController.getActiveBorrowings); // GET /api/borrowings/active
router.get('/overdue', borrowingsController.getOverdueBorrowings); // GET /api/borrowings/overdue
router.get('/history', borrowingsController.getBorrowingHistory); // GET /api/borrowings/history
router.get('/:id', borrowingsController.getBorrowingById);     // GET /api/borrowings/:id
router.post('/', borrowingsController.borrowBook);            // POST /api/borrowings
router.put('/:id/return', borrowingsController.returnBook);   // PUT /api/borrowings/:id/return

module.exports = router;
