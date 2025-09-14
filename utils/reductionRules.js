const buildReductionLimits = (expenses) => {
  // Handle case where expenses might be wrapped in an optimized property
  const actualExpenses = expenses?.optimized || expenses || {};
  
  console.log("Building limits for expenses:", actualExpenses);
  
  return [
      { 
          name: "rent", 
          floor: Math.max(0, (actualExpenses.rent || 0) * 0.7), 
          maxReduction: 0.3 
      },
      { 
          name: "groceries", 
          floor: Math.max(0, (actualExpenses.groceries || 0) * 0.6), 
          maxReduction: 0.4 
      },
      { 
          name: "utilities", 
          floor: Math.max(0, (actualExpenses.utilities || 0) * 0.5), 
          maxReduction: 0.5 
      },
      { 
          name: "transport", 
          floor: Math.max(0, (actualExpenses.transport || 0) * 0.5), 
          maxReduction: 0.5 
      },
      { 
          name: "childrenEducation", 
          floor: Math.max(0, (actualExpenses.childrenEducation || 0) * 0.8), 
          maxReduction: 0.2 
      },
      { 
          name: "medicalExpenses", 
          floor: Math.max(0, (actualExpenses.medicalExpenses || 0) * 0.9), 
          maxReduction: 0.1 
      },
      { 
          name: "entertainment", 
          floor: 0, 
          maxReduction: 1.0 
      },
      { 
          name: "miscellaneous", 
          floor: 0, 
          maxReduction: 1.0 
      },
      { 
          name: "parentsSupport", 
          floor: Math.max(0, (actualExpenses.parentsSupport || 0) * 0.5), 
          maxReduction: 0.5 
      }
  ];
};

module.exports = { buildReductionLimits };
