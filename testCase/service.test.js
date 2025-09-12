const { calculateFinancialPlan } = require("../services/analyzeService");

describe("Financial Service", () => {
  test("should return valid financial plan with positive budget", () => {
    const plan = calculateFinancialPlan(
      80000,
      { rent: 20000, groceries: 10000, utilities: 5000 },
      [{ emi: 5000, tenure: 12, amount: 60000 }],
      [{ invested: 10000, amount: 5000 }],
      20000,
      6
    );

    expect(plan.totalIncome).toBe(80000);
    expect(plan.totalFixedExpenses).toBeGreaterThan(0);
    expect(plan.monthlyAnalysis).toHaveProperty("savingsProjection");
  });

  test("should cancel investments if budget is negative", () => {
    const plan = calculateFinancialPlan(
      20000,
      { rent: 15000, groceries: 10000 },
      [{ emi: 10000, tenure: 6, amount: 60000 }],
      [{ invested: 5000, amount: 5000 }],
      1000,
      6
    );

    expect(plan.recommendedInvestments).toBe(0);
    expect(plan.warnings.length).toBeGreaterThanOrEqual(0);
  });
});
