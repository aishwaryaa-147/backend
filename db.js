const mysql = require("mysql2");

// Use a connection pool instead of a single connection
const db = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: true // Render databases often require SSL
  }
});

// Test connection
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.code, err.message);
  } else {
    console.log("✅ MySQL Connected");
    console.log("Database:", process.env.MYSQL_DATABASE || "invoice_app");
    connection.release();
  }
});

module.exports = db;
