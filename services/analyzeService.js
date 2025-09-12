const { calculateTotalExpenses, optimizeExpenses, calculateMonthlyAnalysis } = require("../utils/financialUtils");

const calculateFinancialPlan = (income, expenses, loans, investments, emergencyFund, month) =>
{
    const totalFixedExpenses = calculateTotalExpenses(expenses);

    // Calculate total loan EMIs
    const totalLoanEMI = loans.reduce((sum, loan) => sum + loan.emi, 0);

    // Calculate total investment commitments
    let originalInv = investments.reduce((sum, inv) => sum + inv.invested, 0);
    let totalInvestmentAmount = investments.reduce((sum, inv) => sum + inv.amount, 0);

    // Deducting expenses, loans, and investments from income
    let remainingBudget = income - (totalFixedExpenses + totalLoanEMI + totalInvestmentAmount);
    if (remainingBudget < 0)
    {
        totalInvestmentAmount = 0; // Cancel all investments
        remainingBudget = income - (totalFixedExpenses + totalLoanEMI); // Recalculate remaining budget
    }
    // Optimize expenses
    let { optimized, original } = optimizeExpenses(expenses, remainingBudget);
    let iterationCount = 0; // Safeguard to prevent infinite loop
    const MAX_ITERATIONS = 10; // Set a limit to avoid excessive processing


    while (remainingBudget < 0 && iterationCount < MAX_ITERATIONS)
    {
        let optimizationResult = optimizeExpenses(optimized, remainingBudget);
        optimized = optimizationResult.optimized;
        remainingBudget = income - (calculateTotalExpenses(optimized) + totalLoanEMI + totalInvestmentAmount);

        iterationCount++;
        if (remainingBudget >= 0) break;
    }
    // ✅ Final warnings (after all iterations)
    let warnings = [];
    for (let category in original)
    {
        if (original[category] !== optimized[category])
        {
            warnings.push(`${ category } reduced by ₹${ original[category] - optimized[category] } (Original: ₹${ original[category] } → Now: ₹${ optimized[category] })`);
        }
    }
    const totalOptimizedExpenses = calculateTotalExpenses(optimized);
    const finalRemainingBudget = income - (totalOptimizedExpenses + totalLoanEMI + totalInvestmentAmount);

    // Only allocate savings and investments if remainingBudget is positive
    let recommendedSavings = finalRemainingBudget > 0 ? Math.ceil(finalRemainingBudget * 0.7) : 0;
    let recommendedInvestments = finalRemainingBudget > 0 ? finalRemainingBudget * 0.3 : 0;

    const monthlyAnalysis = calculateMonthlyAnalysis(
        income,
        optimized,
        totalLoanEMI,
        recommendedSavings,
        recommendedInvestments,
        emergencyFund,
        loans[0], // Assuming primary loan for repayment timeline,
        month
    );
    totalInvestmentAmount = originalInv + monthlyAnalysis.investmentProjection[monthlyAnalysis.investmentProjection.length - 1].value;
    emergencyFund = emergencyFund + monthlyAnalysis.savingsProjection[monthlyAnalysis.savingsProjection.length - 1].cumulative;
    const emergencyFundStatus = emergencyFund < income * 6 ? "Needs improvement" : "Good";

    return {
        totalIncome: income,
        totalFixedExpenses,
        totalLoanEMI,
        saving: emergencyFund,
        initialInv: originalInv,
        totalInvestmentAmount,
        optimizedExpenses: optimized,
        totalOptimizedExpenses,
        finalRemainingBudget,
        recommendedSavings,
        recommendedInvestments,
        emergencyFundStatus,
        warnings,
        calculationBreakdown: `Income (${ income }) - Optimized Expenses (${ totalOptimizedExpenses }) - Loan EMI (${ totalLoanEMI }) - Investments (${ totalInvestmentAmount }) = Final Budget (${ finalRemainingBudget })`,
        monthlyAnalysis
    };
};

module.exports = { calculateFinancialPlan };
