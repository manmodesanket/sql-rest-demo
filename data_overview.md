# Library Management System - Sample Data Overview

## Database Structure

### 1. Books Table (10 records)
- Classic literature collection
- Mix of popular authors (George Orwell, J.R.R. Tolkien, etc.)
- Varying availability (some books fully available, others partially borrowed)
- Realistic ISBNs and publication years

### 2. Members Table (10 records)
- 9 active members, 1 inactive
- Realistic names and contact information
- Members joined throughout 2024
- Mix of borrowing histories

### 3. Borrowings Table (12 records)
- **Currently Borrowed**: 5 books out on loan
- **Overdue**: 2 books past due date
- **Returned**: 5 books with complete borrowing history
- Demonstrates various borrowing patterns

## Data Relationships Summary

- **John Doe** (ID: 1): Has "The Great Gatsby" currently borrowed, previously returned "Pride and Prejudice"
- **Jane Smith** (ID: 2): Has "1984" currently borrowed, previously returned "The Catcher in the Rye"
- **Mike Johnson** (ID: 3): Has "Lord of the Flies" currently borrowed, previously returned "Animal Farm"
- **Lisa Davis** (ID: 6): Has "To Kill a Mockingbird" **OVERDUE**
- **Emily Taylor** (ID: 8): Has "The Hobbit" **OVERDUE**

## Teaching Examples with This Data

### Basic Queries
```sql
-- Get all available books
SELECT title, author_name, available_copies 
FROM books 
WHERE available_copies > 0;

-- Find all active members
SELECT first_name, last_name, email 
FROM members 
WHERE status = 'active';
```

### JOIN Queries
```sql
-- See who has borrowed which books
SELECT m.first_name, m.last_name, b.title, br.borrow_date
FROM borrowings br
JOIN members m ON br.member_id = m.id
JOIN books b ON br.book_id = b.id
WHERE br.status = 'borrowed';

-- Find overdue books with member details
SELECT m.first_name, m.last_name, m.email, b.title, br.due_date
FROM borrowings br
JOIN members m ON br.member_id = m.id
JOIN books b ON br.book_id = b.id
WHERE br.status = 'overdue';
```

### Aggregation Queries
```sql
-- Count books by author
SELECT author_name, COUNT(*) as book_count
FROM books
GROUP BY author_name
ORDER BY book_count DESC;

-- Member borrowing statistics
SELECT m.first_name, m.last_name, COUNT(br.id) as total_borrowings
FROM members m
LEFT JOIN borrowings br ON m.id = br.member_id
GROUP BY m.id, m.first_name, m.last_name
ORDER BY total_borrowings DESC;
```

## REST API Endpoints to Build

1. **Books Management**
   - `GET /books` - List all books
   - `GET /books/available` - Show only available books
   - `POST /books` - Add new book

2. **Members Management**
   - `GET /members` - List all members
   - `GET /members/active` - Show only active members
   - `POST /members` - Register new member

3. **Borrowings Management**
   - `POST /borrowings` - Borrow a book
   - `PUT /borrowings/:id/return` - Return a book
   - `GET /borrowings/overdue` - Find overdue books
   - `GET /members/:id/current-books` - Member's current books

This data provides realistic scenarios for teaching SQL concepts and REST API development!

## PostgreSQL Setup

```bash
# Create PostgreSQL database
createdb library_management

# Initialize with schema and sample data
psql -d library_management -f init_database.sql

# Connect to verify setup
psql -d library_management -c "SELECT COUNT(*) FROM books;"
```
