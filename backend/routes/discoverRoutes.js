
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
//const { getStudents } = require("../controllers/discoverController");
const {
  getStudents,
  getMutualMatches
} = require("../controllers/discoverController");

router.get("/students", authMiddleware, getStudents);
router.get("/matches", authMiddleware, getMutualMatches);

module.exports = router;
