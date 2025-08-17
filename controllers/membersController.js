// Members Controller - Handles all member-related API operations
const { supabase } = require('../config/database');
const Joi = require('joi');

// Validation schemas
const memberSchema = Joi.object({
  first_name: Joi.string().required().min(1).max(100),
  last_name: Joi.string().required().min(1).max(100),
  email: Joi.string().email().required(),
  phone: Joi.string().optional().pattern(/^[\d\s\-\+\(\)]+$/),
  membership_date: Joi.date().optional(),
  status: Joi.string().valid('active', 'inactive', 'suspended').default('active')
});

const updateMemberSchema = Joi.object({
  first_name: Joi.string().min(1).max(100),
  last_name: Joi.string().min(1).max(100),
  email: Joi.string().email(),
  phone: Joi.string().pattern(/^[\d\s\-\+\(\)]+$/),
  status: Joi.string().valid('active', 'inactive', 'suspended')
}).min(1); // At least one field must be present

/**
 * GET /api/members
 * Get all members with optional filtering
 */
async function getAllMembers(req, res) {
  try {
    const { status, search, limit = 50, page = 1 } = req.query;
    
    let query = supabase
      .from('members')
      .select('*');
    
    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }
    
    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`);
    }
    
    // Apply pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query = query.range(offset, offset + parseInt(limit) - 1);
    
    // Order by last name
    query = query.order('last_name', { ascending: true });
    
    const { data: members, error, count } = await query;
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch members'
      });
    }
    
    res.json({
      success: true,
      data: members,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch members'
    });
  }
}

/**
 * GET /api/members/active
 * Get only active members
 */
async function getActiveMembers(req, res) {
  try {
    const { data: members, error } = await supabase
      .from('members')
      .select('*')
      .eq('status', 'active')
      .order('last_name', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch active members'
      });
    }
    
    res.json({
      success: true,
      data: members,
      message: `Found ${members.length} active members`
    });
  } catch (error) {
    console.error('Get active members error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch active members'
    });
  }
}

/**
 * GET /api/members/:id
 * Get a specific member by ID
 */
async function getMemberById(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    const { data: member, error } = await supabase
      .from('members')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') { // No rows found
        return res.status(404).json({
          error: 'Not Found',
          message: 'Member not found'
        });
      }
      
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch member'
      });
    }
    
    res.json({
      success: true,
      data: member
    });
  } catch (error) {
    console.error('Get member by ID error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch member'
    });
  }
}

/**
 * POST /api/members
 * Create a new member
 */
async function createMember(req, res) {
  try {
    // Validate input
    const { error: validationError, value } = memberSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation Error',
        message: validationError.details[0].message
      });
    }
    
    // Check if email already exists
    const { data: existingMember } = await supabase
      .from('members')
      .select('id')
      .eq('email', value.email)
      .single();
    
    if (existingMember) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A member with this email already exists'
      });
    }
    
    const { data: newMember, error } = await supabase
      .from('members')
      .insert([value])
      .select('*')
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to create member'
      });
    }
    
    res.status(201).json({
      success: true,
      data: newMember,
      message: 'Member registered successfully'
    });
  } catch (error) {
    console.error('Create member error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create member'
    });
  }
}

/**
 * PUT /api/members/:id
 * Update an existing member
 */
async function updateMember(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    // Validate input
    const { error: validationError, value } = updateMemberSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation Error',
        message: validationError.details[0].message
      });
    }
    
    // Check if member exists
    const { data: existingMember, error: fetchError } = await supabase
      .from('members')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Member not found'
        });
      }
      console.error('Database error:', fetchError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch member'
      });
    }
    
    // Check email uniqueness if email is being updated
    if (value.email && value.email !== existingMember.email) {
      const { data: emailConflict } = await supabase
        .from('members')
        .select('id')
        .eq('email', value.email)
        .single();
      
      if (emailConflict) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'A member with this email already exists'
        });
      }
    }
    
    const { data: updatedMember, error } = await supabase
      .from('members')
      .update(value)
      .eq('id', parseInt(id))
      .select('*')
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to update member'
      });
    }
    
    res.json({
      success: true,
      data: updatedMember,
      message: 'Member updated successfully'
    });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update member'
    });
  }
}

/**
 * DELETE /api/members/:id
 * Delete a member (only if no active borrowings)
 */
async function deleteMember(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    // Check if member exists
    const { data: member, error: fetchError } = await supabase
      .from('members')
      .select('*')
      .eq('id', parseInt(id))
      .single();
    
    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Member not found'
        });
      }
      console.error('Database error:', fetchError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch member'
      });
    }
    
    // Check if member has active borrowings
    const { data: activeBorrowings, error: borrowingError } = await supabase
      .from('borrowings')
      .select('id')
      .eq('member_id', parseInt(id))
      .in('status', ['borrowed', 'overdue']);
    
    if (borrowingError) {
      console.error('Database error:', borrowingError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to check member borrowing status'
      });
    }
    
    if (activeBorrowings && activeBorrowings.length > 0) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'Cannot delete member with active borrowings'
      });
    }
    
    const { error: deleteError } = await supabase
      .from('members')
      .delete()
      .eq('id', parseInt(id));
    
    if (deleteError) {
      console.error('Database error:', deleteError);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to delete member'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Member deleted successfully',
      data: { deleted_member: member }
    });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete member'
    });
  }
}

/**
 * GET /api/members/:id/books
 * Get member's currently borrowed books
 */
async function getMemberBooks(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    // Check if member exists
    const { data: member, error: memberError } = await supabase
      .from('members')
      .select('id, first_name, last_name')
      .eq('id', parseInt(id))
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
        message: 'Failed to fetch member'
      });
    }
    
    // Get member's borrowed books
    const { data: borrowings, error } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        status,
        books:book_id (
          id,
          title,
          author_name,
          isbn
        )
      `)
      .eq('member_id', parseInt(id))
      .in('status', ['borrowed', 'overdue'])
      .order('borrow_date', { ascending: false });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch member books'
      });
    }
    
    res.json({
      success: true,
      data: {
        member: member,
        borrowed_books: borrowings,
        total_borrowed: borrowings.length
      }
    });
  } catch (error) {
    console.error('Get member books error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch member books'
    });
  }
}

