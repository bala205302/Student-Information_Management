const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// GET : Get all students with pagination, sorting, and search
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'name',
      sortOrder = 'asc',
      search = ''
    } = req.query;

    let searchQuery = {};
    if (search) {
      searchQuery = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { studentId: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const students = await Student.find(searchQuery)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Student.countDocuments(searchQuery);

    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      students,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage,
        hasPrevPage
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET : - Get averages
router.get('/stats', async (req, res) => {
  try {
    const subjectAverages = await Student.aggregate([
      { $unwind: '$subjects' },
      {
        $group: {
          _id: '$subjects.name',
          averageMarks: { $avg: '$subjects.marks' },
          maxMarks: { $max: '$subjects.marks' },
          minMarks: { $min: '$subjects.marks' },
          totalStudents: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const overallStats = await Student.aggregate([
      {
        $addFields: {
          totalMarks: { $sum: '$subjects.marks' },
          subjectCount: { $size: '$subjects' }
        }
      },
      {
        $addFields: {
          averageMarks: { $divide: ['$totalMarks', '$subjectCount'] }
        }
      },
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          overallAverage: { $avg: '$averageMarks' },
          highestAverage: { $max: '$averageMarks' },
          lowestAverage: { $min: '$averageMarks' }
        }
      }
    ]);

    res.json({
      subjectAverages,
      overallStats: overallStats[0] || {}
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET : highest marks in each subject
router.get('/highest-marks', async (req, res) => {
  try {
    const highestMarksBySubject = await Student.aggregate([
      { $unwind: '$subjects' },
      {
        $group: {
          _id: '$subjects.name',
          maxMarks: { $max: '$subjects.marks' },
          students: {
            $push: {
              studentId: '$studentId',
              name: '$name',
              marks: '$subjects.marks'
            }
          }
        }
      },
      {
        $addFields: {
          topStudents: {
            $filter: {
              input: '$students',
              cond: { $eq: ['$$this.marks', '$maxMarks'] }
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(highestMarksBySubject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET : Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Create new student
router.post('/', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT - Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE - Delete student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;