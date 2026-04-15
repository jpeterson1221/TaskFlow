# TaskFlow API

Base URL for local development:

`http://localhost:3001/api`

## Authentication

Protected routes require:

`Authorization: Bearer <token>`

Roles:
- `admin`
- `manager`
- `member`

---

## Health

### GET /health
Checks whether the API is running.

Response:
```json
{
  "message": "API is running"
}
```

---

## Auth

### POST /auth/register
Create a new user.

Request body:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!",
  "role": "manager"
}
```

### POST /auth/login
Log in and receive a JWT.

Request body:
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```

Response:
```json
{
  "token": "JWT_HERE",
  "user": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "manager"
  }
}
```

### GET /auth/me
Return the currently authenticated user.

Auth required: Yes

---

## Projects

### GET /projects
Return all projects.

Auth required: Yes

### GET /projects/:id
Return one project by ID.

Auth required: Yes

### POST /projects
Create a new project.

Auth required: Yes  
Allowed roles: `admin`, `manager`

Request body:
```json
{
  "name": "Project Alpha",
  "description": "First test project",
  "due_date": "2026-05-01",
  "status": "active"
}
```

### PUT /projects/:id
Update a project.

Auth required: Yes  
Allowed roles: `admin`, `manager`

### DELETE /projects/:id
Delete a project.

Auth required: Yes  
Allowed roles: `admin`

---

## Tasks

### GET /tasks
Return all tasks.

Auth required: Yes

### GET /tasks/:id
Return one task by ID.

Auth required: Yes

### GET /tasks/project/:projectId
Return all tasks for a given project ID.

Auth required: Yes

### POST /tasks
Create a new task.

Auth required: Yes  
Allowed roles: `admin`, `manager`

Request body:
```json
{
  "name": "Build login page",
  "description": "Create frontend login form",
  "due_date": "2026-04-25",
  "status": "active",
  "priority": "high",
  "project_id": 1,
  "assigned_to": 2
}
```

### PUT /tasks/:id
Update a task.

Auth required: Yes  
Allowed roles: `admin`, `manager`

### DELETE /tasks/:id
Delete a task.

Auth required: Yes  
Allowed roles: `admin`

---

## Data Model

### Users
- `id`
- `name`
- `email`
- `password_hash`
- `role`
- `created_at`

### Projects
- `id`
- `name`
- `description`
- `due_date`
- `status`
- `created_by`
- `created_at`

### Tasks
- `id`
- `project_id`
- `name`
- `description`
- `due_date`
- `status`
- `priority`
- `created_by`
- `assigned_to`
- `created_at`

---

## Seed Accounts

Admin:
- `admin@test.com` / `Admin123!`

Manager:
- `manager@test.com` / `Manager123!`

Member:
- `member@test.com` / `Member123!`
