const { calculateTotalExpenses, optimizeExpenses, calculateMonthlyAnalysis } = require("../utils/financialUtils");

describe("Finance Utils", () => {
  test("calculateTotalExpenses should sum up all expenses", () => {
    const expenses = { rent: 1000, groceries: 500, utilities: 200 };
    expect(calculateTotalExpenses(expenses)).toBe(1700);
  });

  test("optimizeExpenses should reduce expenses to balance budget", () => {
    const expenses = { rent: 5000, groceries: 3000, entertainment: 2000 };
    const { optimized } = optimizeExpenses(expenses, -2000);

    expect(optimized.entertainment).toBeLessThan(expenses.entertainment);
    expect(optimized.rent).toBe(expenses.rent); // not reduced first
  });

  test("calculateMonthlyAnalysis should project savings and investments", () => {
    const result = calculateMonthlyAnalysis(
      50000,
      { rent: 15000, groceries: 10000 },
      5000,
      5000,
      2000,
      10000,
      { emi: 5000, tenure: 12, amount: 60000 },
      6
    );

    expect(result.monthlyNetIncome).toBeGreaterThan(0);
    expect(result.savingsProjection.length).toBe(6);
    expect(result.investmentProjection[0]).toHaveProperty("value");
  });
});
