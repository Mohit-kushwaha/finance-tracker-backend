
const { calculateTotalExpenses, optimizeExpenses, calculateMonthlyAnalysis } = require("../utils/financialUtils");
const { distributeReductionsHybrid } = require("../utils/hybridOptimizer");
const { generateInflationWarnings, calculateInflationAdjustedPlan } = require("../utils/inflationUtils");
const { buildReductionLimits } = require("../utils/reductionRules");
const calculateFinancialPlan = (income, expenses = {}, loans = [], investments = [], emergencyFund = 0, month = 12) => {
    // Input validation
    if (!income || income <= 0) {
        throw new Error('Invalid income provided');
    }
    
    // Ensure all inputs have default values to prevent errors
    const safeExpenses = { ...expenses };
    const safeLoans = Array.isArray(loans) ? loans : [];
    const safeInvestments = Array.isArray(investments) ? investments : [];

    const totalFixedExpenses = calculateTotalExpenses(safeExpenses);
    
    // Calculate total loan EMIs with null safety
    const totalLoanEMI = safeLoans.reduce((sum, loan) => sum + (loan?.emi || 0), 0);
    
    // Calculate total investment commitments with null safety
    const originalInv = safeInvestments.reduce((sum, inv) => sum + (inv?.invested || 0), 0);
    let totalInvestmentCommitment = safeInvestments.reduce((sum, inv) => sum + (inv?.amount || 0), 0);

    // Deducting expenses, loans, and investments from income
    let remainingBudget = income - (totalFixedExpenses + totalLoanEMI + totalInvestmentCommitment);
    
    // If budget is negative, cancel investment commitments
    if (remainingBudget < 0) {
        totalInvestmentCommitment = 0;
        remainingBudget = income - (totalFixedExpenses + totalLoanEMI); // Recalculate remaining budget
    }

    // FIXED: Single optimization call with proper limits
    const limits = buildReductionLimits(safeExpenses);
    let optimized = { ...safeExpenses };
    let original = { ...safeExpenses };
    let remainingDeficit = 0;

    // Only optimize if budget is negative
    if (remainingBudget < 0) {
        const optimizationResult = distributeReductionsHybrid(safeExpenses, Math.abs(remainingBudget));
        optimized = optimizationResult.optimized;
        remainingDeficit = optimizationResult.remainingDeficit;
        
        // Recalculate remaining budget after optimization
        remainingBudget = income - (calculateTotalExpenses(optimized) + totalLoanEMI + totalInvestmentCommitment);
    }

    // Generate warnings for expense reductions - IMPROVED
    const warnings = [];
    Object.keys(original).forEach(category => {
        const originalAmount = original[category] || 0;
        const optimizedAmount = optimized[category] || 0;
        const reduction = originalAmount - optimizedAmount;
        
        if (reduction > 0) {
            // Find the limit for this category to show floor information
            const limit = limits.find(l => l.name === category);
            const maxReductionAmount = originalAmount * (limit?.maxReduction || 0);
            const actualReductionPercentage = reduction / originalAmount;
            const maxReductionPercentage = limit?.maxReduction || 0;
            
            // Check if we've hit the maximum reduction limit (within 1% tolerance)
            const reachedMaxReduction = actualReductionPercentage >= (maxReductionPercentage - 0.01);
            
            warnings.push(
                `${category} reduced by ₹${Math.round(reduction)} (Original: ₹${Math.round(originalAmount)} → Now: ₹${Math.round(optimizedAmount)})${reachedMaxReduction ? ' [AT MAXIMUM REDUCTION]' : ''}`
            );
        }
    });

    const totalOptimizedExpenses = calculateTotalExpenses(optimized);
    const finalRemainingBudget = income - (totalOptimizedExpenses + totalLoanEMI + totalInvestmentCommitment);

    // Only allocate savings and investments if remainingBudget is positive
    const recommendedSavings = finalRemainingBudget > 0 ? Math.ceil(finalRemainingBudget * 0.7) : 0;
    const recommendedInvestments = finalRemainingBudget > 0 ? Math.round(finalRemainingBudget * 0.3) : 0;

    // Get primary loan safely
    const primaryLoan = safeLoans.length > 0 ? safeLoans[0] : null;

    const monthlyAnalysis = calculateMonthlyAnalysis(
        income,
        optimized,
        totalLoanEMI,
        recommendedSavings,
        recommendedInvestments,
        emergencyFund,
        primaryLoan,
        month
    );

    // Calculate final totals with null safety
    const lastInvestmentProjection = monthlyAnalysis.investmentProjection[monthlyAnalysis.investmentProjection.length - 1] || {};
    const lastSavingsProjection = monthlyAnalysis.savingsProjection[monthlyAnalysis.savingsProjection.length - 1] || {};
    
    // Fixed investment calculation: original investments + projected investment growth
    const finalTotalInvestmentAmount = originalInv + (lastInvestmentProjection.value || 0);
    
    // Fixed emergency fund calculation: initial fund + cumulative savings
    const finalEmergencyFund = emergencyFund + (lastSavingsProjection.cumulative || 0);
    
    const emergencyFundStatus = finalEmergencyFund >= income * 6 ? "Good" : "Needs improvement";

    // Add budget status warning if still over budget
    const budgetStatus = finalRemainingBudget < 0 
        ? `Warning: Budget deficit of ₹${Math.abs(finalRemainingBudget)}. Consider reducing expenses further or restructuring loans.`
        : "Budget balanced";
    const inflationProjections = calculateInflationAdjustedPlan(income, optimized, loans);
    const inflationWarnings = generateInflationWarnings(inflationProjections);
    const sustainabilityAnalysis = {
        currentStatus: inflationProjections.conservative[0].financialHealth,
        year3Outlook: inflationProjections.conservative[2].sustainabilityRating,
        year5Outlook: inflationProjections.conservative[4].sustainabilityRating,
        recommendedIncomeGrowth: inflationProjections.conservative[4].disposableIncome < 5000 ? 
            "15%+ annually (consider job switch)" : "10-12% annually (market average)",
        inflationBuffer: Math.round((calculateTotalExpenses(optimized) * 1.06) - calculateTotalExpenses(optimized))
    };

    return {
        totalIncome: income,
        totalFixedExpenses,
        totalLoanEMI,
        saving: Math.round(finalEmergencyFund),
        initialInv: originalInv,
        totalInvestmentAmount: Math.round(finalTotalInvestmentAmount),
        optimizedExpenses: optimized,
        totalOptimizedExpenses,
        finalRemainingBudget: Math.round(finalRemainingBudget),
        recommendedSavings,
        recommendedInvestments,
        emergencyFundStatus,
        budgetStatus,
        warnings,
        monthlyAnalysis,
        optimizationSummary: {
            deficitToResolve: remainingDeficit || 0,
            totalReduced: calculateTotalExpenses(original) - calculateTotalExpenses(optimized),
            remainingDeficit: remainingDeficit
        },
        inflationAdjustedAnalysis: {
            projections: inflationProjections,
            sustainabilityAnalysis,
            inflationWarnings,
            keyMetrics: {
                currentExpenseRatio: Math.round((calculateTotalExpenses(optimized) / income) * 100),
                year5ExpenseRatio: {
                    conservative: inflationProjections.conservative[4].expenseRatio,
                    moderate: inflationProjections.moderate[4].expenseRatio,
                    optimistic: inflationProjections.optimistic[4].expenseRatio
                },
                inflationImpact: {
                    totalExpenseIncrease5Year: Math.round(
                        inflationProjections.conservative[4].totalExpenses - calculateTotalExpenses(optimized)
                    ),
                    highestInflationCategory: 'childrenEducation', // Hardcoded as it's typically highest
                    educationCostYear5: inflationProjections.conservative[4].expenses.childrenEducation
                }
            }
        }

    };
};

module.exports = { calculateFinancialPlan };
