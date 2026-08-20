# Task Tracker — Backend

REST API for the Task Tracker application, built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**.

The backend provides authentication, refresh-token rotation, task management, task filtering/searching, pagination, and task analytics.

## Tech Stack

- Node.js
- Express
- MongoDB
- Mongoose
- JWT (`jsonwebtoken`)
- bcrypt
- Zod
- Axios-compatible REST API
- Morgan
- Cookie Parser
- Scalar
- OpenAPI

## Prerequisites

Make sure you have the following installed:

- Node.js 18+
- npm 9+
- MongoDB
- Git
- Task Tracker frontend running locally

# Getting Started

- Clone the Repository
  ```
  git clone https://github.com/kunaalkt/task-tracker
  cd task-tracker/backend
  ```
- Install Dependencies
  ```
  npm install
  ```
- Environment Variables
  - Create a new file `.env` in backend root folder and add
    - `SERVER_PORT=3000`
    - `MONGO_URI=<local mongodb uri>`
    - `ACCESS_TOKEN_SECRET=<jwt secret token>`
    - `REFRESH_TOKEN_SECRET=<jwt secret token>`

    - `TASK_PAGE_SIZE=20`
    - `CORS_ORIGINS=`

- Start the Development Server
  ```
  npm run dev
  ```
