# Task Tracker ([Live Link](https://task-trackerweb.netlify.app))

A full-stack task management application built with React and Node.js.

The application allows users to create, organize, track, and manage their tasks while providing a simple analytics overview of their progress.

---

## Features

### Authentication

- User registration
- User login
- JWT-based authentication
- Short-lived access tokens
- Refresh-token rotation
- Refresh-token revocation
- Secure HttpOnly refresh-token cookies
- Logout

### Task Management

- Create tasks
- Edit tasks
- Delete tasks
- Mark tasks as completed
- Task status
- Task priority
- Task descriptions
- Task due dates
- User-specific tasks

### Task Discovery

- Search tasks by title
- Filter by status
- Filter by priority
- Sort by creation date
- Sort by due date
- Semantic priority sorting
- Pagination

### Analytics

The application provides a simple overview containing:

- Total tasks
- Completed tasks
- Pending tasks
- Completion percentage

### API

The backend includes:

- Request validation
- Global error handling
- MongoDB indexing
- OpenAPI documentation
- Scalar API documentation

### UI

The frontend provides:

- Responsive design
- Dark mode
- Loading states
- Error states
- Reusable task modal
- Task cards
- Filters
- Pagination
- Analytics cards

---

# Architecture

The project is split into two applications:

```text
                  Task Tracker
                       │
          ┌────────────┴────────────┐
          │                         │
          ▼                         ▼
      Frontend                   Backend
   React + Vite              Node + Express
          │                         │
          │ HTTP/JSON              │
          └──────────┬──────────────┘
                     │
                     ▼
                  MongoDB
```

# Requirements and Setup

- Requirements, setting up and configuration for both frontend and backend in available in their respective folders.
- Frontend will be available at `http://localhost:5173`
- Backend will be available at `http://localhost:<SERVER_PORT>`
- API Documentation will be available at `http://localhost:<SERVER_PORT>/docs`
