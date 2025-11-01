# SkillClock Backend API

A complete Express.js TypeScript backend for the SkillClock application - a skill tracking and time management system.

## Features

- **Authentication**: JWT-based auth with bcrypt password hashing
- **Skills Management**: CRUD operations for user skills with priorities
- **Time Tracking**: Manual entries and timer-based sessions
- **Goals**: Set and track learning goals with progress monitoring
- **Daily Tasks**: Task management with completion tracking
- **Analytics**: Comprehensive analytics and reporting
- **Security**: Rate limiting, CORS, helmet, input validation
- **Database**: PostgreSQL with connection pooling

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /me` - Get current user profile
- `PUT /profile` - Update user profile

### Skills (`/api/skills`)
- `GET /` - Get user's skills (paginated)
- `POST /` - Create new skill
- `PUT /:id` - Update skill
- `DELETE /:id` - Delete skill (cascades to entries/sessions/goals)

### Entries (`/api/entries`)
- `GET /` - Get entries with filters (date range, skill, pagination)
- `POST /` - Create manual time entry
- `DELETE /:id` - Delete entry

### Sessions (`/api/sessions`)
- `GET /` - Get timer sessions with filters
- `POST /` - Create session from timer data
- `PUT /:id/notes` - Update session notes

### Goals (`/api/goals`)
- `GET /` - Get user's goals
- `POST /` - Create new goal
- `PUT /:id` - Update goal (including completion)
- `DELETE /:id` - Delete goal

### Tasks (`/api/tasks`)
- `GET /` - Get tasks by date (default: today)
- `POST /` - Create new task
- `PUT /:id` - Update task (toggle completion, edit details)
- `DELETE /:id` - Delete task

### Analytics (`/api/analytics`)
- `GET /summary` - Overall statistics
- `GET /skills-hours` - Hours by skill with date filters
- `GET /daily-hours` - Daily hours trend (last 30 days or custom)
- `GET /goals-progress` - Goals completion and progress

### Health Check
- `GET /api/health` - Server and database status

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and JWT secret
   ```

3. **Database setup:**
   - Create PostgreSQL database
   - Run the provided SQL schema to create tables
   - Update .env with database connection details

4. **Development:**
   ```bash
   npm run dev
   ```

5. **Production:**
   ```bash
   npm run build
   npm start
   ```

## Environment Variables

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=skillclock_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_change_this_in_production
JWT_EXPIRES_IN=7d
```

## Database Schema

The application uses PostgreSQL with the following tables:
- `users` - User accounts and profiles
- `skills` - User-defined skills/categories
- `entries` - Manual time log entries
- `sessions` - Timer session data with intervals
- `goals` - Learning goals with targets and deadlines
- `daily_tasks` - Daily task lists
- `audit_logs` - Change tracking for security

## Security Features

- **JWT Authentication** with secure token generation
- **Password Hashing** using bcrypt (12 salt rounds)
- **Rate Limiting** (5 req/min for auth, 100 req/min for others)
- **Input Validation** using Joi schemas
- **SQL Injection Prevention** with parameterized queries
- **CORS Configuration** for frontend integration
- **Security Headers** via Helmet

## API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## Example Requests

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123",
    "name": "John Doe"
  }'
```

### Create Skill
```bash
curl -X POST http://localhost:5000/api/skills \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "JavaScript",
    "priority": "high"
  }'
```

### Log Time Entry
```bash
curl -X POST http://localhost:5000/api/entries \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "skill_id": "skill-uuid-here",
    "date": "2024-01-15",
    "hours": 2.5,
    "notes": "Worked on React components"
  }'
```

## Development

The project follows a clean architecture with:
- **Controllers** - Handle HTTP requests/responses
- **Models** - Database operations and business logic
- **Middleware** - Authentication, validation, error handling
- **Routes** - API endpoint definitions
- **Types** - TypeScript interfaces and types
- **Utils** - Helper functions and validation schemas

## License

MIT License