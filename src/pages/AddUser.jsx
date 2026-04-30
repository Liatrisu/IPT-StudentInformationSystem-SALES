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
  Card,
  CardContent,
  CardMedia,
} from "@mui/material";

function AddUser() {
  const API = "http://localhost:1337";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    image: null,
  });

  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  // Edit mode state
  const [editId, setEditId] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API}/users`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setUsers([]);
      setMessage({ type: "error", text: "Failed to fetch users." });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    let processedValue = value;

    if (name === "image") {
      setFormData((prev) => ({ ...prev, image: files[0] }));
    } else {
      // Input validation
      if (name === "name") {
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
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Required";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
      newErrors.name = "Name must contain only letters";
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Invalid email format";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name.trim());
      formDataToSend.append("email", formData.email.trim());
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      const url = editId ? `${API}/users/${editId}` : `${API}/add-user`;
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Save failed");
      }

      const savedUser = await res.json();
      setUsers((prev) => {
        if (editId) {
          return prev.map((user) => (user.id === editId ? savedUser : user));
        } else {
          return [...prev, savedUser];
        }
      });

      setMessage({ type: "success", text: editId ? "User updated!" : "User added!" });
      handleClearForm();
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Failed to save user." });
    }
  };

  const handleEdit = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      image: null,
    });
    setEditId(user.id);
    setMessage(null);
    setErrors({});
  };

  const handleCancelEdit = () => {
    setFormData({
      name: "",
      email: "",
      image: null,
    });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleClearForm = () => {
    setFormData({
      name: "",
      email: "",
      image: null,
    });
    setEditId(null);
    setErrors({});
    setMessage(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await fetch(`${API}/users/${id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((user) => user.id !== id));
      setMessage({ type: "success", text: "User deleted." });
    } catch {
      setMessage({ type: "error", text: "Failed to delete user." });
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", width: "100%", backgroundColor: "#f4f6f8", py: 5 }}>
      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 4, md: 6 } }}>
        <Box sx={{ display: 'flex', gap: 4, minHeight: '80vh' }}>
          <Box sx={{ flex: '0 0 33%', maxWidth: '33%' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              {editId ? "Edit User" : "Add User"}
            </Typography>

            <Paper sx={{ p: 4 }} elevation={3}>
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
                    Upload Photo
                    <input hidden type="file" name="image" accept="image/*" onChange={handleChange} />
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
          </Box>

          <Box sx={{ flex: '0 0 67%', maxWidth: '67%' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              User Records
            </Typography>

            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Photo</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.length > 0 ? (
                    users.map((user, index) => (
                      <TableRow key={index}>
                        <TableCell>{user.id}</TableCell>
                        <TableCell>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          {user.image ? (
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
                                src={`${API}${user.image}`}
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
                            <Button size="small" onClick={() => handleEdit(user)}>
                              Edit
                            </Button>
                            <Button size="small" color="error" onClick={() => handleDelete(user.id)}>
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Uploaded Records - Card View */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                Uploaded Records
              </Typography>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, maxHeight: '40vh', overflowY: 'auto', pr: 1 }}>
                {users.map((user, index) => (
                  <Card 
                    key={index}
                    sx={{ 
                      flex: '0 0 calc(25% - 12px)', 
                      minWidth: 150,
                      maxWidth: 180,
                      height: 'fit-content'
                    }}
                  >
                    {user.image && (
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
                          src={`${API}${user.image}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                          alt="user"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999; font-size: 12px;">No Photo</div>';
                          }}
                        />
                      </Box>
                    )}
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Typography variant="h6" component="div" sx={{ fontSize: '0.95rem', fontWeight: 'bold', mb: 1 }}>
                        {user.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                        ID: {user.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                        Email: {user.email}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default AddUser;
