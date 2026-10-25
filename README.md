# Piyush Chauhan - Portfolio Website

A modern, responsive portfolio website with contact form, PostgreSQL database, and admin dashboard.

## Features

- Responsive design with dark/light theme toggle
- Contact form with backend validation and PostgreSQL storage
- Admin dashboard for managing messages
- Protected admin routes with JWT authentication
- Rate limiting on contact form
- All profile links and project information as specified

## Tech Stack

**Frontend:**
- React.js
- Vite
- React Router DOM
- Lucide React icons
- CSS3

**Backend:**
- Node.js
- Express.js
- PostgreSQL
- JWT for authentication
- bcryptjs for password hashing

## Prerequisites

- Node.js (v18+)
- PostgreSQL (v12+)
- npm

## Local Setup

### 1. Install Dependencies

```bash
# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 2. Configure PostgreSQL Database

1. Install and start PostgreSQL locally
2. Create a database:
```sql
CREATE DATABASE portfolio_db;
```

### 3. Configure Environment Variables

**Server (.env):**
```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your PostgreSQL credentials and admin details:
```env
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=portfolio_db
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

# JWT Secrets
JWT_SECRET=your_super_secure_jwt_secret_key_here
SESSION_SECRET=your_super_secure_session_secret_key_here

# Admin Account
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_admin_password
ADMIN_EMAIL=admin@portfolio.local
```

**Client (.env):**
```bash
cd client
cp .env.example .env
```

The default `VITE_API_BASE_URL=http://localhost:5000` should work for local development.

### 4. Initialize Database

```bash
cd server
node db/init.js
```

This will create the required tables and create the admin user based on your `.env` configuration.

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
Backend runs on: http://localhost:5000  
Health check: http://localhost:5000/health

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
Frontend runs on: http://localhost:5173

## Admin Dashboard

1. Go to http://localhost:5173/admin
2. Login with credentials from your `server/.env` (ADMIN_USERNAME and ADMIN_PASSWORD)
3. View, read/unread, and delete messages from visitors

## Features Details

### Contact Form
- Validates all fields on both frontend and backend
- Saves messages to PostgreSQL with timestamp
- Rate limited to 5 submissions per 15 minutes per IP
- Prevents duplicate submissions while processing
- Uses parameterized queries for security

### Security
- Passwords hashed with bcryptjs
- JWT-based authentication for admin
- Protected API routes
- Input validation and sanitization
- Rate limiting
- CORS configured for local development
- Sensitive files excluded via .gitignore

## Project Structure

```
portfolio/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/    # Admin pages
│   │   ├── sections/
│   │   └── utils/    # API utilities
│   └── public/
├── server/          # Express backend
│   ├── db/          # Database schema and init
│   ├── middleware/  # Auth middleware
│   ├── routes/      # API routes
│   └── server.js
└── README.md
```

## Notes

- This project runs locally only. No deployment configuration included.
- Database must be set up locally with PostgreSQL.
- Admin credentials must be configured in environment variables.
- All profile links and personal information are preserved as specified.
- Original photo is preserved in `client/public/images/profile.jpeg`.
