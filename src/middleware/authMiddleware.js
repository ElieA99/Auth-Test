const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Check both cookies and authorization header
  let token = req.cookies.token || req.headers["authorization"];

  if (!token) {
    return res.redirect("/");
  }

  // Remove "Bearer " prefix if present
  if (token.startsWith("Bearer ")) {
    token = token.slice(7);
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    // Clear invalid token
    res.clearCookie("token");
    return res.redirect("/");
  }
};

module.exports = authMiddleware;
