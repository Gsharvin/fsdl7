const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB successfully'))
  .catch((err) => console.error('❌ Failed to connect to MongoDB', err));

/**
 * RESTful API Endpoints for Full CRUD Operations
 */

// 1. POST (Insert) - Create a new student
app.post('/api/students', async (req, res) => {
  try {
    const { firstName, lastName, rollNo, password, contactNumber } = req.body;
    
    // Check if roll number already exists
    const existingStudent = await Student.findOne({ rollNo });
    if (existingStudent) {
      return res.status(400).json({ message: 'Roll Number already exists in the system.' });
    }

    const newStudent = new Student({ firstName, lastName, rollNo, password, contactNumber });
    const savedStudent = await newStudent.save();
    res.status(201).json(savedStudent);
  } catch (error) {
    res.status(500).json({ message: 'Error inserting student', error: error.message });
  }
});

// 2. GET (Fetch All) - Retrieve all students
app.get('/api/students', async (req, res) => {
  try {
    // Implementing optional search by rollNo if provided in query
    const { search } = req.query;
    let query = {};
    if (search) {
      query = { rollNo: { $regex: search, $options: 'i' } };
    }
    const students = await Student.find(query).sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

// 3. PUT (Update) - Update student by Roll No
app.put('/api/students/:rollNo', async (req, res) => {
  try {
    const { rollNo } = req.params;
    const updateData = req.body;
    
    // Using findOneAndUpdate to locate by the explicit rollNo field instead of Mongo's _id
    const updatedStudent = await Student.findOneAndUpdate(
      { rollNo: rollNo }, 
      updateData, 
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.status(200).json(updatedStudent);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Cannot update: Proposed Roll Number already exists for another record.' });
    }
    res.status(500).json({ message: 'Error updating student', error: error.message });
  }
});

// 4. DELETE (Remove) - Delete student by Roll No
app.delete('/api/students/:rollNo', async (req, res) => {
  try {
    const { rollNo } = req.params;
    const deletedStudent = await Student.findOneAndDelete({ rollNo: rollNo });

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.status(200).json({ message: 'Student successfully deleted.', deletedStudent });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student', error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
