const express = require("express");
const db = require("../db");
const router = express.Router();

/* CREATE invoice */
router.post("/", (req, res) => {
  const { customer_id, total, status } = req.body;

  // Validate required fields
  if (!customer_id || total === undefined) {
    return res.status(400).json({ 
      message: "Missing required fields: customer_id and total are required" 
    });
  }

  // Map frontend status to database status
  const dbStatus = mapStatusToDB(status || 'Unpaid');

  const sql = `INSERT INTO invoices (customer_id, total, status, created_at) VALUES (?, ?, ?, CURDATE())`;
  
  db.query(sql, [customer_id, total, dbStatus], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ 
        message: "Failed to create invoice",
        error: err.message 
      });
    }
    res.status(201).json({ id: result.insertId, message: "Invoice created" });
  });
});

/* GET invoices by user_id (through customers) */
router.get("/:userId", (req, res) => {
  const sql = `
    SELECT i.*, c.name AS customer_name, c.email AS customer_email, c.user_id
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    WHERE c.user_id = ?
    ORDER BY i.created_at DESC
  `;
  db.query(sql, [req.params.userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to fetch invoices" });
    }
    res.json(results);
  });
});

/* UPDATE invoice */
router.put("/:id", (req, res) => {
  const { customer_id, total, status } = req.body;
  const invoiceId = req.params.id;

  // Map frontend status to database status
  const dbStatus = mapStatusToDB(status || 'Unpaid');

  const sql = `
    UPDATE invoices 
    SET customer_id=?, total=?, status=?
    WHERE id=?
  `;
  db.query(sql, [customer_id, total, dbStatus, invoiceId], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to update invoice" });
    }
    res.json({ message: "Invoice updated" });
  });
});

/* DELETE invoice */
router.delete("/:id", (req, res) => {
  const invoiceId = req.params.id;

  const sql = "DELETE FROM invoices WHERE id=?";
  db.query(sql, [invoiceId], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to delete invoice" });
    }
    res.json({ message: "Invoice deleted" });
  });
});

// Helper function to map frontend status to database status
function mapStatusToDB(status) {
  const statusMap = {
    'paid': 'Paid',
    'unpaid': 'Unpaid',
    'overdue': 'Overdue',
    'draft': 'Unpaid',  // Draft maps to Unpaid
    'sent': 'Unpaid'    // Sent maps to Unpaid
  };
  return statusMap[status.toLowerCase()] || 'Unpaid';
}

// Helper function to map database status to frontend status
function mapStatusFromDB(status) {
  const statusMap = {
    'Paid': 'paid',
    'Unpaid': 'unpaid',
    'Overdue': 'overdue'
  };
  return statusMap[status] || 'unpaid';
}
module.exports = router;

