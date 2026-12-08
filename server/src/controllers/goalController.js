import Goal from '../models/Goal.js';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';
import { roundMoney, verifyGoalOwnership } from '../utils/goalAccess.js';

/**
 * @route   POST /api/goals
 * @desc    Create a new savings goal with an immutable future unlockDate
 * @access  Private
 */
export const createGoal = asyncHandler(async (req, res) => {
  const { title, description, targetAmount, unlockDate, category } = req.body;

  if (typeof title !== 'string' || !title.trim()) {
    res.status(400);
    throw new Error('Please provide a valid goal title');
  }

  const parsedTarget = Number(targetAmount);
  if (!Number.isFinite(parsedTarget) || parsedTarget < 1) {
    res.status(400);
    throw new Error('Target amount must be a number of at least 1');
  }

  if (!unlockDate) {
    res.status(400);
    throw new Error('Unlock date is required');
  }

  const parsedUnlockDate = new Date(unlockDate);
  if (Number.isNaN(parsedUnlockDate.getTime())) {
    res.status(400);
    throw new Error('Please provide a valid unlock date');
  }

  if (parsedUnlockDate.getTime() <= Date.now()) {
    res.status(400);
    throw new Error('Unlock date must be set in the future');
  }

  const goal = await Goal.create({
    user: req.user._id,
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    targetAmount: roundMoney(parsedTarget),
    unlockDate: parsedUnlockDate,
    ...(typeof category === 'string' && category.trim() && { category: category.trim() }),
  });

  res.status(201).json({
    success: true,
    data: { goal },
  });
});

/**
 * @route   GET /api/goals
 * @desc    List all savings goals for the authenticated user with summary metrics
 * @access  Private
 */
export const getGoals = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };

  if (req.query.status === 'active' || req.query.status === 'completed') {
    filter.status = req.query.status;
  }

  let goals = await Goal.find(filter).sort({ createdAt: -1 });

  if (req.query.unlocked === 'true') {
    goals = goals.filter((goal) => goal.isUnlocked);
  } else if (req.query.unlocked === 'false') {
    goals = goals.filter((goal) => !goal.isUnlocked);
  }

  const summary = goals.reduce(
    (acc, goal) => {
      acc.totalSaved = roundMoney(acc.totalSaved + goal.currentAmount);
      acc.totalTarget = roundMoney(acc.totalTarget + goal.targetAmount);
      if (goal.isUnlocked) acc.unlockedCount += 1;
      if (goal.status === 'completed') acc.completedCount += 1;
      return acc;
    },
    {
      goalCount: goals.length,
      unlockedCount: 0,
      completedCount: 0,
      totalSaved: 0,
      totalTarget: 0,
    }
  );

  res.status(200).json({
    success: true,
    count: goals.length,
    summary,
    data: { goals },
  });
});

/**
 * @route   GET /api/goals/:id
 * @desc    Get single savings goal and its recent transactions
 * @access  Private
 */
export const getGoalById = asyncHandler(async (req, res) => {
  const goal = await verifyGoalOwnership(req.params.id, req.user._id, res);

  const transactions = await Transaction.find({
    goal: goal._id,
    user: req.user._id,
  })
    .sort({ createdAt: -1 })
    .limit(20);

  res.status(200).json({
    success: true,
    data: { goal, transactions },
  });
});

/**
 * @route   PATCH /api/goals/:id
 * @desc    Update allowed goal metadata (unlockDate and direct balance edits are blocked)
 * @access  Private
 */
export const updateGoal = asyncHandler(async (req, res) => {
  const goal = await verifyGoalOwnership(req.params.id, req.user._id, res);

  if (req.body.unlockDate !== undefined) {
    res.status(403);
    throw new Error('Unlock date is immutable and cannot be modified once created');
  }

  if (req.body.currentAmount !== undefined) {
    res.status(400);
    throw new Error('Goal balance cannot be edited directly; use deposit or withdrawal endpoints');
  }

  const { title, description, targetAmount, category } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      res.status(400);
      throw new Error('Goal title must be a non-empty string');
    }
    goal.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      res.status(400);
      throw new Error('Description must be a string');
    }
    goal.description = description.trim();
  }

  if (category !== undefined) {
    if (typeof category !== 'string' || !category.trim()) {
      res.status(400);
      throw new Error('Category must be a non-empty string');
    }
    goal.category = category.trim();
  }

  if (targetAmount !== undefined) {
    const parsedTarget = Number(targetAmount);
    if (!Number.isFinite(parsedTarget) || parsedTarget < 1) {
      res.status(400);
      throw new Error('Target amount must be a number of at least 1');
    }
    goal.targetAmount = roundMoney(parsedTarget);
  }

  goal.status = goal.currentAmount >= goal.targetAmount ? 'completed' : 'active';

  const updatedGoal = await goal.save();

  res.status(200).json({
    success: true,
    data: { goal: updatedGoal },
  });
});

/**
 * @route   DELETE /api/goals/:id
 * @desc    Delete a goal (blocked if locked with a non-zero balance)
 * @access  Private
 */
export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await verifyGoalOwnership(req.params.id, req.user._id, res);

  if (goal.currentAmount > 0 && !goal.isUnlocked) {
    res.status(403);
    throw new Error(
      `Cannot delete a locked goal with a remaining balance until ${goal.unlockDate.toISOString()}`
    );
  }

  await Transaction.deleteMany({ goal: goal._id, user: req.user._id });
  await goal.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Savings goal and its transaction history deleted',
    data: { id: req.params.id },
  });
});
