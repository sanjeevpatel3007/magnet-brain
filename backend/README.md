# Simple Task Management System Backend

## Project Overview
This is a comprehensive backend for a Task Management System. It features role-based authentication (Admin/User), task creation, assignment, and status tracking.

## Tech Stack
- **Node.js** & **Express.js**: Backend framework
- **MongoDB** & **Mongoose**: Database and ODM
- **JWT** (`jsonwebtoken`): Secure authentication
- **bcryptjs**: Password hashing

## Environment Variables (.env)
Make sure your `.env` file contains:
```env
PORT=5000
MONGO_URI=mongodb+srv://magnet-brain:magnet-brain@cluster0.qfcfrtp.mongodb.net/?appName=Cluster0
JWT_SECRET=simple_task_manager_secret
```

## How to Run
1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Start Server:**
   ```bash
   npm run dev
   ```

## Postman Testing Guide

### 1. Authentication (Public)

#### **Register Admin User**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/register`
- **Body (JSON):**
  ```json
  {
    "username": "AdminUser",
    "email": "admin@example.com",
    "password": "password123",
    "role": "admin"
  }
  ```
- **Response:** You will receive a `token`. **Copy this token** (Admin Token).

#### **Register Regular User**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/register`
- **Body (JSON):**
  ```json
  {
    "username": "JohnDoe",
    "email": "john@example.com",
    "password": "password123",
    "role": "user"
  }
  ```
- **Response:** You will receive a `token`, `_id`, etc. **Copy the `_id`** (User ID) for task assignment.

#### **Login**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/login`
- **Body (JSON):**
  ```json
  {
    "email": "admin@example.com",
    "password": "password123"
  }
  ```

---

### 2. User Management (Admin Only)

**Auth Required:** Bearer Token (Admin Token)

#### **Get All Users**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/users`
- **Headers:** `Authorization: Bearer <Admin_Token>`

#### **Delete User**
- **Method:** `DELETE`
- **URL:** `http://localhost:5000/api/users/<USER_ID>`
- **Headers:** `Authorization: Bearer <Admin_Token>`

---

### 3. Task Management

**Auth Required:** Bearer Token

#### **Create Task (Admin Only)**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/tasks`
- **Headers:** `Authorization: Bearer <Admin_Token>`
- **Body (JSON):**
  ```json
  {
    "title": "Fix Login Bug",
    "description": "Login page is crashing on mobile.",
    "priority": "high",
    "assignedTo": "<USER_ID_FROM_REGISTER_STEP>"
  }
  ```

#### **Get All Tasks (Pagination)**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/tasks?page=1&limit=5`
- **Headers:** `Authorization: Bearer <Admin_Token>` (to see all) OR `Bearer <User_Token>` (to see only assigned)

#### **Get Task Details**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** `Authorization: Bearer <Token>`

#### **Update Task Details (Admin Only)**
- **Method:** `PUT`
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** `Authorization: Bearer <Admin_Token>`
- **Body (JSON):**
  ```json
  {
    "title": "Fix Login Bug (Updated)",
    "description": "Updated description..."
  }
  ```

#### **Update Task Status (User or Admin)**
- **Method:** `PATCH`
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>/status`
- **Headers:** `Authorization: Bearer <User_Token>`
- **Body (JSON):**
  ```json
  {
    "status": "in_progress"
  }
  ```
  *options: `pending`, `in_progress`, `completed`*

#### **Update Task Priority (Admin Only)**
- **Method:** `PATCH`
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>/priority`
- **Headers:** `Authorization: Bearer <Admin_Token>`
- **Body (JSON):**
  ```json
  {
    "priority": "low"
  }
  ```
  *options: `low`, `medium`, `high`*

#### **Delete Task (Admin Only)**
- **Method:** `DELETE`
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** `Authorization: Bearer <Admin_Token>`
