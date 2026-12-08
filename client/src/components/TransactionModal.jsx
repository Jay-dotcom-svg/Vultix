import { useEffect, useState } from 'react';
import {
  X,
  Lock,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { goalsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';

const TransactionModal = ({ isOpen, mode = 'deposit', goal, currency = 'USD', onClose, onComplete }) => {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setAmount('');
    setNote('');
    setError('');
  }, [isOpen, mode, goal?._id]);

  if (!isOpen || !goal) return null;

  const isDeposit = mode === 'deposit';
  const isLockedWithdrawal = !isDeposit && !goal.isUnlocked;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isLockedWithdrawal) {
      setError(`Withdrawals are locked until ${formatDate(goal.unlockDate)}.`);
      return;
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0.01) {
      setError('Please enter a valid amount of at least 0.01.');
      return;
    }

    if (!isDeposit && parsedAmount > goal.currentAmount) {
      setError('Withdrawal amount exceeds current goal balance.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { amount: parsedAmount, note: note.trim() };
      const result = isDeposit
        ? await goalsAPI.deposit(goal._id, payload)
        : await goalsAPI.withdraw(goal._id, payload);
      onComplete(result);
      onClose();
    } catch (err) {
      setError(err.message || 'Transaction failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isDeposit
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              }`}
            >
              {isDeposit ? (
                <ArrowDownLeft className="h-4 w-4" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isDeposit ? 'Log Deposit' : 'Simulated Withdrawal'}
              </h2>
              <p className="text-xs text-slate-400 truncate max-w-[230px]">{goal.title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">Current Balance</span>
          <span className="font-mono font-semibold text-white">
            {formatCurrency(goal.currentAmount, currency)}
          </span>
        </div>

        {isLockedWithdrawal && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-200">
            <Lock className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <span>
              This vault is time-locked until <strong>{formatDate(goal.unlockDate)}</strong>.
              Withdrawals are blocked by the server until then.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tx-amount" className="text-xs font-medium text-slate-300">
                Amount ({currency})
              </label>
              {!isDeposit && goal.isUnlocked && goal.currentAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(String(goal.currentAmount))}
                  className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                >
                  Max ({formatCurrency(goal.currentAmount, currency)})
                </button>
              )}
            </div>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              disabled={isLockedWithdrawal}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50.00"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="tx-note" className="block text-xs font-medium text-slate-300 mb-1.5">
              Note <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={250}
              disabled={isLockedWithdrawal}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isDeposit ? 'e.g. Monthly contribution' : 'e.g. Goal payout simulation'}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isLockedWithdrawal}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isDeposit
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isDeposit ? 'Confirm Deposit' : 'Simulate Withdrawal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
