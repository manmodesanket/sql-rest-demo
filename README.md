# Library Management System API 📚

A production-ready REST API for library management built with Express.js and Supabase (PostgreSQL).

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com)

## 🚀 Live Demo

**API Base URL**: `https://your-app.onrender.com`

**Health Check**: `https://your-app.onrender.com/health`

## ✨ Features

- **Complete REST API** for books, members, and borrowings
- **PostgreSQL Database** via Supabase
- **Input Validation** with comprehensive error handling
- **Production Security** with helmet and CORS
- **Health Monitoring** with `/health` endpoint
- **Request Logging** for debugging and monitoring

## 📋 API Endpoints

### Books Management
```
GET    /api/books              - List all books
GET    /api/books/available    - Get available books
GET    /api/books/:id          - Get specific book
POST   /api/books              - Add new book
PUT    /api/books/:id          - Update book
DELETE /api/books/:id          - Delete book
```

### Members Management
```
GET    /api/members            - List all members
GET    /api/members/active     - Get active members
GET    /api/members/:id        - Get member details
POST   /api/members            - Register new member
GET    /api/members/:id/books  - Member's borrowed books
```

### Borrowing System
```
GET    /api/borrowings         - List all borrowings
GET    /api/borrowings/active  - Current borrowings
GET    /api/borrowings/overdue - Overdue books
POST   /api/borrowings         - Borrow a book
PUT    /api/borrowings/:id/return - Return a book
```

## 🛠️ Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/library-management-api.git
cd library-management-api
```

### 2. Install Dependencies
```bash
nvm use 22
npm install
```

### 3. Environment Setup
```bash
cp env.template .env
# Edit .env with your Supabase credentials
```

### 4. Start Development Server
```bash
npm run dev
```

Server runs at `http://localhost:3000`

## 🚀 Production Deployment

### Deploy to Render.com (Recommended)

1. **Push to GitHub**
2. **Connect to Render.com**
3. **Set Environment Variables**:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `NODE_ENV=production`

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SUPABASE_URL` | Your Supabase project URL | ✅ |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `PORT` | Server port (default: 3000) | ❌ |
| `NODE_ENV` | Environment (development/production) | ❌ |

## 📊 Database Schema

The system uses 3 main tables:
- **books**: Library inventory
- **members**: Library members
- **borrowings**: Loan transactions

See [schema.sql](./schema.sql) for complete database structure.

## 🧪 API Testing

```bash
# Health check
curl https://your-app.onrender.com/health

# List books
curl https://your-app.onrender.com/api/books

# Borrow a book
curl -X POST https://your-app.onrender.com/api/borrowings \
  -H "Content-Type: application/json" \
  -d '{"member_id": 1, "book_id": 1}'
```

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin protection  
- **Input Validation**: Joi schema validation
- **Error Handling**: Safe error responses
- **Environment Variables**: Secure credential management

## 📈 Production Features

- ✅ Health check monitoring
- ✅ Request logging
- ✅ Graceful shutdown
- ✅ Environment validation
- ✅ Database connection testing
- ✅ Comprehensive error handling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎓 Educational Purpose

Perfect for learning:
- REST API design principles
- Database relationships and JOINs
- Input validation and error handling
- Production deployment practices
- Modern Node.js development

---

**Built with ❤️ for learning REST APIs and SQL**