const request = require("supertest");
const express = require("express");
const { analyzeSpending } = require("../controllers/analyzeController");

const app = express();
app.use(express.json());
app.post("/api/analyze", analyzeSpending);

jest.mock("../services/analyzeService", () => ({
  calculateFinancialPlan: jest.fn(() => ({ result: "mocked-plan" }))
}));

describe("Analyze Controller", () => {
  test("should return 400 if income or expenses missing", async () => {
    const res = await request(app).post("/api/analyze").send({ income: 50000 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Income and expenses are required.");
  });

  test("should return financial plan if valid data", async () => {
    const res = await request(app).post("/api/analyze").send({
      income: 80000,
      expenses: { rent: 20000, groceries: 10000 }
    });

    expect(res.status).toBe(200);
    expect(res.body.result).toBe("mocked-plan");
  });
});
