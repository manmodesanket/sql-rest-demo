-- Sample Data for Library Management System
-- 10 records per table for teaching purposes

-- Sample Books Data (10 records)
INSERT INTO books (title, author_name, isbn, publication_year, total_copies, available_copies) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 1925, 3, 2),
('To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 1960, 2, 1),
('1984', 'George Orwell', '978-0-452-28423-4', 1949, 4, 3),
('Pride and Prejudice', 'Jane Austen', '978-0-14-143951-8', 1813, 2, 2),
('The Catcher in the Rye', 'J.D. Salinger', '978-0-316-76948-0', 1951, 3, 2),
('Lord of the Flies', 'William Golding', '978-0-571-05686-2', 1954, 2, 1),
('Animal Farm', 'George Orwell', '978-0-452-28424-1', 1945, 3, 3),
('The Hobbit', 'J.R.R. Tolkien', '978-0-547-92822-7', 1937, 4, 3),
('Brave New World', 'Aldous Huxley', '978-0-06-085052-4', 1932, 2, 1),
('The Lord of the Rings', 'J.R.R. Tolkien', '978-0-544-00341-5', 1954, 3, 2);

-- Sample Members Data (10 records)
INSERT INTO members (first_name, last_name, email, phone, membership_date, status) VALUES
('John', 'Doe', 'john.doe@email.com', '555-0101', '2024-01-15', 'active'),
('Jane', 'Smith', 'jane.smith@email.com', '555-0102', '2024-01-20', 'active'),
('Mike', 'Johnson', 'mike.johnson@email.com', '555-0103', '2024-02-01', 'active'),
('Sarah', 'Williams', 'sarah.williams@email.com', '555-0104', '2024-02-10', 'active'),
('David', 'Brown', 'david.brown@email.com', '555-0105', '2024-02-15', 'active'),
('Lisa', 'Davis', 'lisa.davis@email.com', '555-0106', '2024-03-01', 'active'),
('Tom', 'Wilson', 'tom.wilson@email.com', '555-0107', '2024-03-05', 'inactive'),
('Emily', 'Taylor', 'emily.taylor@email.com', '555-0108', '2024-03-10', 'active'),
('Chris', 'Anderson', 'chris.anderson@email.com', '555-0109', '2024-03-15', 'active'),
('Amanda', 'Martinez', 'amanda.martinez@email.com', '555-0110', '2024-03-20', 'active');

-- Sample Borrowings Data (showing various statuses and relationships)
INSERT INTO borrowings (member_id, book_id, borrow_date, due_date, return_date, status) VALUES
-- Currently borrowed books
(1, 1, '2024-12-01', '2024-12-15', NULL, 'borrowed'),
(2, 3, '2024-12-05', '2024-12-19', NULL, 'borrowed'),
(3, 6, '2024-12-10', '2024-12-24', NULL, 'borrowed'),
(4, 9, '2024-12-12', '2024-12-26', NULL, 'borrowed'),
(5, 10, '2024-12-14', '2024-12-28', NULL, 'borrowed'),

-- Overdue books (past due date)
(6, 2, '2024-11-15', '2024-11-29', NULL, 'overdue'),
(8, 8, '2024-11-20', '2024-12-04', NULL, 'overdue'),

-- Returned books (historical data)
(1, 4, '2024-11-01', '2024-11-15', '2024-11-12', 'returned'),
(2, 5, '2024-11-05', '2024-11-19', '2024-11-18', 'returned'),
(3, 7, '2024-11-10', '2024-11-24', '2024-11-22', 'returned'),
(9, 1, '2024-10-15', '2024-10-29', '2024-10-28', 'returned'),
(10, 3, '2024-10-20', '2024-11-03', '2024-11-01', 'returned');
