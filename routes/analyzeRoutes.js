const express = require("express");
const { analyzeSpending } = require("../controllers/analyzeController");

const router = express.Router();

// Single API endpoint to receive user financial data and return recommendations
router.post("/analyze", analyzeSpending);

module.exports = router;
