// Function to calculate total fixed expenses
const calculateTotalExpenses = (expenses) =>
{
    return Object.values(expenses).reduce((acc, val) => acc + val, 0);
};

// Function to optimize expenses dynamically
const optimizeExpenses = (expenses, remainingBudget) =>
{
    let optimized = { ...expenses };
    const original = { ...expenses }; // Store original values
    const reductionLimits = {
        "entertainment": 0.8,  // Max reduction: 80%
        "miscellaneous": 0.7,  // Max reduction: 80%
        "rent": 0.2,
        "transport": 0.2,      // Max reduction: 60%
        "groceries": 0.2,      // Max reduction: 40%
        "parentsSupport": 0.2  // Max reduction: 30%
    };


    for (let category in reductionLimits)
    {
        if (optimized[category])
        {
            let maxReduction = expenses[category] * reductionLimits[category];  // Max reduction allowed
            let reduction = Math.min(Math.abs(remainingBudget), maxReduction);  // Apply reduction

            optimized[category] -= reduction;
            remainingBudget += reduction;
        }

        if (remainingBudget >= 0) break;  // Stop once budget is balanced
    }

    return { optimized, original };
};

const calculateMonthlyAnalysis = (income, optimizedExpenses, loanEMI, savings, investments, emergencyFund, primaryLoan, months) =>
{
    const monthlyNet = income - calculateTotalExpenses(optimizedExpenses);
    var isLoan = false;

    // 1. Determine loan payoff month
    const loanPayoffMonth = primaryLoan ? primaryLoan.tenure : 0;
    const monthlyEMI = primaryLoan ? primaryLoan.emi : 0;

    // 2. Projections with loan payoff adjustment
    const projectedSavings = [];
    const projectedInvestments = [];
    const monthlyReturnRate = 0.01; // 1% monthly

    let cumulativeSavings = 0;
    let investmentValue = 0;
    const emergencyFundTarget = income * 6;
    const emergencyFundDeficit = Math.max(0, emergencyFundTarget - emergencyFund);
    const monthsToBuildEmergencyFund = emergencyFundDeficit > 0
        ? Math.ceil(emergencyFundDeficit / savings)
        : 0;
    // 2. Debt Repayment Analysis
    const debtAnalysis = primaryLoan ? {
        currentPrincipal: primaryLoan.amount,
        monthsRemaining: primaryLoan.tenure,
        totalEMI: Math.round(primaryLoan.emi * primaryLoan.tenure),
        projectedPayoffDate: new Date(
            new Date().setMonth(new Date().getMonth() + primaryLoan.tenure)
        ).toISOString().split('T')[0]
    } : null;

    for (let month = 1; month <= months; month++)
    {
        // Check if loan is still active
        const isLoanActive = primaryLoan && month <= loanPayoffMonth;
        isLoan = isLoanActive
        // Calculate available funds (add EMI back if loan paid off)
        const availableForAllocation = monthlyNet - (isLoanActive ? monthlyEMI : 0);

        // Allocate 70% to savings, 30% to investments
        const currentSavings = isLoanActive ? savings : savings + (0.7 * monthlyEMI);
        const currentInvestments = isLoanActive ? investments : investments + (0.3 * monthlyEMI);

        // Update totals
        cumulativeSavings += currentSavings;
        investmentValue = (investmentValue + currentInvestments) * (1 + monthlyReturnRate);

        projectedSavings.push({
            month,
            amount: currentSavings,
            cumulative: cumulativeSavings,
            loanPaidOff: !isLoanActive
        });

        projectedInvestments.push({
            month,
            amount: currentInvestments,
            value: Math.ceil(investmentValue),
            loanPaidOff: !isLoanActive
        });
    }

    return {
        monthlyNetIncome: monthlyNet,
        emergencyFundProgress: {
            current: emergencyFund,
            target: emergencyFundTarget,
            monthsToTarget: monthsToBuildEmergencyFund,
            monthlyContribution: savings
        },
        debtRepayment: debtAnalysis,
        savingsProjection: projectedSavings,
        investmentProjection: projectedInvestments,
        monthlyCashFlow: {
            income,
            expenses: calculateTotalExpenses(optimizedExpenses),
            loanPayments: isLoan ? loanEMI : 0,
            disposableIncome: monthlyNet
        }
    };
};

module.exports = { calculateTotalExpenses, optimizeExpenses, calculateMonthlyAnalysis };

