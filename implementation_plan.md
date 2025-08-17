# Implementation Plan - REST API Priority Order

## 🎯 **Phase 1: Basic CRUD (Start Here)**
Perfect for teaching fundamental REST concepts:

### 1. Books Management (Essential)
```
✅ GET    /api/books              - List all books
✅ GET    /api/books/:id          - Get specific book  
✅ POST   /api/books              - Add new book
✅ PUT    /api/books/:id          - Update book
✅ DELETE /api/books/:id          - Remove book
```

**SQL Examples:**
```sql
-- GET /api/books
SELECT * FROM books ORDER BY title;

-- GET /api/books/:id  
SELECT * FROM books WHERE id = $1;

-- POST /api/books
INSERT INTO books (title, author_name, isbn, publication_year, total_copies, available_copies) 
VALUES ($1, $2, $3, $4, $5, $5) RETURNING *;
```

### 2. Members Management (Essential)
```
✅ GET    /api/members            - List all members
✅ GET    /api/members/:id        - Get member details
✅ POST   /api/members            - Register new member
✅ PUT    /api/members/:id        - Update member
```

---

## 🎯 **Phase 2: Business Logic (Intermediate)**
Teaches JOIN operations and business rules:

### 3. Basic Borrowings
```
✅ POST   /api/borrowings         - Borrow a book
✅ PUT    /api/borrowings/:id/return - Return a book
✅ GET    /api/borrowings         - List all borrowings
```

**Key SQL Examples:**
```sql
-- POST /api/borrowings (Borrow a book)
-- 1. Check if book is available
SELECT available_copies FROM books WHERE id = $1;

-- 2. Insert borrowing record
INSERT INTO borrowings (member_id, book_id, due_date) 
VALUES ($1, $2, $3) RETURNING *;

-- 3. Update book availability
UPDATE books SET available_copies = available_copies - 1 WHERE id = $2;

-- PUT /api/borrowings/:id/return (Return a book)  
-- 1. Update borrowing record
UPDATE borrowings SET return_date = CURRENT_DATE, status = 'returned' 
WHERE id = $1 RETURNING book_id;

-- 2. Update book availability
UPDATE books SET available_copies = available_copies + 1 WHERE id = $2;
```

### 4. Member's Books
```
✅ GET /api/members/:id/books     - Member's current books (JOIN!)
```

**SQL with JOIN:**
```sql
-- GET /api/members/:id/books
SELECT b.id, b.title, b.author_name, br.borrow_date, br.due_date
FROM borrowings br
JOIN books b ON br.book_id = b.id  
WHERE br.member_id = $1 AND br.status = 'borrowed';
```

---

## 🎯 **Phase 3: Advanced Features (Advanced)**
Teaches complex queries and filtering:

### 5. Filtering & Search
```
✅ GET /api/books?available=true   - Available books only
✅ GET /api/books?author=tolkien   - Books by author
✅ GET /api/borrowings/overdue     - Overdue books
```

**Complex SQL Examples:**
```sql
-- GET /api/books?available=true
SELECT * FROM books WHERE available_copies > 0;

-- GET /api/borrowings/overdue (Complex JOIN)
SELECT m.first_name, m.last_name, m.email, b.title, br.due_date,
       CURRENT_DATE - br.due_date as days_overdue
FROM borrowings br
JOIN members m ON br.member_id = m.id
JOIN books b ON br.book_id = b.id  
WHERE br.status = 'borrowed' AND br.due_date < CURRENT_DATE;
```

### 6. Analytics
```
✅ GET /api/reports/popular-books  - Most borrowed books
✅ GET /api/reports/overdue-summary - Overdue statistics
```

---

## 🛠️ **Recommended Tech Stack**

### Backend Framework Options:
1. **Express.js** (Most popular, great for teaching)
2. **Fastify** (Modern, fast)
3. **Koa.js** (Minimal, clean)

### Database Connection:
1. **node-postgres (pg)** - Direct PostgreSQL driver
2. **Prisma** - Modern ORM (good for learning)  
3. **Knex.js** - Query builder

### Project Structure:
```
/src
  /controllers     - Route handlers
  /models         - Database queries  
  /routes         - Route definitions
  /middleware     - Authentication, validation
  /config         - Database config
  app.js          - Express setup
  server.js       - Start server
```

---

## 📚 **Learning Progression**

### Week 1: Basic CRUD
- Set up Express server
- Connect to PostgreSQL
- Implement books CRUD
- Learn HTTP methods & status codes

### Week 2: Relationships  
- Add members CRUD
- Implement borrowing system
- Learn JOIN operations
- Handle business logic errors

### Week 3: Advanced Features
- Add filtering & search
- Implement pagination
- Create analytics endpoints  
- Learn complex SQL queries

---

## 🧪 **Testing Examples**

```bash
# Test basic CRUD
curl -X GET http://localhost:3000/api/books
curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"New Book","author_name":"Test Author"}'

# Test borrowing
curl -X POST http://localhost:3000/api/borrowings -H "Content-Type: application/json" -d '{"member_id":1,"book_id":1}'

# Test member's books (JOIN operation)
curl -X GET http://localhost:3000/api/members/1/books
```

This progression teaches REST APIs and SQL concepts in a logical, building-block approach! 🚀
