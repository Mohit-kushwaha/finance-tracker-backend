const { buildReductionLimits } = require("./reductionRules");

const reductionPriority = [
  "entertainment",
  "miscellaneous", 
  "transport",
  "groceries",
  "utilities",
  "parentsSupport",
  "childrenEducation",
  "medicalExpenses",
  "rent"
];

const distributeReductionsHybrid = (expenses, deficit) => {
    const limits = buildReductionLimits(expenses);
    const optimized = { ...expenses };
    let remainingDeficit = deficit;

    console.log("Initial deficit:", deficit);
    console.log("Reduction limits:", limits);

    // Phase 1: Priority-based cuts - FIXED
    for (const category of reductionPriority) {
        if (remainingDeficit <= 0) break;

        const limit = limits.find(c => c.name === category);
        if (!limit || !optimized[category]) continue;

        const current = optimized[category];
        const minAllowed = limit.floor;
        const maxReductionAmount = (expenses[category] || 0) * limit.maxReduction;
        
        // Calculate how much we can actually cut
        const availableToCut = Math.min(
            current - minAllowed,  // Don't go below floor
            maxReductionAmount,    // Don't exceed max reduction percentage
            remainingDeficit       // Don't cut more than needed
        );

        if (availableToCut > 0) {
            optimized[category] = current - availableToCut;
            remainingDeficit -= availableToCut;
            console.log(`${category}: cut ${availableToCut}, now ${optimized[category]} (floor: ${minAllowed})`);
        }
    }

    // Phase 2: Proportional distribution if still needed - IMPROVED
    if (remainingDeficit > 0) {
        const availableCategories = limits.map(limit => {
            const current = optimized[limit.name] || 0;
            const original = expenses[limit.name] || 0;
            const alreadyCut = original - current;
            const maxTotalCut = original * limit.maxReduction;
            const remainingCutCapacity = maxTotalCut - alreadyCut;
            const headroom = current - limit.floor;
            
            return {
                name: limit.name,
                headroom: Math.max(0, headroom),
                remainingCapacity: Math.max(0, remainingCutCapacity),
                availableToCut: Math.min(headroom, remainingCutCapacity)
            };
        }).filter(cat => cat.availableToCut > 0);

        const totalAvailable = availableCategories.reduce((sum, cat) => sum + cat.availableToCut, 0);
        
        if (totalAvailable > 0) {
            for (const category of availableCategories) {
                if (remainingDeficit <= 0) break;

                const proportionalCut = (category.availableToCut / totalAvailable) * remainingDeficit;
                const actualCut = Math.min(proportionalCut, category.availableToCut, remainingDeficit);
                
                if (actualCut > 0) {
                    optimized[category.name] -= actualCut;
                    remainingDeficit -= actualCut;
                    console.log(`Proportional ${category.name}: cut ${actualCut}, now ${optimized[category.name]}`);
                }
            }
        }
    }

    console.log("Final optimized expenses:", optimized);
    console.log("Remaining deficit:", remainingDeficit);
    
    return { optimized, remainingDeficit };
};

module.exports = { distributeReductionsHybrid };

