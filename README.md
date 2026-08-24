# Employee Leave Management System
**ITUE301: Advanced Web Development Frameworks**  
Open-Book Practical Examination - Set C | CSPIT, CHARUSAT

---

## 📌 Submission Details
- **Student Name**: `Krish Patel`
- **Student ID / Roll No**: `d25ce166`
- **Batch**: `D2`
- **Repository Name**: `itue301-exam-d25ce166-d2`
- **GitHub URL**: `https://github.com/krish22patel/itue301-exam-d25ce166-d2`

---

## 📌 Project Overview
TechSolutions Pvt Ltd Employee Leave Management System is a full-stack web application built to streamline leave applications, manager/HR approvals, and balance tracking.

### Tech Stack
- **Frontend**: React.js (Vite), React Router v6, Context API, Lucide Icons, Vanilla CSS (Dark & Light Mode)
- **Backend**: Express.js, Node.js, Mongoose, JWT Authentication, CORS
- **Database**: MongoDB with Mongoose Schemas & Schema-level Validation

---

## 🚀 Folder Structure
```
itue301-exam-d25ce166-d2/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── leaveController.js
│   │   └── leaveTypeController.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   ├── models/
│   │   ├── Employee.js
│   │   ├── LeaveRequest.js
│   │   └── LeaveType.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── leaveRoutes.js
│   │   └── leaveTypeRoutes.js
│   ├── utils/
│   │   └── seedData.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LeaveRequestCard.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/
│   │   │   ├── ApplyLeavePage.jsx
│   │   │   ├── HRPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyLeavesPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── README.md
└── SetC_Report.md
```

---

## ⚙️ Prerequisites & Setup

### 1. MongoDB Setup
Ensure MongoDB is running locally on port `27017` or update `MONGO_URI` in `.env`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/leave_management_db
PORT=5000
JWT_SECRET=super_secret_jwt_key_itue301_2026
```

---

## 🏃 Run Instructions

### 1. Backend Server Setup
```bash
cd backend
npm install
npm start
```
> The backend server connects to MongoDB, seeds default LeaveTypes (`Casual`, `Sick`, `Earned`, `CompOff`) and test user accounts, running on **http://localhost:5000**.

### 2. Frontend Application Setup
```bash
cd frontend
npm install
npm run dev
```
> The frontend application starts on **http://localhost:3000** with proxy configured to `http://localhost:5000`.

---

## 🔑 Demo Login Accounts

| Role | Name | Email | Password | Features |
| :--- | :--- | :--- | :--- | :--- |
| **Employee** | `Alok` | `alok@techsolutions.com` | `password123` | Apply Leave, View My Leaves, Status Filter |
| **HR Lead** | `Krish Patel` | `krish@techsolutions.com` | `password123` | Access HR Panel (Lazy Loaded), Approve/Reject Requests |

---

## 📡 REST API Endpoints

| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticate employee & issue JWT token | Public |
| `GET` | `/api/v1/leave-types` | Return all leave categories | Public |
| `POST` | `/api/v1/leaves` | Apply for leave (validates `days <= leaveBalance`) | Protected (`authGuard`) |
| `GET` | `/api/v1/leaves/my` | Return employee's leave requests (`.populate`) | Protected (`authGuard`) |
| `PATCH` | `/api/v1/leaves/:id/status` | Approve or reject leave request | Protected (`authGuard`) |
| `GET` | `/api/v1/leaves/all` | Return all leave requests | Protected (`authGuard` + HR) |
