-- Complete Database Initialization Script for PostgreSQL
-- Run this to set up the entire library database with sample data

-- Execute schema creation
\i schema.sql

-- Execute sample data insertion
\i sample_data.sql

-- Verify the setup with some basic queries
\echo '=== Database Setup Complete ==='
\echo ''
\echo 'Books in library:'
SELECT COUNT(*) as total_books FROM books;

\echo ''
\echo 'Active members:'
SELECT COUNT(*) as active_members FROM members WHERE status = 'active';

\echo ''
\echo 'Current borrowings:'
SELECT COUNT(*) as current_borrowings FROM borrowings WHERE status IN ('borrowed', 'overdue');

\echo ''
\echo 'Available books:'
SELECT title, author_name, available_copies FROM books WHERE available_copies > 0;
