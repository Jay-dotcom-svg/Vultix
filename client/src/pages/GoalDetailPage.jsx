import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Unlock,
  CalendarClock,
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import GoalFormModal from '../components/GoalFormModal';
import TransactionModal from '../components/TransactionModal';
import { useAuth } from '../context/AuthContext';
import { goalsAPI } from '../services/api';
import { formatCurrency, formatDate, formatUnlockStatus } from '../utils/formatters';

const GoalDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currency = user?.currency || 'USD';

  const [goal, setGoal] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [txPage, setTxPage] = useState(1);
  const [txPages, setTxPages] = useState(1);
  const [txTotal, setTxTotal] = useState(0);
  const [txFilter, setTxFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [txModalMode, setTxModalMode] = useState(null);

  const loadGoalAndLedger = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const txParams = { page: txPage, limit: 10 };
      if (txFilter === 'deposit' || txFilter === 'withdrawal') {
        txParams.type = txFilter;
      }

      const [goalData, ledgerRes] = await Promise.all([
        goalsAPI.getById(id),
        goalsAPI.getTransactions(id, txParams),
      ]);

      setGoal(goalData.goal);
      setTransactions(ledgerRes.data?.transactions || []);
      setTxPages(ledgerRes.pages || 1);
      setTxTotal(ledgerRes.total || 0);
    } catch (err) {
      setError(err.message || 'Could not load savings goal.');
    } finally {
      setLoading(false);
    }
  }, [id, txPage, txFilter]);

  useEffect(() => {
    loadGoalAndLedger();
  }, [loadGoalAndLedger]);

  const handleDelete = async () => {
    if (!goal) return;
    setActionError('');

    if (goal.currentAmount > 0 && !goal.isUnlocked) {
      setActionError(
        `Cannot delete a locked goal with a remaining balance until ${formatDate(goal.unlockDate)}.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Delete "${goal.title}" and its transaction history? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await goalsAPI.remove(goal._id);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setActionError(err.message || 'Could not delete goal.');
    } finally {
      setDeleting(false);
    }
  };

  const pct = goal ? Math.min(100, Math.round(goal.progressPercentage || 0)) : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-20">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          goal && (
            <>
              {/* Goal Overview Card */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-300">
                        {goal.category || 'general'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                          goal.isUnlocked
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        }`}
                      >
                        {goal.isUnlocked ? (
                          <>
                            <Unlock className="h-3 w-3" />
                            Unlocked
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" />
                            Locked
                          </>
                        )}
                      </span>
                      {goal.status === 'completed' && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Target Reached
                        </span>
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-white">{goal.title}</h1>
                    {goal.description && (
                      <p className="text-sm text-slate-400 max-w-2xl">{goal.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-60 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>

                {actionError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                    <span>{actionError}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-3xl font-bold font-mono text-white">
                        {formatCurrency(goal.currentAmount, currency)}
                      </span>
                      <span className="ml-2 text-sm font-mono text-slate-400">
                        of {formatCurrency(goal.targetAmount, currency)}
                      </span>
                    </div>
                    <span className="text-sm font-mono font-semibold text-emerald-400">{pct}%</span>
                  </div>

                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="h-4 w-4 text-slate-500" />
                      {formatUnlockStatus(goal.unlockDate)} · Immutable date:{' '}
                      <strong className="text-slate-200">{formatDate(goal.unlockDate)}</strong>
                    </span>
                    <span className="font-mono">
                      Remaining:{' '}
                      {formatCurrency(Math.max(0, goal.targetAmount - goal.currentAmount), currency)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setTxModalMode('deposit')}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                  >
                    <ArrowDownLeft className="h-4 w-4" />
                    Log Deposit
                  </button>

                  <button
                    type="button"
                    onClick={() => setTxModalMode('withdraw')}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      goal.isUnlocked
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'border border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {goal.isUnlocked ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-amber-400" />
                    )}
                    Simulate Withdrawal
                  </button>
                </div>
              </section>

              {/* Per-Goal Ledger */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">Goal Transaction Ledger</h2>
                    <p className="text-xs text-slate-400">{txTotal} recorded entries</p>
                  </div>

                  <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 self-start">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'deposit', label: 'Deposits' },
                      { id: 'withdrawal', label: 'Withdrawals' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setTxFilter(tab.id);
                          setTxPage(1);
                        }}
                        className={`rounded-lg px-3 py-1 text-xs font-medium transition cursor-pointer ${
                          txFilter === tab.id
                            ? 'bg-emerald-500 text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {transactions.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    No transactions found for this filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                        <tr>
                          <th className="py-3 pr-4">Type</th>
                          <th className="py-3 pr-4">Amount</th>
                          <th className="py-3 pr-4">Balance After</th>
                          <th className="py-3 pr-4">Note</th>
                          <th className="py-3 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {transactions.map((tx) => {
                          const isDeposit = tx.type === 'deposit';
                          return (
                            <tr key={tx._id} className="hover:bg-slate-800/30">
                              <td className="py-3 pr-4">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize ${
                                    isDeposit
                                      ? 'bg-emerald-500/15 text-emerald-300'
                                      : 'bg-amber-500/15 text-amber-300'
                                  }`}
                                >
                                  {isDeposit ? (
                                    <ArrowDownLeft className="h-3 w-3" />
                                  ) : (
                                    <ArrowUpRight className="h-3 w-3" />
                                  )}
                                  {tx.type}
                                </span>
                              </td>
                              <td
                                className={`py-3 pr-4 font-mono font-semibold ${
                                  isDeposit ? 'text-emerald-400' : 'text-amber-300'
                                }`}
                              >
                                {isDeposit ? '+' : '-'}
                                {formatCurrency(tx.amount, currency)}
                              </td>
                              <td className="py-3 pr-4 font-mono text-slate-200">
                                {formatCurrency(tx.balanceAfter, currency)}
                              </td>
                              <td className="py-3 pr-4 text-slate-400 max-w-xs truncate">
                                {tx.note || '—'}
                              </td>
                              <td className="py-3 text-right text-slate-400 whitespace-nowrap">
                                {formatDate(tx.createdAt)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {txPages > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
                    <span>
                      Page {txPage} of {txPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={txPage <= 1}
                        onClick={() => setTxPage((p) => p - 1)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={txPage >= txPages}
                        onClick={() => setTxPage((p) => p + 1)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )
        )}
      </main>

      <GoalFormModal
        isOpen={editOpen}
        initialGoal={goal}
        onClose={() => setEditOpen(false)}
        onSaved={() => loadGoalAndLedger()}
      />

      <TransactionModal
        isOpen={Boolean(txModalMode)}
        mode={txModalMode || 'deposit'}
        goal={goal}
        currency={currency}
        onClose={() => setTxModalMode(null)}
        onComplete={() => loadGoalAndLedger()}
      />
    </div>
  );
};

export default GoalDetailPage;
