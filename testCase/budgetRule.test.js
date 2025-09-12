const { MIN_SPENDING, INCOME_BRACKETS, REGIONAL_ADJUSTMENTS, SPECIAL_RULES } = require("../constants/budgetRules");

describe("Budget Rules", () => {
  test("MIN_SPENDING should contain mandatory categories", () => {
    expect(MIN_SPENDING).toHaveProperty("GROCERIES", 1500);
    expect(MIN_SPENDING).toHaveProperty("HEALTHCARE", 500);
  });

  test("Income brackets should be ordered by maxIncome", () => {
    const sorted = [...INCOME_BRACKETS].sort((a, b) => a.maxIncome - b.maxIncome);
    expect(INCOME_BRACKETS).toEqual(sorted);
  });

  test("Regional adjustments should override correct categories", () => {
    expect(REGIONAL_ADJUSTMENTS.MUMBAI.RENT).toBe(10);
    expect(REGIONAL_ADJUSTMENTS.BANGALORE.TRANSPORT).toBe(5);
  });

  test("SPECIAL_RULES should cap EMI at 30%", () => {
    expect(SPECIAL_RULES.EMI.maxPercentage).toBe(30);
  });
});
