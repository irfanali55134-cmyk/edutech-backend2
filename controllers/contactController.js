const db = require("../config/db");

const addContact = (req, res) => {
  const { name, email, subject, message } = req.body;

  const sql =
    "INSERT INTO contact(name,email,subject,message) VALUES (?,?,?,?)";

  db.query(sql, [name, email, subject, message], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        success: false,
        message: "Database Error",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact Saved Successfully",
    });
  });
};

module.exports = {
  addContact,
};