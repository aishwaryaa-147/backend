const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");

const router = express.Router();

/* REGISTER */
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const checkSql = "SELECT id FROM users WHERE email=?";
    db.query(checkSql, [email], (err, result) => {
      if (err) {
        console.error("Database error checking email:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (result && result.length > 0) {
        return res.status(409).json({ message: "Email already exists" });
      }

      const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
      db.query(sql, [name, email, hashedPassword], (err, insertResult) => {
        if (err) {
          console.error("Database error inserting user:", err);
          return res.status(500).json({ message: "Signup failed", error: err.message });
        }
        res.status(201).json({ message: "User registered successfully" });
      });
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Signup failed", error: error.message });
  }
});

/* LOGIN */
/* LOGIN */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  const sql = "SELECT * FROM users WHERE email=?";
  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Database error", error: err.message });
    }

    if (!results || results.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = results[0];
    try {
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Optional: issue JWT
      // const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        // token
      });
    } catch (error) {
      console.error("Password comparison error:", error);
      return res.status(500).json({ message: "Login failed", error: error.message });
    }
  });
});


module.exports = router;
