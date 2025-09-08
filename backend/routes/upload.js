const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');

const router = express.Router();

// multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['.xlsx', '.xls', '.csv'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel (.xlsx, .xls) and CSV files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// parse Excel file
const parseExcelFile = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    return data;
  } catch (error) {
    throw new Error(`Error parsing Excel file: ${error.message}`);
  }
};

// parse CSV file
const parseCSVFile = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(new Error(`Error parsing CSV file: ${error.message}`)));
  });
};

// validate and transform student data
const transformStudentData = (rawData) => {
  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science'];
  
  return rawData.map((row, index) => {
    const studentId = row['Student ID'] || row['studentId'] || row['StudentID'] || `STU${String(index + 1).padStart(3, '0')}`;
    const name = row['Name'] || row['name'] || row['Student Name'] || '';
    const email = row['Email'] || row['email'] || row['Email Address'] || '';
    const phone = row['Phone'] || row['phone'] || row['Phone Number'] || '';
    const dateOfBirth = row['Date of Birth'] || row['dateOfBirth'] || row['DOB'] || new Date();

    const subjectMarks = subjects.map(subject => {
      const markValue = row[subject] || row[subject.toLowerCase()] || row[subject.replace(' ', '_')] || 0;
      return {
        name: subject,
        marks: parseInt(markValue) || 0
      };
    });

    return {
      studentId: String(studentId),
      name: String(name),
      email: String(email),
      phone: String(phone),
      dateOfBirth: new Date(dateOfBirth),
      subjects: subjectMarks
    };
  });
};

// POST : process Excel/CSV file
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    
    let rawData;
    
    // Parse file based on extension
    if (fileExtension === '.csv') {
      rawData = await parseCSVFile(filePath);
    } else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
      rawData = parseExcelFile(filePath);
    } else {
      throw new Error('Unsupported file format');
    }

    if (!rawData || rawData.length === 0) {
      throw new Error('No data found in the file');
    }

    const transformedData = transformStudentData(rawData);

    const invalidRecords = transformedData.filter(record => 
      !record.name || !record.email || !record.studentId
    );

    if (invalidRecords.length > 0) {
      return res.status(400).json({
        error: 'Some records are missing required fields (name, email, studentId)',
        invalidRecords: invalidRecords.length
      });
    }

    // Insert data into MongoDB
    const results = [];
    const errors = [];

    for (const studentData of transformedData) {
      try {
      
        const existingStudent = await Student.findOne({ 
          $or: [
            { studentId: studentData.studentId },
            { email: studentData.email }
          ]
        });

        if (existingStudent) {
          const updatedStudent = await Student.findByIdAndUpdate(
            existingStudent._id,
            studentData,
            { new: true, runValidators: true }
          );
          results.push({ action: 'updated', student: updatedStudent });
        } else {
          const newStudent = new Student(studentData);
          await newStudent.save();
          results.push({ action: 'created', student: newStudent });
        }
      } catch (error) {
        errors.push({
          studentId: studentData.studentId,
          error: error.message
        });
      }
    }

    fs.unlinkSync(filePath);

    res.json({
      message: 'File processed successfully',
      summary: {
        totalRecords: transformedData.length,
        successful: results.length,
        errors: errors.length
      },
      results: results.slice(0, 10),
      errors: errors.slice(0, 10)
    });

  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: error.message });
  }
});

// GET : Download template file
router.get('/template', (req, res) => {
  try {
    const templateData = [
      {
        'Student ID': 'STU001',
        'Name': 'John Doe',
        'Email': 'john.doe@student.edu',
        'Phone': '+1-555-1234',
        'Date of Birth': '2000-01-15',
        'Mathematics': 85,
        'Physics': 78,
        'Chemistry': 92,
        'English': 88,
        'Computer Science': 95
      },
      {
        'Student ID': 'STU002',
        'Name': 'Jane Smith',
        'Email': 'jane.smith@student.edu',
        'Phone': '+1-555-5678',
        'Date of Birth': '2001-03-22',
        'Mathematics': 92,
        'Physics': 85,
        'Chemistry': 78,
        'English': 90,
        'Computer Science': 88
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=student_template.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;