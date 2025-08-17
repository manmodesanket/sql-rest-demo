// Borrowings Controller - Handles all borrowing-related API operations
const { supabase } = require('../config/database');
const Joi = require('joi');

// Validation schemas
const borrowBookSchema = Joi.object({
  member_id: Joi.number().integer().positive().required(),
  book_id: Joi.number().integer().positive().required(),
  due_date: Joi.date().greater('now').optional() // Optional, will default to 14 days
});

/**
 * GET /api/borrowings
 * Get all borrowings with optional filtering
 */
async function getAllBorrowings(req, res) {
  try {
    const { status, member_id, book_id, limit = 50, page = 1 } = req.query;
    
    let query = supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        status,
        members:member_id (
          id,
          first_name,
          last_name,
          email
        ),
        books:book_id (
          id,
          title,
          author_name,
          isbn
        )
      `, { count: 'exact' });
    
    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }
    
    if (member_id) {
      query = query.eq('member_id', parseInt(member_id));
    }
    
    if (book_id) {
      query = query.eq('book_id', parseInt(book_id));
    }
    
    // Apply pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query = query.range(offset, offset + parseInt(limit) - 1);
    
    // Order by borrow date (newest first)
    query = query.order('borrow_date', { ascending: false });
    
    const { data: borrowings, error, count } = await query;
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch borrowings'
      });
    }
    
    res.json({
      success: true,
      data: borrowings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    console.error('Get borrowings error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch borrowings'
    });
  }
}

/**
 * GET /api/borrowings/active
 * Get all currently active borrowings (borrowed + overdue)
 */
async function getActiveBorrowings(req, res) {
  try {
    const { data: borrowings, error } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        status,
        members:member_id (
          id,
          first_name,
          last_name,
          email
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .in('status', ['borrowed', 'overdue'])
      .order('due_date', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch active borrowings'
      });
    }
    
    res.json({
      success: true,
      data: borrowings,
      message: `Found ${borrowings.length} active borrowings`
    });
  } catch (error) {
    console.error('Get active borrowings error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch active borrowings'
    });
  }
}

/**
 * GET /api/borrowings/overdue
 * Get all overdue borrowings
 */
async function getOverdueBorrowings(req, res) {
  try {
    const { data: overdueBorrowings, error } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        members:member_id (
          id,
          first_name,
          last_name,
          email,
          phone
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .eq('status', 'overdue')
      .order('due_date', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch overdue borrowings'
      });
    }
    
    // Calculate days overdue for each borrowing
    const borrowingsWithDaysOverdue = overdueBorrowings.map(borrowing => ({
      ...borrowing,
      days_overdue: Math.floor((new Date() - new Date(borrowing.due_date)) / (1000 * 60 * 60 * 24))
    }));
    
    res.json({
      success: true,
      data: borrowingsWithDaysOverdue,
      message: `Found ${overdueBorrowings.length} overdue borrowings`
    });
  } catch (error) {
    console.error('Get overdue borrowings error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch overdue borrowings'
    });
  }
}

/**
 * GET /api/borrowings/history
 * Get all returned borrowings (historical data)
 */
async function getBorrowingHistory(req, res) {
  try {
    const { limit = 50, page = 1 } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const { data: history, error, count } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        members:member_id (
          id,
          first_name,
          last_name
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `, { count: 'exact' })
      .eq('status', 'returned')
      .range(offset, offset + parseInt(limit) - 1)
      .order('return_date', { ascending: false });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch borrowing history'
      });
    }
    
    res.json({
      success: true,
      data: history,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    console.error('Get borrowing history error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch borrowing history'
    });
  }
}

/**
 * GET /api/borrowings/:id
 * Get a specific borrowing by ID
 */
