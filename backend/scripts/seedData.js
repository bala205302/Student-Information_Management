const mongoose = require('mongoose');
const Student = require('../models/Student');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-information';

const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science'];

const generateRandomMarks = () => {
  return subjects.map(subject => ({
    name: subject,
    marks: Math.floor(Math.random() * 41) + 60 // Marks between 60-100
  }));
};

const generateStudentData = () => {
  const students = [];
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Maria', 'William', 'Anna', 'Richard', 'Julia', 'Thomas', 'Sophie', 'Christopher', 'Emma', 'Daniel', 'Olivia', 'Matthew', 'Grace', 'Andrew', 'Chloe', 'Joshua'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris'];

  const generateRestDigits = () => String(Math.floor(Math.random() * 1_000_000_000)).padStart(9, '0');

  for (let i = 1; i <= 25; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    
    // random date of birth
    const birthYear = new Date().getFullYear() - Math.floor(Math.random() * 8) - 18;
    const birthMonth = Math.floor(Math.random() * 12);
    const birthDay = Math.floor(Math.random() * 28) + 1;
    
    students.push({
      studentId: `STU${String(i).padStart(3, '0')}`,
      name: name,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@student.edu`,
      phone: `+91 9${generateRestDigits()}`,
      dateOfBirth: new Date(birthYear, birthMonth, birthDay),
      subjects: generateRandomMarks()
    });
  }

  return students;
};

const seedDatabase = async () => {
  try {
    // Ensure DB connection
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    // Clear existing data
    await Student.deleteMany({});
    console.log('Cleared existing student data');

    //insert new data
    const students = generateStudentData();
    await Student.insertMany(students);
    console.log(`Successfully inserted ${students.length} students`);

    const totalStudents = await Student.countDocuments();
    console.log(`Total students: ${totalStudents}`);
 
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error in database:', error);
    try { await mongoose.connection.close(); } catch (_) {}
    process.exit(1);
  }
};

seedDatabase();