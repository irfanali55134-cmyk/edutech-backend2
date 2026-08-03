const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Get Logged In User Courses
router.get("/", verifyToken, (req, res) => {
  const sql = `
    SELECT
      c.id,
      c.title,
      c.teacher,
      c.duration,
      c.level,
      c.description,
      uc.progress
    FROM user_courses uc
    JOIN courses c ON uc.course_id = c.id
    WHERE uc.user_id = ?
    ORDER BY c.id ASC
  `;

  db.query(sql, [req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
});

module.exports = router;