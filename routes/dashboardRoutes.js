const verifyToken = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/stats", (req, res) => {

  const sql = `
    SELECT
      (SELECT COUNT(*) FROM students) AS totalStudents,
      (SELECT COUNT(*) FROM users) AS totalUsers,
      (SELECT COUNT(*) FROM contacts) AS totalContacts
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result[0]);

  });

});
router.get("/course-stats", verifyToken, (req, res) => {

  const sql = `
    SELECT course, COUNT(*) AS total
    FROM students
    GROUP BY course
    ORDER BY total DESC
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);

  });

});

// User Dashboard Stats
router.get("/user-stats", verifyToken, (req, res) => {

  const sql = `
    SELECT
      COUNT(*) AS totalCourses,
      SUM(CASE WHEN progress = 100 THEN 1 ELSE 0 END) AS completedCourses,
      SUM(CASE WHEN progress < 100 THEN 1 ELSE 0 END) AS pendingCourses
    FROM user_courses
    WHERE user_id = ?
  `;

  db.query(sql, [req.user.id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result[0]);

  });

});
module.exports = router;