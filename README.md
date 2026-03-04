# TaskFlow — Enterprise Task Management System

A full-stack enterprise task management application built with **Spring Boot** (backend) and **React + Vite** (frontend).

---

## Tech Stack

| Layer    | Technology                                         |
| -------- | -------------------------------------------------- |
| Backend  | Spring Boot 3, Spring Security, JWT, JPA/Hibernate |
| Database | PostgreSQL                                         |
| Frontend | React 18, Vite, React Router, Axios                |
| Auth     | JWT (JSON Web Tokens) with role-based access       |

---

## Project Structure

```
TaskFlow/
├── backend/                          # Spring Boot project
│   └── src/main/java/com/bhairav/SecureTaskManagementAPI/
│       ├── controller/
│       │   ├── AuthController.java       # Register, Login
│       │   ├── TaskController.java       # Task CRUD + history + dashboard
│       │   └── UserController.java       # User management
│       ├── service/
│       │   ├── AuthService.java          # Register/Login logic
│       │   ├── TaskService.java          # Task business logic
│       │   ├── UserService.java          # User business logic
│       │   └── CustomUserDetailsService.java  # Spring Security user loader
│       ├── entity/
│       │   ├── User.java                 # User entity with Role enum
│       │   ├── Task.java                 # Task entity with status enums
│       │   ├── CompletedTask.java        # Archived completed tasks
│       │   └── TaskHistory.java          # Audit log for task changes
│       ├── dto/
│       │   ├── RegisterRequest.java
│       │   ├── LoginRequest.java
│       │   ├── TaskRequest.java
│       │   ├── TaskResponse.java
│       │   ├── UserRequest.java
│       │   └── DashboardResponse.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   ├── TaskRepository.java
│       │   ├── CompletedTaskRepository.java
│       │   └── TaskHistoryRepository.java
│       ├── exception/
│       │   ├── GlobalExceptionHandler.java
│       │   └── CustomException.java
│       └── util/
│           ├── JwtUtil.java
│           ├── JwtAuthenticationFilter.java
│           └── SecurityConfig.java
│
└── frontend/                         # React + Vite project
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── Tasks.jsx
        │   ├── Completed.jsx
        │   └── Users.jsx
        ├── components/
        │   ├── Layout.jsx            # Sidebar navigation
        │   └── UI.jsx                # Reusable components
        ├── context/
        │   └── AuthContext.jsx       # JWT + user state
        └── services/
            └── api.js                # All API calls
```

## API Endpoints

### Auth — Public

| Method | Endpoint                   | Description                              |
| ------ | -------------------------- | ---------------------------------------- |
| POST   | `/api/auth/register`       | Register as a regular user               |
| POST   | `/api/auth/register/admin` | Register as admin (requires admin token) |
| POST   | `/api/auth/login`          | Login and receive JWT token              |

### Tasks — Protected (Bearer token required)

| Method | Endpoint                  | Access                 | Description                             |
| ------ | ------------------------- | ---------------------- | --------------------------------------- |
| POST   | `/api/tasks/create`       | All                    | Create task (admin can assign to user)  |
| GET    | `/api/tasks/get`          | All                    | Get tasks (admin: all, user: own)       |
| GET    | `/api/tasks/get/{id}`     | All                    | Get task by ID                          |
| PUT    | `/api/tasks/{id}`         | All                    | Update task (only manager can set DONE) |
| DELETE | `/api/tasks/{id}`         | Assigning manager only | Delete task                             |
| GET    | `/api/tasks/{id}/history` | All                    | Audit log for a task                    |
| GET    | `/api/tasks/completed`    | All                    | Archived completed tasks                |
| GET    | `/api/tasks/dashboard`    | All                    | Stats summary                           |

### Users — Protected (Bearer token required)

| Method | Endpoint                     | Access | Description         |
| ------ | ---------------------------- | ------ | ------------------- |
| GET    | `/api/users/get`             | All    | Get all users       |
| GET    | `/api/users/get/{id}`        | All    | Get user by ID      |
| PUT    | `/api/users/{id}`            | All    | Update user profile |
| PUT    | `/api/users/{id}/deactivate` | Admin  | Deactivate user     |
| PUT    | `/api/users/{id}/activate`   | Admin  | Reactivate user     |

---

## Roles & Permissions

| Feature               | ROLE_USER | ROLE_ADMIN                    |
| --------------------- | --------- | ----------------------------- |
| Create task for self  | ✅        | ✅                            |
| Assign task to others | ❌        | ✅                            |
| View own tasks        | ✅        | ✅                            |
| View all tasks        | ❌        | ✅                            |
| Update own tasks      | ✅        | ✅                            |
| Mark task as DONE     | ❌        | ✅                            |
| Delete task           | ❌        | ✅ (only if assigned by them) |
| View task history     | ✅        | ✅                            |
| View completed tasks  | Own only  | All                           |
| Manage users          | ❌        | ✅                            |
| Deactivate users      | ❌        | ✅                            |
| Create admin accounts | ❌        | ✅                            |

---

## Key Features

- **JWT Authentication** — stateless auth with token-based access control
- **Role-based access** — Admin and User roles with different permissions
- **Task ownership** — tasks tracked by who assigned them and who they're assigned to
- **Manager approval** — only the assigning manager can mark a task as DONE
- **Task archiving** — completed tasks moved to a separate `completed_tasks` table
- **Audit log** — every status change recorded in `task_history` with timestamp and user
- **Due dates & overdue detection** — tasks past due date automatically flagged as overdue
- **Dashboard stats** — total, todo, in-progress, overdue, completed counts
- **User deactivation** — soft delete instead of hard delete to preserve data integrity
- **Validation** — request body validation with proper error messages

---

## Data Models

### Task Status Flow

```
TODO → IN_PROGRESS → DONE (admin only)
         ↓
       OVERDUE (auto, when past due date)
```

### Task Response Fields

```json
{
  "id": 1,
  "title": "Fix login bug",
  "description": "...",
  "taskStatus": "IN_PROGRESS",
  "priorityStatus": "HIGH",
  "dueDate": "2026-03-10T18:00:00",
  "overdue": false,
  "createdAt": "2026-03-03T12:00:00",
  "updatedAt": "2026-03-03T14:00:00",
  "assignedToUserId": 2,
  "assignedToUserName": "Bhairav",
  "assignedByUserId": 1,
  "assignedByUserName": "Admin",
  "selfAssigned": false
}
```

---

## Frontend Pages

| Page      | Route        | Access     |
| --------- | ------------ | ---------- |
| Login     | `/login`     | Public     |
| Register  | `/register`  | Public     |
| Dashboard | `/dashboard` | All users  |
| Tasks     | `/tasks`     | All users  |
| Completed | `/completed` | All users  |
| Users     | `/users`     | Admin only |

---

## Notes

- Passwords are encrypted using **BCrypt** before storing
- Passwords are never returned in API responses (`@JsonIgnore`)
- Deleting a user is not allowed — use deactivate/activate instead
- The first admin must be created by temporarily making `/api/auth/register/admin` public in `SecurityConfig`, then lock it back down to `hasAuthority("ROLE_ADMIN")`
