# Library Management System - REST API Design

## Core REST API Endpoints

### 📚 **Books Management**

#### Basic CRUD Operations
```
GET    /api/books              - List all books
GET    /api/books/:id          - Get specific book details
POST   /api/books              - Add new book to library
PUT    /api/books/:id          - Update book information
DELETE /api/books/:id          - Remove book from library
```

#### Query Parameters & Filtering
```
GET /api/books?author=George+Orwell     - Find books by author
GET /api/books?available=true           - Get only available books
GET /api/books?year=1984               - Find books by publication year
GET /api/books?search=gatsby           - Search books by title
GET /api/books?limit=5&page=2          - Pagination
```

#### Business Logic Endpoints
```
GET /api/books/available        - Get all available books
GET /api/books/popular          - Most borrowed books
GET /api/books/:id/borrowers    - Who has borrowed this book
```

---

### 👥 **Members Management**

#### Basic CRUD Operations
```
GET    /api/members            - List all library members
GET    /api/members/:id        - Get member profile
POST   /api/members            - Register new member
PUT    /api/members/:id        - Update member information
DELETE /api/members/:id        - Remove member (if no active loans)
```

#### Query Parameters & Filtering
```
GET /api/members?status=active          - Get active members only
GET /api/members?search=john            - Search members by name
GET /api/members?limit=10&page=1        - Pagination
```

#### Business Logic Endpoints
```
GET /api/members/active                 - Get all active members
GET /api/members/:id/books              - Member's currently borrowed books
GET /api/members/:id/history            - Member's complete borrowing history
GET /api/members/:id/overdue            - Member's overdue books
```

---

### 📋 **Borrowings Management**

#### Core Borrowing Operations
```
POST   /api/borrowings                  - Borrow a book
PUT    /api/borrowings/:id/return       - Return a book
GET    /api/borrowings                  - List all borrowings
GET    /api/borrowings/:id              - Get specific borrowing details
```

#### Business Logic Endpoints
```
GET /api/borrowings/active              - Currently borrowed books
GET /api/borrowings/overdue             - Overdue borrowings
GET /api/borrowings/history             - All returned books
```

#### Query Parameters
```
GET /api/borrowings?member_id=1         - Borrowings by specific member
GET /api/borrowings?book_id=5           - Borrowing history of specific book
GET /api/borrowings?status=borrowed     - Filter by status
GET /api/borrowings?from=2024-01-01     - Borrowings from specific date
```

---

## 📊 **Analytics & Reports**

```
GET /api/reports/books-summary          - Total books, available, borrowed
GET /api/reports/members-summary        - Total members, active, with overdue
GET /api/reports/popular-books          - Most borrowed books with counts
GET /api/reports/overdue-summary        - Overdue books count and details
```

---

## 🔍 **Search & Advanced Queries**

```
GET /api/search?q=tolkien&type=author   - Global search functionality
GET /api/search?q=lord&type=title       - Search books by title
GET /api/search?q=john&type=member      - Search members
```

---

## HTTP Status Codes to Implement

### Success Responses
- `200 OK` - Successful GET, PUT requests
- `201 Created` - Successful POST requests
- `204 No Content` - Successful DELETE requests

### Error Responses
- `400 Bad Request` - Invalid input data
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Business rule violation (e.g., book not available)
- `422 Unprocessable Entity` - Validation errors

---

## Example Request/Response Patterns

### POST /api/borrowings
**Request:**
```json
{
  "member_id": 1,
  "book_id": 3,
  "due_date": "2024-12-30"
}
```

**Success Response (201):**
```json
{
  "id": 13,
  "member_id": 1,
  "book_id": 3,
  "borrow_date": "2024-12-16",
  "due_date": "2024-12-30",
  "status": "borrowed",
  "member": {
    "id": 1,
    "name": "John Doe"
  },
  "book": {
    "id": 3,
    "title": "1984",
    "author": "George Orwell"
  }
}
```

**Error Response (409):**
```json
{
  "error": "Book not available",
  "message": "This book is currently borrowed by another member",
  "code": "BOOK_NOT_AVAILABLE"
}
```

---

## Teaching Benefits

This API design teaches:

1. **REST Principles**: Resource-based URLs, HTTP methods
2. **CRUD Operations**: Create, Read, Update, Delete
3. **Query Parameters**: Filtering, pagination, search
4. **HTTP Status Codes**: Proper response codes
5. **JSON Handling**: Request/response formats
6. **Business Logic**: Library-specific rules
7. **Database Relationships**: JOIN operations
8. **Error Handling**: Validation and business errors
9. **API Documentation**: Clear endpoint definitions
10. **Real-world Scenarios**: Practical library operations

Perfect for learning both REST API design and SQL database operations! 🚀
