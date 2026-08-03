require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const studentRoutes = require("./routes/studentRoutes");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const contactRoutes = require("./routes/contactRoutes");
const courseRoutes = require("./routes/courseRoutes");
const app = express();

app.use(cors());
app.use(express.json());

// Uploaded profile images ko serve karne ke liye (e.g. /uploads/profile/xyz.png)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/students", studentRoutes);
app.use("/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/courses", courseRoutes);

app.get("/", (req, res) => {
  res.send("Backend is Running Successfully 🚀");
});

// Multer / Upload errors ke liye error handler
// (jaise: file size limit se zyada, ya galat file type)
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server Running on http://localhost:${PORT}`);
});