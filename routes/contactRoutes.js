const express = require("express");
const router = express.Router();
const db = require("../config/db");

// =============================
// Add Contact
// =============================
router.post("/", (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  const sql = `
    INSERT INTO contacts
    (name,email,subject,message)
    VALUES (?,?,?,?)
  `;

  db.query(
    sql,
    [name, email, subject, message],
    (err, result) => {
      if (err) {
        console.log(err);

        return res.status(500).json({
          success: false,
          message: "Database Error",
        });
      }

      res.status(201).json({
        success: true,
        message: "Message sent successfully",
      });
    }
  );
});

// =============================
// Get All Contacts
// =============================
router.get("/", (req, res) => {
  const sql =
    "SELECT * FROM contacts ORDER BY created_at DESC";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
      });
    }

    res.json(result);
  });
});

// =============================
// Mark As Read
// =============================
router.put("/read/:id", (req, res) => {
  const { id } = req.params;

  const sql =
    "UPDATE contacts SET status='Read' WHERE id=?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
      });
    }

    res.json({
      success: true,
      message: "Marked as Read",
    });
  });
});

// =============================
// Delete Contact
// =============================
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  const sql =
    "DELETE FROM contacts WHERE id=?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
        message: "Database Error",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    res.json({
      success: true,
      message: "Message deleted successfully",
    });
  });
});

// =============================
// Unread Count
// =============================
router.get("/unread/count", (req, res) => {
  const sql =
    "SELECT COUNT(*) AS total FROM contacts WHERE status='Unread'";

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result[0]);
  });
});

module.exports = router;