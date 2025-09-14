
const INFLATION_RATES = {
    groceries: 0.08,
    utilities: 0.07,
    transport: 0.06,
    rent: 0.05,
    childrenEducation: 0.12,
    medicalExpenses: 0.09,
    entertainment: 0.06,
    miscellaneous: 0.06,
    parentsSupport: 0.03
};

const INCOME_SCENARIOS = {
    conservative: 0.08,
    moderate: 0.12,
    optimistic: 0.18
};

const calculateInflationAdjustedPlan = (baseIncome, baseExpenses, loans, planningYears = 5) => {
    console.log({loans});
    
    // Process loans with tenure information - KEY FIX!
    const processedLoans = loans.map(loan => ({
        emi: loan?.emi || 0,
        tenure: loan?.tenure || 0,
        type: loan?.type || 'unknown',
        amount: loan?.amount || 0
    }));

    const projections = {};

    Object.keys(INCOME_SCENARIOS).forEach(scenario => {
        const yearlyData = [];
        let currentIncome = baseIncome;
        let currentExpenses = { ...baseExpenses };

        for (let year = 0; year < planningYears; year++) {
            // Apply income growth and inflation
            if (year > 0) {
                currentIncome *= (1 + INCOME_SCENARIOS[scenario]);
                Object.keys(currentExpenses).forEach(category => {
                    if (INFLATION_RATES[category]) {
                        currentExpenses[category] *= (1 + INFLATION_RATES[category]);
                    }
                });
            }

            // Calculate active loans for this year
            // Year 0 = Month 0, Year 1 = Month 12, Year 2 = Month 24, etc.
            const currentMonth = year * 12;
            
            // Filter loans that are still active
            const activeLoans = processedLoans.filter(loan => currentMonth < loan.tenure);
            const activeLoanEMI = activeLoans.reduce((sum, loan) => sum + loan.emi, 0);

            // Track which loans are paid off
            const paidOffLoans = processedLoans
                .filter(loan => currentMonth >= loan.tenure && loan.tenure > 0)
                .map(loan => loan.type);

            // Calculate disposable income with correct loan EMI
            const totalExpenses = Object.values(currentExpenses).reduce((sum, val) => sum + val, 0);
            const disposableIncome = currentIncome - totalExpenses - activeLoanEMI;
            const expenseRatio = totalExpenses / currentIncome;
            const debtRatio = activeLoanEMI / currentIncome;

            // Calculate freed up amount from paid off loans
            const totalOriginalEMI = processedLoans.reduce((sum, loan) => sum + loan.emi, 0);
            const freedUpAmount = totalOriginalEMI - activeLoanEMI;

            yearlyData.push({
                year: year + 1,
                income: Math.round(currentIncome),
                totalExpenses: Math.round(totalExpenses),
                activeLoanEMI: activeLoanEMI,
                paidOffLoans: paidOffLoans,
                disposableIncome: Math.round(disposableIncome),
                expenseRatio: Math.round(expenseRatio * 100),
                debtRatio: Math.round(debtRatio * 100),
                financialHealth: getFinancialHealth(expenseRatio, debtRatio, disposableIncome),
                sustainabilityRating: getSustainabilityRating(disposableIncome, year),
                loanStatus: {
                    totalEMI: activeLoanEMI,
                    freedUpAmount: freedUpAmount,
                    remainingLoans: activeLoans.length,
                    activeLoans: activeLoans.map(l => ({ type: l.type, emi: l.emi, remainingMonths: l.tenure - currentMonth }))
                },
                expenses: Object.fromEntries(
                    Object.entries(currentExpenses).map(([k, v]) => [k, Math.round(v)])
                )
            });
        }

        projections[scenario] = yearlyData;
    });

    return projections;
};

const getFinancialHealth = (expenseRatio, debtRatio, disposableIncome) => {
    if (disposableIncome < 0) return 'CRITICAL';
    if (expenseRatio > 0.8 || debtRatio > 0.4) return 'RISKY';
    if (disposableIncome < 5000) return 'TIGHT';
    if (disposableIncome < 15000) return 'MODERATE';
    return 'HEALTHY';
};

const getSustainabilityRating = (disposableIncome, year) => {
    if (year === 0) return 'CURRENT';
    if (disposableIncome < 0) return 'UNSUSTAINABLE';
    if (disposableIncome < 2000) return 'FRAGILE';
    if (disposableIncome < 8000) return 'VULNERABLE';
    return 'SUSTAINABLE';
};

const generateInflationWarnings = (projections) => {
    const warnings = [];
    const conservativeYear2 = projections.conservative[1]; // Year 2 (after 12 months)
    const conservativeYear3 = projections.conservative[2]; // Year 3
    const conservativeYear5 = projections.conservative[4]; // Year 5

    // Check loan payoff impact
    if (conservativeYear2.loanStatus.freedUpAmount > 0) {
        warnings.push({
            type: 'LOAN_PAYOFF_OPPORTUNITY',
            severity: 'POSITIVE',
            message: `Loan payoff will free up ₹${conservativeYear2.loanStatus.freedUpAmount}/month from Year 2`,
            recommendation: 'Allocate freed EMI to emergency fund (70%) and investments (30%)'
        });
    }

    // Post-loan sustainability check
    if (conservativeYear3.disposableIncome < 5000 && conservativeYear2.loanStatus.freedUpAmount > 0) {
        warnings.push({
            type: 'POST_LOAN_BUDGET_TIGHT',
            severity: 'MEDIUM',
            message: `Even after loan payoff, disposable income will be only ₹${conservativeYear3.disposableIncome} by Year 3`,
            recommendation: 'Focus on income growth to 12%+ annually for comfortable financial position'
        });
    }

    if (conservativeYear5.disposableIncome < 0) {
        warnings.push({
            type: 'FUTURE_DEFICIT',
            severity: 'CRITICAL',
            message: `Budget becomes unsustainable by Year 5 even with loan payoffs`,
            recommendation: 'URGENT: Target 15%+ annual income growth or aggressive expense management'
        });
    }

    // Opportunity highlighting
    const moderateYear5 = projections.moderate[4];
    if (moderateYear5.disposableIncome > 25000) {
        warnings.push({
            type: 'WEALTH_BUILDING_OPPORTUNITY',
            severity: 'POSITIVE', 
            message: `With 12% income growth, you could have ₹${moderateYear5.disposableIncome}/month for investments by Year 5`,
            recommendation: 'Focus on skill development and career progression for sustainable wealth building'
        });
    }

    // Education cost explosion warning
    const educationYear5 = conservativeYear5.expenses.childrenEducation;
    if (educationYear5 > conservativeYear5.income * 0.15) {
        warnings.push({
            type: 'EDUCATION_INFLATION',
            severity: 'HIGH',
            message: `Children's education will cost ₹${educationYear5}/month by Year 5 (${Math.round(educationYear5/conservativeYear5.income*100)}% of income)`,
            recommendation: 'Start dedicated education fund immediately when loans are paid off'
        });
    }

    return warnings;
};

module.exports = {
    calculateInflationAdjustedPlan,
    generateInflationWarnings,
    INFLATION_RATES,
    INCOME_SCENARIOS
};
