const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// Verify token endpoint
router.get("/verify", async (req, res) => {
  const token = req.headers["authorization"];
  if (!token)
    return res.status(401).json({ valid: false, msg: "No token provided" });

  try {
    // Remove "Bearer " prefix if present
    const tokenValue = token.startsWith("Bearer ") ? token.slice(7) : token;
    const decoded = jwt.verify(tokenValue, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (err) {
    res.status(401).json({ valid: false, msg: "Token invalid or expired" });
  }
});

// Signup (unchanged)
router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ msg: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword });
    await user.save();

    res.status(201).json({ msg: "User created successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Login (unchanged)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "3d",
    });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Protected route (unchanged)
router.get("/protected", (req, res) => {
  const token = req.headers["authorization"];
  if (!token)
    return res.status(401).json({ msg: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
    res.json({ msg: "Access granted", user: decoded });
  } catch (err) {
    res.status(401).json({ msg: "Token invalid or expired" });
  }
});

// Logout endpoint
router.post("/logout", (req, res) => {
  // In a real application, you might want to blacklist the token
  // For now, we'll just clear the cookie if it exists
  res.clearCookie("token");
  res.json({ msg: "Logged out successfully" });
});

module.exports = router;
