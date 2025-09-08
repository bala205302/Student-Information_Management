const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({ 
  name: { type: String, required: true }, 
  marks: { type: Number, required: true, 
    min: 0, 
    max: 100 
  } });

const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  subjects: { type: [subjectSchema], validate: (v) => Array.isArray(v) && v.length === 5 }
});


module.exports = mongoose.model('Student', studentSchema);