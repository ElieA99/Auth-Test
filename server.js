const express = require("express");
const path = require("path");
const app = express();
require("dotenv").config();

// Connect to database
const connectDB = require("./src/config/db");
connectDB();

app.use(express.json());
app.use(express.static(path.join(__dirname, "./src/public")));
app.use(express.urlencoded({ extended: true }));

// Add cache control middleware
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  next();
});

// Auth routes
const authRoutes = require("./src/routes/auth");
app.use("/auth", authRoutes);

// Protected routes
const protectedRoutes = require("./src/routes/protected");
app.use("/protected", protectedRoutes);

// Serve home.html with no caching
app.get("/home", (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.sendFile(path.join(__dirname, "./src/public", "home.html"));
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "./src/public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
