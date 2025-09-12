const analyzeService = require("../services/analyzeService");

const analyzeSpending = (req, res) =>
{
    try
    {
        const { income, expenses, loans, investments, emergencyFund, month } = req.body;

        if (!income || !expenses)
        {
            return res.status(400).json({ error: "Income and expenses are required." });
        }

        // Call service function to process financial data
        const analysisResult = analyzeService.calculateFinancialPlan(income, expenses, loans, investments, emergencyFund, month);

        return res.json(analysisResult);
    } catch (error)
    {
        console.log(error)
        res.status(500).json({ error: "Internal Server Error" });
    }
};

module.exports = { analyzeSpending };
