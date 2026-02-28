// Mock for @game/logic — used by Jest to avoid ESM import issues
// Only exports what the users service actually uses.

module.exports = {
  calculateCustomizationPoints: (approvedProjects) => {
    if (!Array.isArray(approvedProjects)) return 0;
    return approvedProjects.length;
  },
};
