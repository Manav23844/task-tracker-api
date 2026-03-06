## Task Tracker API

User Management & Task Tracker API built with **Node.js**, **Express**, **Prisma (SQLite)**, **JWT**, **bcrypt**, **Jest**, and **Supertest**.

### Project setup

- **Clone repo**: `git clone <your-repo-url> task-tracker-api`
- **Install dependencies**:

```bash
npm install
```

- **Environment variables**: copy `.env.example` to `.env` and update values as needed:

```bash
cp .env.example .env
```

Required variables:

- `PORT` – server port (default `5000`)
- `JWT_SECRET` – secret key for JWT signing
- `DATABASE_URL` – Prisma SQLite connection string (e.g. `file:./dev.db`)

- **Prisma setup** (generate client and create database):

```bash
npx prisma generate
npx prisma db push
```

### Run server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Server will start on `http://localhost:5000` by default.

### Run tests

```bash
npm test
```

Tests include:

- **Auth API tests** (`auth.test.js`)
- **Task API tests** (`task.test.js`)
- **Unit tests** for utilities and middleware (`unit.test.js`)

### API endpoints

Base URL: `http://localhost:5000`

#### Auth

- **POST** `/auth/register` – register new user
- **POST** `/auth/login` – login and obtain JWT

Request body (register):

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "admin" 
}
```

Request body (login):

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Successful responses include the user (without password) and a `token` field.

#### Users

All user routes require a valid JWT in the `Authorization` header:

`Authorization: Bearer <token>`

- **GET** `/users` – list all users (**admin only**)
- **DELETE** `/users/:id` – delete a user (**admin only**)
- **GET** `/users/me` – get current authenticated user profile

#### Tasks

All task routes require authentication:

`Authorization: Bearer <token>`

- **POST** `/tasks` – create a new task
- **GET** `/tasks` – get tasks
  - **Admin**: returns all tasks
  - **User**: returns only their own tasks
- **PUT** `/tasks/:id` – update a task
- **DELETE** `/tasks/:id` – delete a task

Task payload:

```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "status": "pending" 
}
```

### Validation & error handling

- **Auth**:
  - Registration requires `name`, `email`, `password`
  - Login requires `email`, `password`
  - Passwords are hashed using **bcrypt**
  - JWT tokens are signed with `JWT_SECRET` and expire in 1 hour
- **Tasks**:
  - `title` is required
  - `status` must be `pending` or `completed` if provided
  - Users can only access their own tasks; admins can access all tasks
- Standard HTTP status codes are used (400 for validation errors, 401/403 for auth/authorization, 404 for not found, 500 for server errors).

### Security

- Passwords never stored in plain text (bcrypt hashing)
- JWT-based authentication with `Authorization: Bearer <token>`
- Role-based access control:
  - **admin**: manage users, see all tasks
  - **user**: manage only own profile and tasks
- Sensitive values are loaded from environment variables (no hardcoded secrets).

