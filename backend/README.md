# Student Information System - Backend (Node.js)

## Features

- RESTful API with Express.js
- MongoDB database
- Student data management
- Sorting, pagination, and search functionality
- File upload Excel/CSV
- CORS enabled for frontend integration

## API Endpoints

### Students
- 'GET /api/students' - Get all students with pagination, sorting, and search
- 'GET /api/students/stats' - Get student statistics and averages
- 'GET /api/students/highest-marks' - Get highest marks by subject
- 'GET /api/students/:id' - Get single student
- 'POST /api/students' - Create new student
- 'PUT /api/students/:id' - Update student
- 'DELETE /api/students/:id' - Delete student

### File Upload
- 'POST /api/upload' - Upload Excel/CSV file
- 'GET /api/upload/template' - Download template file

## Installation

npm install

## Running the Server

### Development Mode

npm run dev

### Production Mode

npm start


## Database Setup

### Seed Database

npm run seed ( This will create 25 sample students with random marks across 5 subjects)