/**
 * GET /api/members/:id/history
 * Get member's complete borrowing history
 */
async function getMemberHistory(req, res) {
  try {
    const { id } = req.params;
    const { limit = 20, page = 1 } = req.query;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    // Check if member exists
    const { data: member, error: memberError } = await supabase
      .from('members')
      .select('id, first_name, last_name')
      .eq('id', parseInt(id))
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
        message: 'Failed to fetch member'
      });
    }
    
    // Get member's borrowing history with pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const { data: history, error, count } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        return_date,
        status,
        books:book_id (
          id,
          title,
          author_name
        )
      `, { count: 'exact' })
      .eq('member_id', parseInt(id))
      .range(offset, offset + parseInt(limit) - 1)
      .order('borrow_date', { ascending: false });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch member history'
      });
    }
    
    res.json({
      success: true,
      data: {
        member: member,
        borrowing_history: history,
        total_borrowings: count
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    console.error('Get member history error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch member history'
    });
  }
}

/**
 * GET /api/members/:id/overdue
 * Get member's overdue books
 */
async function getMemberOverdue(req, res) {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        error: 'Invalid Input',
        message: 'Member ID must be a valid number'
      });
    }
    
    // Check if member exists
    const { data: member, error: memberError } = await supabase
      .from('members')
      .select('id, first_name, last_name, email')
      .eq('id', parseInt(id))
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
        message: 'Failed to fetch member'
      });
    }
    
    // Get member's overdue books
    const { data: overdueBooks, error } = await supabase
      .from('borrowings')
      .select(`
        id,
        borrow_date,
        due_date,
        books:book_id (
          id,
          title,
          author_name
        )
      `)
      .eq('member_id', parseInt(id))
      .eq('status', 'overdue')
      .order('due_date', { ascending: true });
    
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        error: 'Database Error',
        message: 'Failed to fetch overdue books'
      });
    }
    
    res.json({
      success: true,
      data: {
        member: member,
        overdue_books: overdueBooks,
        total_overdue: overdueBooks.length
      }
    });
  } catch (error) {
    console.error('Get member overdue error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch member overdue books'
    });
  }
}

module.exports = {
  getAllMembers,
  getActiveMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  getMemberBooks,
  getMemberHistory,
  getMemberOverdue
};
