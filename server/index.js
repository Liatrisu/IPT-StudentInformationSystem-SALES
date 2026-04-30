const express = require("express");
const app = express();
const cors = require("cors");
const multer = require("multer");
const mongoose = require('mongoose');
const path = require("path");
const fs = require("fs");
const Student = require('./model/students.model');
const User = require('./model/user.model');

app.use(cors());
app.use(express.json());

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

const PORT = 1337;

// GET all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch students." });
  }
});

// POST new student
app.post("/students", upload.single("image"), async (req, res) => {
  try {
    const { id, firstName, lastName, middleName, course, year } = req.body;

    console.log("🔥 Received student data:", { id, firstName, lastName, middleName, course, year });

    // Validate required fields
    if (!id?.trim() || !firstName?.trim() || !lastName?.trim() || !course?.trim() || !year?.trim()) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Validate field formats
    if (!/^\d+$/.test(id.trim())) {
      return res.status(400).json({ message: "ID must contain only numbers." });
    }
    
    if (!/^[a-zA-Z\s]+$/.test(firstName.trim())) {
      return res.status(400).json({ message: "First name must contain only letters." });
    }
    
    if (middleName && middleName.trim() && !/^[a-zA-Z\s]*$/.test(middleName.trim())) {
      return res.status(400).json({ message: "Middle name must contain only letters." });
    }
    
    if (!/^[a-zA-Z\s]+$/.test(lastName.trim())) {
      return res.status(400).json({ message: "Last name must contain only letters." });
    }

    // Check if student ID already exists
    console.log("🔍 Checking for existing student with ID:", id.trim());
    const existingStudent = await Student.findOne({ id: id.trim() });
    if (existingStudent) {
      console.log("❌ Student already exists:", existingStudent);
      return res.status(409).json({ message: "Student ID already exists." });
    }

    const newStudent = new Student({
      id: id.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      middleName: middleName ? middleName.trim() : "",
      course: course.trim(),
      year: year.trim(),
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    console.log("💾 Saving student to MongoDB:", newStudent);
    await newStudent.save();
    console.log("✅ Student saved successfully!");
    res.status(201).json(newStudent);
  } catch (err) {
    console.error("💥 Error saving student:", err);
    res.status(500).json({ message: "Failed to add student." });
  }
});

// PUT update student by id
app.put("/students/:id", upload.single("image"), async (req, res) => {
  try {
    const studentId = req.params.id;
    const { firstName, lastName, middleName, course, year } = req.body;

    // Validate required fields
    if (!firstName?.trim() || !lastName?.trim() || !course?.trim() || !year?.trim()) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Validate field formats
    if (!/^[a-zA-Z\s]+$/.test(firstName.trim())) {
      return res.status(400).json({ message: "First name must contain only letters." });
    }
    
    if (middleName && middleName.trim() && !/^[a-zA-Z\s]*$/.test(middleName.trim())) {
      return res.status(400).json({ message: "Middle name must contain only letters." });
    }
    
    if (!/^[a-zA-Z\s]+$/.test(lastName.trim())) {
      return res.status(400).json({ message: "Last name must contain only letters." });
    }

    const student = await Student.findOne({ id: studentId });
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    // Update student data
    student.firstName = firstName.trim();
    student.lastName = lastName.trim();
    student.middleName = middleName ? middleName.trim() : "";
    student.course = course.trim();
    student.year = year.trim();

    // If new image uploaded, replace old one
    if (req.file) {
      student.image = `/uploads/${req.file.filename}`;
    }

    await student.save();
    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update student." });
  }
});

// DELETE student by id
app.delete("/delete-student/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    const result = await Student.findOneAndDelete({ id: studentId });
    
    if (!result) {
      return res.status(404).json({ message: "Student not found." });
    }
    
    res.json({ message: "Deleted successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete student." });
  }
});

// GET all users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users." });
  }
});

// PUT update user by id
app.put("/users/:id", upload.single("image"), async (req, res) => {
  try {
    const userId = req.params.id;
    const { name, email } = req.body;

    console.log("Updating user with ID:", userId);

    // Validate required fields
    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Validate field formats
    if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      return res.status(400).json({ message: "Name must contain only letters." });
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Invalid email format." });
    }

    const user = await User.findOne({ id: userId });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Check if email already exists (excluding current user)
    const existingUser = await User.findOne({ email: email.trim(), id: { $ne: userId } });
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists." });
    }

    // Update user data
    user.name = name.trim();
    user.email = email.trim();

    // If new image uploaded, replace old one
    if (req.file) {
      user.image = `/uploads/${req.file.filename}`;
    }

    console.log("Saving updated user:", user);
    await user.save();
    console.log("User updated successfully!");
    res.json(user);
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ message: "Failed to update user." });
  }
});

// DELETE user by id
app.delete("/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    console.log("Deleting user with ID:", userId);
    
    const result = await User.findOneAndDelete({ id: userId });
    
    if (!result) {
      console.log("User not found for deletion:", userId);
      return res.status(404).json({ message: "User not found." });
    }
    
    console.log("User deleted successfully:", result);
    res.json({ message: "Deleted successfully." });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Failed to delete user." });
  }
});

// POST new user
app.post("/add-user", upload.single("image"), async (req, res) => {
  try {
    const { name, email } = req.body;

    console.log("🔥 Received user data:", { name, email });

    // Validate required fields
    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Validate field formats
    if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      return res.status(400).json({ message: "Name must contain only letters." });
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Invalid email format." });
    }

    // Check if email already exists
    console.log("🔍 Checking for existing user with email:", email.trim());
    const existingUser = await User.findOne({ email: email.trim() });
    if (existingUser) {
      console.log("❌ User already exists:", existingUser);
      return res.status(409).json({ message: "Email already exists." });
    }

    const newUser = new User({
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim(),
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    console.log("💾 Saving user to MongoDB:", newUser);
    await newUser.save();
    console.log("✅ User saved successfully!");
    res.status(201).json(newUser);
  } catch (err) {
    console.error("💥 Error saving user:", err);
    res.status(500).json({ message: "Failed to add user." });
  }
});

// Connect to MongoDB and start server
mongoose.connect("mongodb://localhost/SIS_db")
.then(() => {
  console.log("Connected to MongoDB");
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
})
.catch((err) => {
  console.error("Could not connect to MongoDB", err);
  process.exit(1);
});