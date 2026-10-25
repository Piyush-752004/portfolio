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

- Node.js (v20+)
- PostgreSQL (v14+), such as a Neon database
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

Create a PostgreSQL database (for example, a Neon project) and copy its
connection string. Use the pooled connection string when connecting from a
hosted server.

### 3. Configure Environment Variables

**Server (.env):**
```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your PostgreSQL connection string and admin details.
Use unique, randomly generated values for the secrets:
```env
PORT=5000
NODE_ENV=development

# PostgreSQL connection string (required; there is no SQLite fallback)
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full

# Authentication secret (at least 32 random characters)
JWT_SECRET=replace_with_a_unique_random_secret

# Admin account. The password hash is synchronized on startup.
ADMIN_USERNAME=admin
ADMIN_PASSWORD=replace_with_a_strong_unique_password
ADMIN_EMAIL=admin@portfolio.local

# Exact frontend origin allowed by CORS
FRONTEND_URL=http://localhost:5173
```

Do not commit `.env` or paste real credentials into source files.

**Client (.env):**
```bash
cd client
cp .env.example .env
```

The default `VITE_API_BASE_URL=http://localhost:5000` should work for local development.

### 4. Initialize Database

Database migrations run automatically when the server starts. Applied
migrations are recorded in the `schema_migrations` table, so startup is
repeatable and does not drop or overwrite existing data.

The admin account is created if it does not exist. If `ADMIN_PASSWORD` changes,
the existing account's bcrypt hash is updated in place without deleting
messages.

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
2. Log in with the admin username and password configured in the server environment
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
- CORS restricted to the configured frontend origin
- Sensitive files, database files, and backups excluded via .gitignore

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

- The frontend is deployed on Vercel and the API on Render.
- Production uses a persistent PostgreSQL database; the API refuses to start
  without `DATABASE_URL`.
- Admin credentials and cryptographic secrets must be configured in the
  deployment environment, never in source control.
- All profile links and personal information are preserved as specified.
- Original photo is preserved in `client/public/images/profile.jpeg`.
