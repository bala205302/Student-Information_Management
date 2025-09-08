# Student Information System

A student management system with both backend Node API and frontend Angular application.

# Features

 Backend (Node.js + Express + MongoDB)
- Student data management with MongoDB
- RESTful API with sorting, pagination, and search
- Data manipulation for highest marks and subject averages
- Excel/CSV file upload and processing
- Comprehensive statistics and analytics

 Frontend (Angular 14 + Material Design)
- Angular Material table with sorting, searching, and pagination
- Interactive bar charts for data visualization
- File upload interface for Excel/CSV files
- Statistics dashboard with performance metrics
- Responsive design for all devices


# Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Angular CLI (v14)
- npm

# Installation & Setup

1. Backend Setup

cd backend
npm install


2. Frontend Setup

cd ../frontend
npm install


3. Seed Database (Optional)

cd backend
npm run seed


# Running the Applications

 Backend Server (Port : 3000)

cd backend
npm run dev


 Frontend Application (port : 4200)

cd frontend
ng serve

# API Endpoints

 Students
- "GET /api/students" - Get all students with pagination, sorting, and search
- "GET /api/students/stats" - Get student statistics and averages
- "GET /api/students/highest-marks" - Get highest marks by subject
- "GET /api/students/:id" - Get single student
- "POST /api/students" - Create new student
- "PUT /api/students/:id" - Update student
- "DELETE /api/students/:id" - Delete student

# File Upload
- "POST /api/upload" - Upload Excel/CSV file
- "GET /api/upload/template" - Download template file