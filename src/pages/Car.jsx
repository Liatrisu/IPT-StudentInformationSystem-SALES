import { useState } from "react";
import "./Car.css";
import { TextField, Button } from "@mui/material";
import carGif from "../assets/car.gif";  // Adjust path if needed

function AddCar() {
  const [formData, setFormData] = useState({
    model: "",
    year: "",
    color: "",
  });

  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setErrors({
      ...errors,
      [e.target.name]: false,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let newErrors = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (!value.trim()) {
        newErrors[key] = true;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setResult(formData);
  };

  return (
    <div className="cars-page">
      <p className="page-label">Cars Page</p>
      <h2 className="page-title">Add Car</h2>

      <div className="cars-layout">
        <form className="car-form" onSubmit={handleSubmit}>
          <TextField
            label="Model"
            name="model"
            fullWidth
            value={formData.model}
            onChange={handleChange}
            error={errors.model}
            helperText={errors.model && "Please input the car's model."}
          />

          <TextField
            label="Year"
            name="year"
            type="number"
            fullWidth
            value={formData.year}
            onChange={handleChange}
            error={errors.year}
            helperText={errors.year && "Please input the car's year."}
          />

          <TextField
            label="Color"
            name="color"
            fullWidth
            value={formData.color}
            onChange={handleChange}
            error={errors.color}
            helperText={errors.color && "Please input the car's color."}
          />

          <Button type="submit" variant="contained" sx={{ mt: 2 }}>
            ADD CAR
          </Button>
        </form>

        {/* Car Preview */}
        {result && (
          <div className="car-result">
            <h3>Car Preview</h3>
            <p>Model: {result.model}</p>
            <p>Year: {result.year}</p>
            <p>Color: {result.color}</p>
          </div>
        )}

        {/* GIF below the form */}
        <div className="car-gif-container">
          <img src={carGif} alt="Car Animation" className="car-gif" />
        </div>
      </div>
    </div>
  );
}

export default AddCar;