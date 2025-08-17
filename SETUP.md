# Library Management System API - Setup Guide

## Prerequisites

- Node.js v22+ (using nvm)
- Supabase account and project
- PostgreSQL (handled by Supabase)

## Quick Setup

### 1. Node.js Setup
```bash
# Use Node.js version 22
nvm use 22

# Verify Node version
node --version  # Should show v22.x.x
```

### 2. Install Dependencies
```bash
# Install all npm packages
npm install
```

### 3. Supabase Configuration

#### Create Supabase Project:
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Get your project URL and anon key

#### Set up Database:
1. In Supabase dashboard, go to SQL Editor
2. Copy and paste the contents of `schema.sql`
3. Execute to create tables
4. Copy and paste the contents of `sample_data.sql`
5. Execute to insert sample data

### 4. Environment Configuration
```bash
# Copy the environment template
cp env.template .env

# Edit .env file with your Supabase credentials
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_ANON_KEY=your_anon_key_here
```

### 5. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

Once running, visit `http://localhost:3000` for the API documentation.

### Core Endpoints:
- `GET /api/books` - List all books
- `GET /api/members` - List all members
- `GET /api/borrowings` - List all borrowings
- `POST /api/borrowings` - Borrow a book
- `PUT /api/borrowings/:id/return` - Return a book

### Health Check:
- `GET /health` - Server status

## Testing Examples

```bash
# List all books
curl http://localhost:3000/api/books

# Get available books only
curl http://localhost:3000/api/books/available

# Get all members
curl http://localhost:3000/api/members

# Borrow a book
curl -X POST http://localhost:3000/api/borrowings \
  -H "Content-Type: application/json" \
  -d '{"member_id": 1, "book_id": 1}'

# Return a book
curl -X PUT http://localhost:3000/api/borrowings/1/return
```

## Troubleshooting

### Database Connection Issues:
1. Verify Supabase URL and key in `.env`
2. Check if tables exist in Supabase dashboard
3. Ensure Row Level Security (RLS) is disabled for development

### Common Errors:
- `PGRST116`: Record not found (404 error)
- `23505`: Unique constraint violation (409 error)
- Missing environment variables: Check `.env` file

## Development Tips

1. **Use Node.js v22**: Always run `nvm use 22` before starting
2. **Check logs**: Server logs show detailed error information
3. **Test endpoints**: Use the provided curl examples
4. **Database changes**: Re-run schema.sql if you modify tables

Perfect for learning REST APIs and SQL! 🚀
