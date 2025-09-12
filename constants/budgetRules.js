// =============================================
// (A) MINIMUM ABSOLUTE SPENDS (Non-negotiable)
// =============================================
const MIN_SPENDING = {
    GROCERIES: 1500,
    HEALTHCARE: 500,
    TRANSPORT: 1000,
    UTILITIES: 800,
};

// =============================================
// (B) INCOME BRACKETS & CATEGORY LIMITS (% of income)
// =============================================
const INCOME_BRACKETS = [
    { label: "Very Low Income", maxIncome: 15000, limits: { GROCERIES: 40, RENT: 30, HEALTHCARE: 10, TRANSPORT: 10, UTILITIES: 10, SAVINGS: 0 } },
    { label: "Low Income", maxIncome: 30000, limits: { GROCERIES: 30, RENT: 25, HEALTHCARE: 8, TRANSPORT: 12, UTILITIES: 8, SAVINGS: 5 } },
    { label: "Lower-Middle Income", maxIncome: 50000, limits: { GROCERIES: 25, RENT: 20, HEALTHCARE: 7, TRANSPORT: 10, UTILITIES: 7, SAVINGS: 10, ENTERTAINMENT: 5 } },
    { label: "Middle Income", maxIncome: 75000, limits: { GROCERIES: 20, RENT: 18, HEALTHCARE: 6, TRANSPORT: 8, UTILITIES: 6, SAVINGS: 15, ENTERTAINMENT: 8 } },
    { label: "Upper-Middle Income", maxIncome: 100000, limits: { GROCERIES: 15, RENT: 15, HEALTHCARE: 5, TRANSPORT: 7, UTILITIES: 5, SAVINGS: 20, ENTERTAINMENT: 10, INVESTMENTS: 10 } },
    { label: "Upper Income", maxIncome: 200000, limits: { GROCERIES: 12, RENT: 12, HEALTHCARE: 4, TRANSPORT: 6, UTILITIES: 4, SAVINGS: 25, ENTERTAINMENT: 12, INVESTMENTS: 15 } },
    { label: "High Income", maxIncome: 500000, limits: { GROCERIES: 8, RENT: 10, HEALTHCARE: 3, TRANSPORT: 5, UTILITIES: 3, SAVINGS: 30, ENTERTAINMENT: 15, INVESTMENTS: 20 } },
    { label: "HNI", maxIncome: Infinity, limits: { GROCERIES: 5, RENT: 8, HEALTHCARE: 2, TRANSPORT: 4, UTILITIES: 2, SAVINGS: 35, ENTERTAINMENT: 20, INVESTMENTS: 25 } },
];

// =============================================
// (C) REGIONAL OVERRIDES (e.g., Mumbai rents)
// =============================================
const REGIONAL_ADJUSTMENTS = {
    MUMBAI: { RENT: +10 },
    BANGALORE: { TRANSPORT: +5 },
    DELHI: { HEALTHCARE: +3 },
};

// =============================================
// (D) SPECIAL RULES (e.g., EMIs, education)
// =============================================
const SPECIAL_RULES = {
    EMI: { maxPercentage: 30 },
    EDUCATION: { minPercentage: 5 },
};

module.exports = {
    MIN_SPENDING,
    INCOME_BRACKETS,
    REGIONAL_ADJUSTMENTS,
    SPECIAL_RULES,
};
