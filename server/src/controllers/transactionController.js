import Goal from '../models/Goal.js';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';
import { roundMoney, verifyGoalOwnership } from '../utils/goalAccess.js';

const parsePositiveAmount = (rawAmount, res) => {
  const parsed = Number(rawAmount);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    res.status(400);
    throw new Error('Amount must be a positive number');
  }
  const rounded = roundMoney(parsed);
  if (rounded < 0.01) {
    res.status(400);
    throw new Error('Amount must be at least 0.01');
  }
  return rounded;
};

/**
 * @route   POST /api/goals/:id/deposit
 * @desc    Record a deposit toward a savings goal
 * @access  Private
 */
export const depositToGoal = asyncHandler(async (req, res) => {
  const { amount, note } = req.body;
  const depositAmount = parsePositiveAmount(amount, res);

  if (note !== undefined && typeof note !== 'string') {
    res.status(400);
    throw new Error('Note must be a string');
  }

  await verifyGoalOwnership(req.params.id, req.user._id, res);

  // Atomic increment to avoid lost updates under concurrent deposits
  let updatedGoal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $inc: { currentAmount: depositAmount } },
    { new: true, runValidators: true }
  );

  const normalizedBalance = roundMoney(updatedGoal.currentAmount);
  const nextStatus = normalizedBalance >= updatedGoal.targetAmount ? 'completed' : 'active';

  if (updatedGoal.currentAmount !== normalizedBalance || updatedGoal.status !== nextStatus) {
    updatedGoal.currentAmount = normalizedBalance;
    updatedGoal.status = nextStatus;
    updatedGoal = await updatedGoal.save();
  }

  const transaction = await Transaction.create({
    goal: updatedGoal._id,
    user: req.user._id,
    type: 'deposit',
    amount: depositAmount,
    balanceAfter: updatedGoal.currentAmount,
    note: typeof note === 'string' ? note.trim() : '',
  });

  res.status(201).json({
    success: true,
    data: {
      goal: updatedGoal,
      transaction,
    },
  });
});

/**
 * @route   POST /api/goals/:id/withdraw
 * @desc    Record a simulated withdrawal (server-enforced unlock date and balance checks)
 * @access  Private
 */
export const withdrawFromGoal = asyncHandler(async (req, res) => {
  const { amount, note } = req.body;
  const withdrawAmount = parsePositiveAmount(amount, res);

  if (note !== undefined && typeof note !== 'string') {
    res.status(400);
    throw new Error('Note must be a string');
  }

  const goal = await verifyGoalOwnership(req.params.id, req.user._id, res);

  const now = new Date();
  if (now.getTime() < new Date(goal.unlockDate).getTime()) {
    res.status(403);
    throw new Error(
      `Withdrawals are locked until ${goal.unlockDate.toISOString()}`
    );
  }

  if (goal.currentAmount < withdrawAmount) {
    res.status(400);
    throw new Error('Insufficient goal balance for this withdrawal');
  }

  // Atomic conditional decrement ensures concurrent withdrawals cannot overdraft
  let updatedGoal = await Goal.findOneAndUpdate(
    {
      _id: goal._id,
      user: req.user._id,
      unlockDate: { $lte: now },
      currentAmount: { $gte: withdrawAmount },
    },
    { $inc: { currentAmount: -withdrawAmount } },
    { new: true, runValidators: true }
  );

  if (!updatedGoal) {
    res.status(400);
    throw new Error('Insufficient goal balance for this withdrawal');
  }

  const normalizedBalance = Math.max(0, roundMoney(updatedGoal.currentAmount));
  const nextStatus = normalizedBalance >= updatedGoal.targetAmount ? 'completed' : 'active';

  if (updatedGoal.currentAmount !== normalizedBalance || updatedGoal.status !== nextStatus) {
    updatedGoal.currentAmount = normalizedBalance;
    updatedGoal.status = nextStatus;
    updatedGoal = await updatedGoal.save();
  }

  const transaction = await Transaction.create({
    goal: updatedGoal._id,
    user: req.user._id,
    type: 'withdrawal',
    amount: withdrawAmount,
    balanceAfter: updatedGoal.currentAmount,
    note: typeof note === 'string' ? note.trim() : '',
  });

  res.status(201).json({
    success: true,
    data: {
      goal: updatedGoal,
      transaction,
    },
  });
});

/**
 * @route   GET /api/goals/:id/transactions
 * @desc    Get paginated transaction ledger for a specific goal
 * @access  Private
 */
export const getGoalTransactions = asyncHandler(async (req, res) => {
  await verifyGoalOwnership(req.params.id, req.user._id, res);

  const filter = { goal: req.params.id, user: req.user._id };
  if (req.query.type === 'deposit' || req.query.type === 'withdrawal') {
    filter.type = req.query.type;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: transactions.length,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    data: { transactions },
  });
});

/**
 * @route   GET /api/transactions
 * @desc    Get paginated transaction ledger across all goals for the current user
 * @access  Private
 */
export const getUserTransactions = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type === 'deposit' || req.query.type === 'withdrawal') {
    filter.type = req.query.type;
  }
  if (req.query.goalId) {
    filter.goal = req.query.goalId;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('goal', 'title unlockDate targetAmount status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: transactions.length,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    data: { transactions },
  });
});
