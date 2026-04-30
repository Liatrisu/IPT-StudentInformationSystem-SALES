const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  middleName: { type: String, default: "" },
  course: { type: String, required: true },
  year: { type: String, required: true },
  image: { type: String, default: null }
});

const Student = mongoose.model('Student', studentSchema, 'students');

module.exports = Student;