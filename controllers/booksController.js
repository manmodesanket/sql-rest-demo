// Books Controller - Handles all book-related API operations
const { supabase } = require('../config/database');
const Joi = require('joi');

// Validation schemas
const bookSchema = Joi.object({
  title: Joi.string().required().min(1).max(255),
  author_name: Joi.string().required().min(1).max(255),
  isbn: Joi.string().optional().pattern(/^[\d-]+$/),
  publication_year: Joi.number().integer().min(1000).max(new Date().getFullYear() + 1).optional(),
  total_copies: Joi.number().integer().min(1).default(1),
  available_copies: Joi.number().integer().min(0).optional()
});

const updateBookSchema = Joi.object({
  title: Joi.string().min(1).max(255),
  author_name: Joi.string().min(1).max(255),
  isbn: Joi.string().pattern(/^[\d-]+$/),
  publication_year: Joi.number().integer().min(1000).max(new Date().getFullYear() + 1),
  total_copies: Joi.number().integer().min(1),
  available_copies: Joi.number().integer().min(0)
}).min(1); // At least one field must be present

/**
 * GET /api/books
 * Get all books with optional filtering
 */
async function getAllBooks(req, res) {
  try {
    const { author, available, year, limit = 50, page = 1 } = req.query;
    
    let query = supabase
      .from('books')
      .select('*');
    
    // Apply filters
    if (author) {
      query = query.ilike('author_name', `%${author}%`);
    }
    
    if (available === 'true') {
      query = query.gt('available_copies', 0);
    }
    
    if (year) {
      query = query.eq('publication_year', parseInt(year));
    }
    
    // Apply pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query = query.range(offset, offset + parseInt(limit) - 1);
    
    // Order by title
    query = query.order('title', { ascending: true });
    
    const { data: books, error, count } = await query;
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch books'
      });
    }
    
    res.json({
      success: true,
      data: books,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch books'
    });
  }
}

/**
 * GET /api/books/available
 * Get only available books (available_copies > 0)
 */
async function getAvailableBooks(req, res) {
  try {
    const { data: books, error } = await supabase
      .from('books')
      .select('*')
      .gt('available_copies', 0)
      .order('title', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch available books'
      });
    }
    
    res.json({
      success: true,
      data: books,
      message: `Found ${books.length} available books`
    });
  } catch (error) {
    console.error('Get available books error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch available books'
    });
  }
}

/**
 * GET /api/books/:id
 * Get a specific book by ID
 */
async function getBookById(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Book ID must be a valid number'
      });
    }
    
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') { // No rows found
        return res.status(404).json({
          error: 'Not Found',
          message: 'Book not found'
        });
      }
      
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch book'
      });
    }
    
    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    console.error('Get book by ID error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch book'
    });
  }
}

/**
 * POST /api/books
 * Create a new book
 */
async function createBook(req, res) {
  try {
    // Validate input
    const { error: validationError, value } = bookSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation Error',
        message: validationError.details[0].message
      });
    }
    
    // Set available_copies to total_copies if not provided
    if (!value.available_copies) {
      value.available_copies = value.total_copies;
    }
    
    // Check if ISBN already exists
    if (value.isbn) {
      const { data: existingBook } = await supabase
        .from('books')
        .select('id')
        .eq('isbn', value.isbn)
        .single();
      
      if (existingBook) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'A book with this ISBN already exists'
        });
      }
    }
    
    const { data: newBook, error } = await supabase
      .from('books')
      .insert([value])
      .select('*')
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to create book'
      });
    }
    
    res.status(201).json({
      success: true,
      data: newBook,
      message: 'Book created successfully'
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create book'
    });
  }
}

/**
 * PUT /api/books/:id
 * Update an existing book
 */
async function updateBook(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Book ID must be a valid number'
      });
    }
    
    // Validate input
    const { error: validationError, value } = updateBookSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation Error',
        message: validationError.details[0].message
      });
    }
    
    // Check if book exists
    const { data: existingBook, error: fetchError } = await supabase
      .from('books')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Book not found'
        });
      }
      console.error('Database error:', fetchError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch book'
      });
    }
    
    // Check ISBN uniqueness if ISBN is being updated
    if (value.isbn && value.isbn !== existingBook.isbn) {
      const { data: isbnConflict } = await supabase
        .from('books')
        .select('id')
        .eq('isbn', value.isbn)
        .single();
      
      if (isbnConflict) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'A book with this ISBN already exists'
        });
      }
    }
    
    const { data: updatedBook, error } = await supabase
      .from('books')
      .update(value)
      .eq('id', parseInt(id))
      .select('*')
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to update book'
      });
    }
    
    res.json({
      success: true,
      data: updatedBook,
      message: 'Book updated successfully'
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update book'
    });
  }
}

/**
 * DELETE /api/books/:id
 * Delete a book (only if not currently borrowed)
 */
async function deleteBook(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Book ID must be a valid number'
      });
    }
    
    // Check if book exists
    const { data: book, error: fetchError } = await supabase
      .from('books')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Book not found'
        });
      }
      console.error('Database error:', fetchError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch book'
      });
    }
    
    // Check if book is currently borrowed
    const { data: activeBorrowings, error: borrowingError } = await supabase
      .from('borrowings')
      .select('id')
      .eq('book_id', parseInt(id))
      .in('status', ['borrowed', 'overdue']);
    
    if (borrowingError) {
      console.error('Database error:', borrowingError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to check book borrowing status'
      });
    }
    
    if (activeBorrowings && activeBorrowings.length > 0) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'Cannot delete book that is currently borrowed'
      });
    }
    
    const { error: deleteError } = await supabase
      .from('books')
      .delete()
      .eq('id', parseInt(id));
    
    if (deleteError) {
      console.error('Database error:', deleteError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to delete book'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
      data: { deleted_book: book }
    });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete book'
    });
  }
}

/**
 * GET /api/books/search/:query
 * Search books by title or author
 */
async function searchBooks(req, res) {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Search query cannot be empty'
      });
    }
    
    const { data: books, error } = await supabase
      .from('books')
      .select('*')
      .or(`title.ilike.%${query}%,author_name.ilike.%${query}%`)
      .limit(parseInt(limit))
      .order('title', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to search books'
      });
    }
    
    res.json({
      success: true,
      data: books,
      search_query: query,
      results_count: books.length
    });
  } catch (error) {
    console.error('Search books error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to search books'
    });
  }
}

module.exports = {
  getAllBooks,
  getAvailableBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  searchBooks
};