async function getBorrowingById(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Borrowing ID must be a valid number'
      });
    }
    
    const { data: borrowing, error } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        status,
        members:member_id (
          id,
          first_name,
          last_name,
          email
        ),
        books:book_id (
          id,
          title,
          author_name,
          isbn
        )
      `)
      .eq('id', parseInt(id))
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') { // No rows found
        return res.status(404).json({
          error: 'Not Found',
          message: 'Borrowing not found'
        });
      }
      
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch borrowing'
      });
    }
    
    res.json({
      success: true,
      data: borrowing
    });
  } catch (error) {
    console.error('Get borrowing by ID error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch borrowing'
    });
  }
}

/**
 * POST /api/borrowings
 * Borrow a book (complex business logic)
 */
async function borrowBook(req, res) {
  try {
    // Validate input
    const { error: validationError, value } = borrowBookSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation Error',
        message: validationError.details[0].message
      });
    }
    
    const { member_id, book_id, due_date } = value;
    
    // Set default due date (14 days from now) if not provided
    const finalDueDate = due_date || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    // Start a transaction-like operation
    // 1. Check if member exists and is active
    const { data: member, error: memberError } = await supabase
      .from('members')
      .select('id, first_name, last_name, status')
      .eq('id', member_id)
      .single();
    
    if (memberError) {
      if (memberError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Member not found'
        });
      }
      console.error('Database error:', memberError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to verify member'
      });
    }
    
    if (member.status !== 'active') {
      return res.status(400).json({
        error: 'Member Not Active',
        message: 'Only active members can borrow books'
      });
    }
    
    // 2. Check if book exists and is available
    const { data: book, error: bookError } = await supabase
      .from('books')
      .select('id, title, author_name, available_copies')
      .eq('id', book_id)
      .single();
    
    if (bookError) {
      if (bookError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Book not found'
        });
      }
      console.error('Database error:', bookError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to verify book'
      });
    }
    
    if (book.available_copies <= 0) {
      return res.status(409).json({
        error: 'Book Not Available',
        message: 'This book is currently not available for borrowing'
      });
    }
    
    // 3. Check if member already has this book borrowed
    const { data: existingBorrowing, error: borrowingCheckError } = await supabase
      .from('borrowings')
      .select('id')
      .eq('member_id', member_id)
      .eq('book_id', book_id)
      .in('status', ['borrowed', 'overdue'])
      .single();
    
    if (borrowingCheckError && borrowingCheckError.code !== 'PGRST116') {
      console.error('Database error:', borrowingCheckError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to check existing borrowings'
      });
    }
    
    if (existingBorrowing) {
      return res.status(409).json({
        error: 'Already Borrowed',
        message: 'Member already has this book borrowed'
      });
    }
    
    // 4. Create borrowing record
    const { data: newBorrowing, error: createError } = await supabase
      .from('borrowings')
      .insert([{
        member_id: member_id,
        book_id: book_id,
        due_date: finalDueDate,
        status: 'borrowed'
      }])
      .select(`
        id,
        borrow_date,
        due_date,
        status,
        members:member_id (
          id,
          first_name,
          last_name
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .single();
    
    if (createError) {
      console.error('Database error:', createError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to create borrowing record'
      });
    }
    
    // 5. Update book availability
    const { error: updateError } = await supabase
      .from('books')
      .update({ available_copies: book.available_copies - 1 })
      .eq('id', book_id);
    
    if (updateError) {
      console.error('Database error:', updateError);
      // TODO: In a real app, we'd rollback the borrowing record here
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to update book availability'
      });
    }
    
    res.status(201).json({
      success: true,
      data: newBorrowing,
      message: 'Book borrowed successfully'
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to borrow book'
    });
  }
}

/**
 * PUT /api/borrowings/:id/return
 * Return a borrowed book
 */
async function returnBook(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Borrowing ID must be a valid number'
      });
    }
    
    // 1. Check if borrowing exists and is active
    const { data: borrowing, error: borrowingError } = await supabase
      .from('borrowings')
      .select(`
        id,
        book_id,
        status,
        due_date,
        members:member_id (
          id,
          first_name,
          last_name
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .eq('id', parseInt(id))
      .single();
    
    if (borrowingError) {
      if (borrowingError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Borrowing not found'
        });
      }
      console.error('Database error:', borrowingError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch borrowing'
      });
    }
    
    if (borrowing.status === 'returned') {
      return res.status(400).json({
        error: 'Already Returned',
        message: 'This book has already been returned'
      });
    }
    
    if (!['borrowed', 'overdue'].includes(borrowing.status)) {
      return res.status(400).json({
        error: 'Invalid Status',
        message: 'Cannot return book with current status'
      });
    }
    
    // 2. Update borrowing record to returned
    const { data: updatedBorrowing, error: updateError } = await supabase
      .from('borrowings')
      .update({
        return_date: new Date().toISOString().split('T')[0],
        status: 'returned'
      })
      .eq('id', parseInt(id))
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        status,
        members:member_id (
          id,
          first_name,
          last_name
        ),
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .single();
    
    if (updateError) {
      console.error('Database error:', updateError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to update borrowing record'
      });
    }
    
    // 3. Update book availability
    const { data: book, error: bookFetchError } = await supabase
      .from('books')
      .select('available_copies')
      .eq('id', borrowing.book_id)
      .single();
    
    if (bookFetchError) {
      console.error('Database error:', bookFetchError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch book details'
      });
    }
    
    const { error: bookUpdateError } = await supabase
      .from('books')
      .update({ available_copies: book.available_copies + 1 })
      .eq('id', borrowing.book_id);
    
    if (bookUpdateError) {
      console.error('Database error:', bookUpdateError);
      // TODO: In a real app, we'd rollback the borrowing update here
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to update book availability'
      });
    }
    
    res.json({
      success: true,
      data: updatedBorrowing,
      message: 'Book returned successfully'
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to return book'
    });
  }
}

module.exports = {
  getAllBorrowings,
  getActiveBorrowings,
  getOverdueBorrowings,
  getBorrowingHistory,
  getBorrowingById,
  borrowBook,
  returnBook
};
