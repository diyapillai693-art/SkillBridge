
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. Please login first."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.id;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token. Please login again."
    });
    console.log("JWT Error:", error.message);
console.log("JWT Secret Loaded:", !!process.env.JWT_SECRET);
  }
};

module.exports = authMiddleware;
