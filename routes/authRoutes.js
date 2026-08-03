const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const verifyToken = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const fs = require("fs");
const path = require("path");

// Signup API
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check Email
    const checkSql = "SELECT * FROM users WHERE email = ?";

    db.query(checkSql, [email], async (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length > 0) {
        return res.status(400).json({
          message: "Email Already Exists",
        });
      }

      // Password Hash
      const hashedPassword = await bcrypt.hash(password, 10);

      const insertSql =
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

      db.query(
        insertSql,
        [name, email, hashedPassword],
        (err, result) => {
          if (err) {
            return res.status(500).json(err);
          }

          res.status(201).json({
            message: "Signup Successful",
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Login API
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Check if all fields are filled
  if (!email || !password) {
    return res.status(400).json({
      message: "Email and Password are required",
    });
  }

  // Find user by email
  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    // User not found
    if (result.length === 0) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    const user = result[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login Successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  });
});
// Get Logged In User Profile
router.get("/profile", verifyToken, (req, res) => {

  const sql = `
    SELECT
      id,
      name,
      email,
      phone,
      gender,
      course,
      address,
      profile_image,
      role
    FROM users
    WHERE id = ?
  `;

  db.query(sql, [req.user.id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json(result[0]);

  });

});
// Update Logged In User Profile
router.put("/profile", verifyToken, (req, res) => {
  const { name, phone, gender, course, address } = req.body;

  const sql = `
    UPDATE users
    SET
      name = ?,
      phone = ?,
      gender = ?,
      course = ?,
      address = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [name, phone, gender, course, address, req.user.id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Profile Updated Successfully",
      });
    }
  );
});
// Change Password (logged-in user)
router.put("/change-password", verifyToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      message: "Old password and new password dono required hain",
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      message: "New password kam se kam 6 characters ka hona chahiye",
    });
  }

  const sql = "SELECT * FROM users WHERE id = ?";

  db.query(sql, [req.user.id], async (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result[0];

    // Purana password check karo
    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Old Password Galat Hai",
      });
    }

    // Naya password hash karke save karo
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updateSql = "UPDATE users SET password = ? WHERE id = ?";

    db.query(updateSql, [hashedPassword, req.user.id], (err) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Password Successfully Change Ho Gaya",
      });
    });
  });
});

// Upload / Update Profile Picture
router.put(
  "/profile-picture",
  verifyToken,
  upload.single("profileImage"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Koi image upload nahi hui",
      });
    }

    // Naya image ka public path (server se serve hoga)
    const imagePath = `/uploads/profile/${req.file.filename}`;

    // Pehle purana profile_image path fetch karo taaki delete kar sakein
    const selectSql = "SELECT profile_image FROM users WHERE id = ?";

    db.query(selectSql, [req.user.id], (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      const oldImage = result[0]?.profile_image;

      // DB mein naya path update karo
      const updateSql = "UPDATE users SET profile_image = ? WHERE id = ?";

      db.query(updateSql, [imagePath, req.user.id], (err) => {
        if (err) {
          return res.status(500).json(err);
        }

        // Purani image file server se delete kar do (agar thi aur default nahi hai)
        if (oldImage && oldImage.startsWith("/uploads/profile/")) {
          const oldFilePath = path.join(
            __dirname,
            "..",
            oldImage
          );
          fs.unlink(oldFilePath, () => {}); // error ignore, file na mile toh bhi chalega
        }

        res.json({
          message: "Profile Picture Update Ho Gayi",
          profile_image: imagePath,
        });
      });
    });
  }
);

module.exports = router;