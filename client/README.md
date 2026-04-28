🚀 TaskFlow – Project Management Dashboard
📌 Overview

TaskFlow is a full-stack web application designed to manage projects and tasks in an enterprise-style environment. It allows users to create, update, and track work while providing role-based access and a clean, modern UI.

This application demonstrates a complete system including authentication, RESTful APIs, database relationships, and a responsive frontend.

👥 Target Users
Teams managing projects and tasks
Developers tracking work items
Managers overseeing progress
🔐 User Roles
Admin
Full access to projects and tasks
Can create, update, and delete all data
Standard User / Manager
Can view and manage assigned tasks
Limited permissions based on role
🛠️ Tech Stack
Frontend
React (Vite)
React Router
CSS (custom styling)
Backend
Node.js
Express.js
Database
SQLite (or your DB — change if needed)
Other
JWT Authentication
RESTful API design
✨ Features
🔑 Authentication
User registration
Login / Logout
Password hashing
Token-based authentication (JWT)
📁 Projects
Create projects
View all projects
Delete projects
✅ Tasks
Create tasks linked to projects
Update task status (active, completed, on hold)
Delete tasks
Assign priority and due dates
📊 Dashboard
Total projects
Total tasks
Completed tasks
Active tasks
High priority tasks
🔒 Security
Protected routes
Role-based UI behavior
🧱 Data Model

Entities:

Users
Projects
Tasks

Relationships:

One Project → Many Tasks
One User → Many Projects/Tasks
📡 API Overview
Auth
POST /api/auth/register
POST /api/auth/login
Projects
GET /api/projects
POST /api/projects
DELETE /api/projects/:id
Tasks
GET /api/tasks
POST /api/tasks
PUT /api/tasks/:id
DELETE /api/tasks/:id
⚙️ Setup Instructions
1. Clone Repo
git clone https://github.com/ECU-Web-Development/group-project-group5.git
cd group-project-group5
2. Backend Setup
cd server
npm install
npm run dev
3. Frontend Setup
cd client
npm install
npm run dev
4. Environment Variables

Create a .env file in /server:

JWT_SECRET=your_secret_key
PORT=3001

## Screenshots

### 🔐 Login Page
![Login](../screenshots/login.png)

### 📊 Dashboard
![Dashboard](../screenshots/dashboard.png)

### 📁 Projects Page
![Projects](../screenshots/projects.png)

### ✅ Tasks Page
![Tasks](../screenshots/tasks.png)

### 📋 More Tasks View
![More Tasks](../screenshots/moretasks.png)

### 👤 Profile Page
![Profile](../screenshots/profile.png)

🎥 Demo Video

(Add your video link here)

📄 API Documentation

Detailed API documentation can be found in:

/docs/API.md

(or replace with your actual file)

🧪 Testing
All endpoints tested via frontend UI
CRUD operations verified
Authentication validated with protected routes
📁 Project Structure
client/
  src/
    Pages/
    Components/

server/
  routes/
  middleware/
  database/
👨‍💻 Team Contributions
Joshua Escalona – Full-stack development, UI design, API implementation
✅ Status

✔️ Complete
✔️ Fully functional
✔️ Ready for demo

💡 Future Improvements
Task assignment to users
Filtering & search
Drag-and-drop task management
Notifications system
📜 License

This project is for educational purposes.