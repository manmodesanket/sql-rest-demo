// Members API Routes
const express = require('express');
const router = express.Router();
const membersController = require('../controllers/membersController');

// Basic CRUD operations
router.get('/', membersController.getAllMembers);       // GET /api/members
router.get('/active', membersController.getActiveMembers); // GET /api/members/active
router.get('/:id', membersController.getMemberById);   // GET /api/members/:id
router.post('/', membersController.createMember);      // POST /api/members
router.put('/:id', membersController.updateMember);    // PUT /api/members/:id
router.delete('/:id', membersController.deleteMember); // DELETE /api/members/:id

// Member-specific endpoints
router.get('/:id/books', membersController.getMemberBooks);     // GET /api/members/:id/books
router.get('/:id/history', membersController.getMemberHistory); // GET /api/members/:id/history
router.get('/:id/overdue', membersController.getMemberOverdue); // GET /api/members/:id/overdue

module.exports = router;
