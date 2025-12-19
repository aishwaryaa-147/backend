const express = require("express");
const db = require("../db");
const router = express.Router();

/* GET customers */
router.get("/:userId", (req, res) => {
  const sql = "SELECT * FROM customers WHERE user_id=?";
  db.query(sql, [req.params.userId], (err, results) => {
    res.json(results);
  });
});

/* ADD customer */
router.post("/", (req, res) => {
  const { user_id, name, email } = req.body;
  const sql = "INSERT INTO customers (user_id, name, email) VALUES (?, ?, ?)";
  db.query(sql, [user_id, name, email], () => res.sendStatus(200));
});

module.exports = router;
