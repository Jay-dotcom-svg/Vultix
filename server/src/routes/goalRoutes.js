import express from 'express';
import {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
} from '../controllers/goalController.js';
import {
  depositToGoal,
  withdrawFromGoal,
  getGoalTransactions,
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getGoals).post(createGoal);

router
  .route('/:id')
  .get(getGoalById)
  .patch(updateGoal)
  .put(updateGoal)
  .delete(deleteGoal);

router.post('/:id/deposit', depositToGoal);
router.post('/:id/withdraw', withdrawFromGoal);
router.get('/:id/transactions', getGoalTransactions);

export default router;
