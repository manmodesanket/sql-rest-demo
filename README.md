# Library Management System - PostgreSQL REST API

A simple Library Management System built for teaching REST APIs and SQL concepts using Node.js and PostgreSQL.

## Database Setup

### Prerequisites
- PostgreSQL installed and running
- Node.js (for the upcoming REST API)

### Quick Setup

1. **Create PostgreSQL Database:**
   ```bash
   createdb library_management
   ```

2. **Initialize with Schema and Sample Data:**
   ```bash
   psql -d library_management -f init_database.sql
   ```

3. **Verify Setup:**
   ```bash
   psql -d library_management -c "SELECT COUNT(*) FROM books;"
   ```

## Database Schema

### Tables
- **books**: Library book inventory
- **members**: Library members
- **borrowings**: Book borrowing transactions

### Key PostgreSQL Features Used
- `SERIAL` for auto-incrementing primary keys
- `CHECK` constraints for data validation
- Automatic `updated_at` timestamp triggers
- Foreign key relationships with CASCADE delete
- Indexes for performance optimization

## Sample Data Included

- **10 Books**: Classic literature collection
- **10 Members**: Mix of active/inactive members  
- **12 Borrowings**: Current loans, overdue books, and historical data

## Files

- `schema.sql` - PostgreSQL table definitions with constraints and triggers
- `sample_data.sql` - Sample data inserts
- `init_database.sql` - One-command setup script
- `data_overview.md` - Teaching guide with sample queries

## Teaching Examples

### Basic Queries
```sql
-- Get all available books
SELECT title, author_name, available_copies 
FROM books 
WHERE available_copies > 0;

-- Find overdue books
SELECT m.first_name, m.last_name, b.title, br.due_date
FROM borrowings br
JOIN members m ON br.member_id = m.id
JOIN books b ON br.book_id = b.id
WHERE br.status = 'overdue';
```

### REST API Endpoints (Coming Next)
- `GET /books` - List all books
- `POST /books` - Add new book
- `GET /members` - List members
- `POST /borrowings` - Borrow a book
- `PUT /borrowings/:id/return` - Return a book

Perfect for learning:
- Database relationships
- JOIN operations
- Aggregate functions
- REST API design
- CRUD operations

Ready to build the Node.js REST API on top of this PostgreSQL foundation! 🚀
