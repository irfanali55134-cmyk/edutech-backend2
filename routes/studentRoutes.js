const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");

// Get All Students
router.get("/", verifyToken, isAdmin, (req, res) => {
        const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});


// Add New Student
router.post("/", verifyToken, isAdmin, (req, res) => {
        const { name, email, course, phone } = req.body;

    const sql =
        "INSERT INTO students (name, email, course, phone) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, course, phone], (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.status(201).json({
            message: "Student Added Successfully",
            id: result.insertId,
        });
    });
});
// Update Student
router.put("/:id", verifyToken, isAdmin, (req, res) => {
        const { id } = req.params;
    const { name, email, course, phone } = req.body;

    const sql = `
    UPDATE students
    SET name = ?, email = ?, course = ?, phone = ?
    WHERE id = ?
  `;

    db.query(sql, [name, email, course, phone, id], (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: "Student Updated Successfully",
        });
    });
});
// Delete Student
router.delete("/:id", verifyToken, isAdmin, (req, res) => {
        const { id } = req.params;

    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student Not Found",
            });
        }

        res.json({
            message: "Student Deleted Successfully",
        });
    });
});
module.exports = router;