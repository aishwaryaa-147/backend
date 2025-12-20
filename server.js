const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const customerRoutes = require("./routes/customers");
const invoiceRoutes = require("./routes/invoices");

const app = express();

// Update CORS to allow your frontend URL
app.use(cors({
  origin: [
    'https://invoice-app-frontend.onrender.com',
    'http://localhost:5500', // For local development
    'http://127.0.0.1:55515' // Live Server / frontend origin (local)
  ],
  credentials: true
}));
app.use(express.json());

// Debug middleware to log all requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/invoices", invoiceRoutes);

// 404 handler
app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    message: "Route not found",
    method: req.method,
    path: req.path
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({ 
    message: "Internal server error",
    error: err.message 
  });
});

const PORT = process.env.PORT || 5500;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log("📡 API endpoints:");
  console.log("   POST /api/auth/register");
  console.log("   POST /api/auth/login");
  console.log("   GET  /api/customers/:userId");
  console.log("   POST /api/customers");
  console.log("   GET  /api/invoices/:userId");
  console.log("   POST /api/invoices");
});