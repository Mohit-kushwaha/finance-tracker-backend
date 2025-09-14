const { distributeReductionsHybrid } = require("./hybridOptimizer");
const calculateTotalExpenses = (expenses) => {
    if (!expenses || typeof expenses !== 'object') return 0;
    return Object.values(expenses).reduce((acc, val) => acc + (Number(val) || 0), 0);
};

// Function to optimize expenses dynamically with improved logic
const optimizeExpenses = (expenses, remainingBudget,limits) => {
    // Early return if budget is already positive
    if (remainingBudget >= 0) {
        return { optimized: { ...expenses }, original: { ...expenses } };
    }

    const { optimized, remainingDeficit } = distributeReductionsHybrid(expenses, Math.abs(remainingBudget));
    return { optimized, original: { ...expenses }, remainingDeficit };
};

const calculateMonthlyAnalysis = (income, optimizedExpenses, loanEMI, savings, investments, emergencyFund, primaryLoan, months) => {
    const monthlyNet = income - calculateTotalExpenses(optimizedExpenses);
    
    // Loan analysis with null safety
    const loanPayoffMonth = primaryLoan?.tenure || 0;
    const monthlyEMI = primaryLoan?.emi || 0;
    
    // Emergency fund calculations
    const emergencyFundTarget = income * 6;
    const emergencyFundDeficit = Math.max(0, emergencyFundTarget - emergencyFund);
    const monthsToBuildEmergencyFund = emergencyFundDeficit > 0 && savings > 0
        ? Math.ceil(emergencyFundDeficit / savings)
        : 0;

    // Debt Repayment Analysis with improved date calculation
    const debtAnalysis = primaryLoan ? {
        currentPrincipal: primaryLoan.amount,
        monthsRemaining: primaryLoan.tenure,
        totalEMI: Math.round(primaryLoan.emi * primaryLoan.tenure),
        projectedPayoffDate: new Date(Date.now() + primaryLoan.tenure * 30 * 24 * 60 * 60 * 1000)
            .toISOString().split('T')[0]
    } : null;

    // Projections
    const projectedSavings = [];
    const projectedInvestments = [];
    const monthlyReturnRate = 0.01; // 1% monthly
    let cumulativeSavings = 0;
    let investmentValue = 0;
    let lastLoanStatus = false;

    for (let month = 1; month <= months; month++) {
        // Check if loan is still active
        const isLoanActive = primaryLoan && month <= loanPayoffMonth;
        lastLoanStatus = isLoanActive;
        
        // Allocate 70% to savings, 30% to investments
        // Add EMI amount back to allocation after loan payoff
        const emiBonus = isLoanActive ? 0 : monthlyEMI;
        const currentSavings = savings + (emiBonus * 0.7);
        const currentInvestments = investments + (emiBonus * 0.3);

        // Update totals
        cumulativeSavings += currentSavings;
        investmentValue = (investmentValue + currentInvestments) * (1 + monthlyReturnRate);

        projectedSavings.push({
            month,
            amount: Math.round(currentSavings),
            cumulative: Math.round(cumulativeSavings),
            loanPaidOff: !isLoanActive
        });

        projectedInvestments.push({
            month,
            amount: Math.round(currentInvestments),
            value: Math.round(investmentValue),
            loanPaidOff: !isLoanActive
        });
    }

    return {
        monthlyNetIncome: Math.round(monthlyNet),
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
            loanPayments: lastLoanStatus ? loanEMI : 0, // Show current loan payment status
            disposableIncome: Math.round(monthlyNet) -loanEMI
        }
    };
};

module.exports = { calculateTotalExpenses, optimizeExpenses, calculateMonthlyAnalysis };