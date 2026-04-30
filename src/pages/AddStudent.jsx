import { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Card,
  CardContent,
  CardMedia,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

function AddStudent() {
  const API = "http://localhost:1337";

  const [formData, setFormData] = useState({
    id: "",
    firstName: "",
    lastName: "",
    middleName: "",
    course: "",
    year: "",
    image: null,
  });

  const [students, setStudents] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  // Edit mode state
  const [editId, setEditId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API}/students`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch {
      setStudents([]);
      setMessage({ type: "error", text: "Failed to fetch students." });
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    let processedValue = value;

    if (name === "image") {
      setFormData((prev) => ({ ...prev, image: files[0] }));
    } else {
      // Input validation
      if (name === "id") {
        // Only allow numbers for ID
        processedValue = value.replace(/[^0-9]/g, "");
      } else if (name === "firstName" || name === "middleName" || name === "lastName") {
        // Only allow letters and spaces for names
        processedValue = value.replace(/[^a-zA-Z\s]/g, "");
      }
      
      setFormData((prev) => ({ ...prev, [name]: processedValue }));
    }
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setMessage(null);
  };

  const validateForm = () => {
    let newErrors = {};
    
    // ID validation
    if (!formData.id.trim() && !editId) {
      newErrors.id = "Required";
    } else if (!/^\d+$/.test(formData.id) && formData.id.trim()) {
      newErrors.id = "ID must contain only numbers";
    }
    
    // Name validations
    if (!formData.firstName.trim()) {
      newErrors.firstName = "Required";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName)) {
      newErrors.firstName = "First name must contain only letters";
    }
    
    if (formData.middleName.trim() && !/^[a-zA-Z\s]*$/.test(formData.middleName)) {
      newErrors.middleName = "Middle name must contain only letters";
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Required";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName)) {
      newErrors.lastName = "Last name must contain only letters";
    }
    
    // Other fields
    if (!formData.course.trim()) newErrors.course = "Required";
    if (!formData.year.trim()) newErrors.year = "Required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editId) {
      // Open confirm dialog for editing
      setConfirmOpen(true);
    } else {
      submitNewStudent();
    }
  };

  // Submit new student POST
  const submitNewStudent = async () => {
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) data.append(key, formData[key]);
      });

      const res = await fetch(`${API}/students`, {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Upload failed");

      // Update state immediately with new student
      setStudents(prev => [...prev, result]);
      
      setMessage({ type: "success", text: "Student added successfully!" });
      setFormData({
        id: "",
        firstName: "",
        lastName: "",
        middleName: "",
        course: "",
        year: "",
        image: null,
      });
      
      // Also refresh from server to ensure consistency
      await fetchStudents();
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Upload failed" });
    }
  };

  // Confirm editing submit
  const confirmEditSubmit = async () => {
    // Add confirmation before updating
    if (!window.confirm(`Update student "${formData.firstName} ${formData.lastName}"?`)) {
      return; // Cancel the update if user clicks Cancel
    }
    
    setConfirmOpen(false);
    try {
      const data = new FormData();
      // id not editable, don't send it here
      ["firstName", "lastName", "middleName", "course", "year"].forEach((key) => {
        data.append(key, formData[key]);
      });
      if (formData.image) {
        data.append("image", formData.image);
      }

      const res = await fetch(`${API}/students/${editId}`, {
        method: "PUT",
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Update failed");

      // Update state immediately with updated student
      setStudents(prev => prev.map(student => 
        student.id === editId ? result : student
      ));

      setMessage({ type: "success", text: "Student updated successfully!" });
      setFormData({
        id: "",
        firstName: "",
        lastName: "",
        middleName: "",
        course: "",
        year: "",
        image: null,
      });
      setEditId(null);
      
      // Also refresh from server to ensure consistency
      await fetchStudents();
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Update failed" });
    }
  };

  const handleEdit = (student) => {
    if (window.confirm(`Edit student "${student.firstName} ${student.lastName}"?`)) {
      setFormData({
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        middleName: student.middleName,
        course: student.course,
        year: student.year,
        image: null,
      });
      setEditId(student.id);
      setMessage(null);
      setErrors({});
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      id: "",
      firstName: "",
      lastName: "",
      middleName: "",
      course: "",
      year: "",
      image: null,
    });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleClearForm = () => {
    setFormData({
      id: "",
      firstName: "",
      lastName: "",
      middleName: "",
      course: "",
      year: "",
      image: null,
    });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await fetch(`${API}/delete-student/${studentId}`, { method: "DELETE" });
      
      // Update state immediately by removing the deleted student
      setStudents(prev => prev.filter(student => student.id !== studentId));
      
      setMessage({ type: "success", text: "Student deleted." });
      
      // Also refresh from server to ensure consistency
      await fetchStudents();
    } catch {
      setMessage({ type: "error", text: "Failed to delete student." });
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", width: "100%", backgroundColor: "#f4f6f8", py: 5 }}>
      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 4, md: 6 } }}>
        <Box sx={{ display: 'flex', gap: 4, minHeight: '80vh' }}>
          <Box sx={{ flex: '0 0 33%', maxWidth: '33%' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              {editId ? "Edit Student" : "Add Student"}
            </Typography>

            <Paper sx={{ p: 4 }} elevation={3}>
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="ID Number"
                    name="id"
                    value={formData.id}
                    onChange={handleChange}
                    error={!!errors.id}
                    helperText={errors.id}
                    fullWidth
                    disabled={!!editId} // cannot edit ID on update
                  />
                  <TextField
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    error={!!errors.firstName}
                    helperText={errors.firstName}
                    fullWidth
                  />
                  <TextField
                    label="Middle Name"
                    name="middleName"
                    value={formData.middleName}
                    onChange={handleChange}
                    error={!!errors.middleName}
                    helperText={errors.middleName}
                    fullWidth
                  />
                  <TextField
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    error={!!errors.lastName}
                    helperText={errors.lastName}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Course"
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    fullWidth
                    error={!!errors.course}
                    helperText={errors.course}
                  >
                    <MenuItem value="BSCE">BSCE</MenuItem>
                    <MenuItem value="BSGE">BSGE</MenuItem>
                    <MenuItem value="BSEE">BSEE</MenuItem>
                    <MenuItem value="BSECE">BSECE</MenuItem>
                    <MenuItem value="BSIT">BSIT</MenuItem>
                    <MenuItem value="BSARCHI">BSARCHI</MenuItem>
                  </TextField>
                  <TextField
                    select
                    label="Year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    fullWidth
                    error={!!errors.year}
                    helperText={errors.year}
                  >
                    <MenuItem value="1">1</MenuItem>
                    <MenuItem value="2">2</MenuItem>
                    <MenuItem value="3">3</MenuItem>
                    <MenuItem value="4">4</MenuItem>
                    <MenuItem value="5">5</MenuItem>
                  </TextField>

                  <Button variant="outlined" component="label">
                    Upload Photo
                    <input hidden type="file" name="image" accept="image/*" onChange={handleChange} />
                  </Button>

                  <Stack direction="row" spacing={1} sx={{ alignItems: 'stretch' }}>
                    <Button variant="contained" size="medium" type="submit" sx={{ minWidth: 100 }}>
                      {editId ? "Update Student" : "Add Student"}
                    </Button>
                    <Button variant="outlined" size="medium" color="secondary" onClick={handleClearForm} sx={{ minWidth: 80 }}>
                      Clear
                    </Button>
                    {editId && (
                      <Button variant="outlined" size="medium" color="warning" onClick={handleCancelEdit} sx={{ minWidth: 80 }}>
                        Cancel
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Box>
            </Paper>

            {message && (
              <Alert severity={message.type} sx={{ mt: 2 }}>
                {message.text}
              </Alert>
            )}
          </Box>

          {/* Students table and cards (same as your original, with minor fix for edit button) */}
          <Box sx={{ flex: '0 0 67%', maxWidth: '67%' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Student List
            </Typography>

            <TableContainer component={Paper} elevation={3} sx={{ maxHeight: 300 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell><b>ID</b></TableCell>
                    <TableCell><b>First</b></TableCell>
                    <TableCell><b>Middle</b></TableCell>
                    <TableCell><b>Last</b></TableCell>
                    <TableCell><b>Course</b></TableCell>
                    <TableCell><b>Year</b></TableCell>
                    <TableCell><b>Photo</b></TableCell>
                    <TableCell><b>Action</b></TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {students.length > 0 ? (
                    students.map((student, index) => (
                      <TableRow key={index} hover>
                        <TableCell>{student.id}</TableCell>
                        <TableCell>{student.firstName}</TableCell>
                        <TableCell>{student.middleName}</TableCell>
                        <TableCell>{student.lastName}</TableCell>
                        <TableCell>{student.course}</TableCell>
                        <TableCell>{student.year}</TableCell>

                        <TableCell>
                          {student.image ? (
                            <Box
                              sx={{
                                width: 50,
                                height: 50,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                borderRadius: 1,
                                backgroundColor: '#f5f5f5'
                              }}
                            >
                              <img
                                src={`${API}${student.image}`}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
                                }}
                                alt="student"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.parentElement.innerHTML = '<span style="font-size: 10px; color: #999;">No Photo</span>';
                                }}
                              />
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                width: 50,
                                height: 50,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 1,
                                backgroundColor: '#f5f5f5',
                                fontSize: '10px',
                                color: '#999'
                              }}
                            >
                              No Photo
                            </Box>
                          )}
                        </TableCell>

                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Button size="small" onClick={() => handleEdit(student)}>
                              Edit
                            </Button>
                            <Button size="small" color="error" onClick={() => handleDelete(student.id)}>
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No students found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Uploaded Records - Fixed position, no scrolling */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                Uploaded Records
              </Typography>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, maxHeight: '40vh', overflowY: 'auto', pr: 1 }}>
                {students.map((student, index) => (
                  <Card 
                    key={index}
                    sx={{ 
                      flex: '0 0 calc(25% - 12px)', 
                      minWidth: 150,
                      maxWidth: 180,
                      height: 'fit-content'
                    }}
                  >
                    {student.image && (
                      <Box
                        sx={{
                          width: 150,
                          height: 150,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          backgroundColor: '#f5f5f5',
                          margin: '0 auto',
                          borderRadius: 1
                        }}
                      >
                        <img
                          src={`${API}${student.image}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                          alt="student"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999; font-size: 12px;">No Photo</div>';
                          }}
                        />
                      </Box>
                    )}
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Typography variant="h6" component="div" sx={{ fontSize: '0.95rem', fontWeight: 'bold', mb: 1 }}>
                        {student.firstName} {student.middleName} {student.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                        ID: {student.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                        Course: {student.course}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                        Year: {student.year}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Confirm edit dialog */}
        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
          <DialogTitle>Confirm Edit</DialogTitle>
          <DialogContent>
            <DialogContentText>Are you sure you want to update this student?</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button onClick={confirmEditSubmit} variant="contained" autoFocus>
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default AddStudent;