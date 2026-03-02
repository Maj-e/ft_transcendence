// Mock for @game/logic — used by Jest to avoid ESM import issues
// Only exports what the users service actually uses.

module.exports = {
  calculateCustomizationPoints: (approvedProjects) => {
    if (!Array.isArray(approvedProjects)) return { total: 0, breakdown: {} };
    return { total: approvedProjects.length, breakdown: {} };
  },
};
