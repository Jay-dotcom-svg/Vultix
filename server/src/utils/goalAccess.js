import Goal from '../models/Goal.js';

export const roundMoney = (value) => Math.round(value * 100) / 100;

/**
 * Fetch a goal by ID and verify ownership by the authenticated user.
 */
export const verifyGoalOwnership = async (goalId, userId, res) => {
  const goal = await Goal.findById(goalId);
  if (!goal) {
    res.status(404);
    throw new Error('Savings goal not found');
  }
  if (goal.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this savings goal');
  }
  return goal;
};
