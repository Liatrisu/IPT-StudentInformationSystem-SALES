// FULLY UPDATED WITH IMAGE SUPPORT (same pattern)
// (structure unchanged, only added image logic)

import { useState, useEffect } from "react";
import {
  Container, Grid, Box, Stack, Typography, TextField,
  Button, Alert, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Card, CardContent, CardMedia
} from "@mui/material";

function Users() {
  const [formData, setFormData] = useState({ name: "", email: "", image: null });
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  
  // Edit mode state
  const [editId, setEditId] = useState(null);

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:1337/users");
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    const fetchData = async () => {
      await fetchUsers();
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    let processedValue = value;

    if (name === "image") {
      setFormData((prev) => ({ ...prev, image: files[0] }));
    } else {
      // Input validation
      if (name === "name") {
        // Only allow letters and spaces for name
        processedValue = value.replace(/[^a-zA-Z\s]/g, "");
      } else if (name === "email") {
        // Basic email format validation (allow common email characters)
        processedValue = value.replace(/[^a-zA-Z0-9@._-]/g, "");
      }
      
      setFormData((prev) => ({ ...prev, [name]: processedValue }));
    }
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setMessage(null);
  };

  const sendData = async (url, method) => {
    if (method === "PUT") {
      // For PUT requests, use FormData to handle image uploads
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      if (formData.image) {
        data.append("image", formData.image);
      }
      
      return fetch(url, { method, body: data });
    } else {
      // For POST requests, send FormData (for image upload)
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) data.append(key, formData[key]);
      });
      return fetch(url, { method, body: data });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Required";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = "Name must contain only letters";
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    // Add confirmation for update operations
    if (editId) {
      if (!window.confirm(`Update user "${formData.name}"?`)) {
        return; // Cancel the update if user clicks Cancel
      }
    }
    
    try {
      const url = editId ? `http://localhost:1337/users/${editId}` : "http://localhost:1337/add-user";
      const method = editId ? "PUT" : "POST";
      
      const res = await sendData(url, method);
      const result = await res.json();
      
      console.log('Response status:', res.status);
      console.log('Response result:', result);
      
      if (res.status >= 400) throw new Error(result.message || "Operation failed");
      
      // Update state immediately
      if (editId) {
        setUsers(prev => prev.map(user => 
          user.id === editId ? result : user
        ));
        setMessage({ type: "success", text: "User updated successfully!" });
      } else {
        setUsers(prev => [...prev, result]);
        setMessage({ type: "success", text: "User added successfully!" });
      }
      
      setFormData({ name: "", email: "", image: null });
      setEditId(null);
      
      // Also refresh from server to ensure consistency
      await fetchUsers();
    } catch (err) {
      console.error('Submit error:', err);
      setMessage({ type: "error", text: err.message || "Operation failed." });
    }
  };

  const handleClearForm = () => {
    setFormData({ name: "", email: "", image: null });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleEdit = (user) => {
    if (window.confirm(`Edit user "${user.name}"?`)) {
      setFormData({
        name: user.name,
        email: user.email,
        image: null,
      });
      setEditId(user.id);
      setMessage(null);
      setErrors({});
    }
  };

  const handleCancelEdit = () => {
    setFormData({ name: "", email: "", image: null });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await fetch(`http://localhost:1337/users/${id}`, { method: "DELETE" });
      
      // Update state immediately by removing the deleted user
      setUsers(prev => prev.filter(user => user.id !== id));
      
      setMessage({ type: "success", text: "User deleted." });
      
      // Also refresh from server to ensure consistency
      await fetchUsers();
    } catch {
      setMessage({ type: "error", text: "Failed to delete user." });
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f4f6f8", py: 5 }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 4 }}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {editId ? "Edit User" : "Add User"}
              </Typography>
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField 
                    label="Name" 
                    name="name" 
                    value={formData.name}
                    onChange={handleChange}
                    error={!!errors.name}
                    helperText={errors.name}
                    fullWidth
                  />
                  <TextField 
                    label="Email" 
                    name="email" 
                    value={formData.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                    fullWidth
                  />

                  <Button variant="outlined" component="label">
                    Upload Image
                    <input type="file" hidden name="image" accept="image/*" onChange={handleChange} />
                  </Button>

                  <Stack direction="row" spacing={1} sx={{ alignItems: 'stretch' }}>
                    <Button variant="contained" size="medium" type="submit" sx={{ minWidth: 100 }}>
                      {editId ? "Update User" : "Add User"}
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
          </Grid>

          <Grid item xs={12} md={8}>
            <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Image</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {users.map((u, i) => (
                    <TableRow key={i}>
                      <TableCell>{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        {u.image ? (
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
                              src={`http://localhost:1337${u.image}`}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                              alt="user"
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
                          <Button size="small" onClick={() => handleEdit(u)}>
                            Edit
                          </Button>
                          <Button size="small" color="error" onClick={() => handleDelete(u.id)}>
                            Delete
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>

              </Table>
            </TableContainer>
          </Grid>

        </Grid>
      </Container>
    </Box>
  );
}

export default Users;