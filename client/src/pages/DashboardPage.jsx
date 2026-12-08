import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PiggyBank,
  Target,
  Lock,
  Unlock,
  Search,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  Plus,
  Pencil,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import GoalFormModal from '../components/GoalFormModal';
import TransactionModal from '../components/TransactionModal';
import { useAuth } from '../context/AuthContext';
import { goalsAPI, transactionsAPI } from '../services/api';
import { formatCurrency, formatDate, formatUnlockStatus } from '../utils/formatters';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'locked', label: 'Locked' },
  { id: 'unlocked', label: 'Unlocked' },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';

  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({
    goalCount: 0,
    unlockedCount: 0,
    completedCount: 0,
    totalSaved: 0,
    totalTarget: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Stage 6 Modal States
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [txModalState, setTxModalState] = useState({ open: false, mode: 'deposit', goal: null });

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [goalsRes, txRes] = await Promise.all([
        goalsAPI.getAll(),
        transactionsAPI.getAll({ limit: 5 }),
      ]);
      setGoals(goalsRes.data?.goals || []);
      if (goalsRes.summary) {
        setSummary(goalsRes.summary);
      }
      setRecentTransactions(txRes.data?.transactions || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]);

  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return goals.filter((goal) => {
      if (activeFilter === 'active' && goal.status !== 'active') return false;
      if (activeFilter === 'completed' && goal.status !== 'completed') return false;
      if (activeFilter === 'locked' && goal.isUnlocked) return false;
      if (activeFilter === 'unlocked' && !goal.isUnlocked) return false;

      if (q) {
        const matchTitle = goal.title?.toLowerCase().includes(q);
        const matchCategory = goal.category?.toLowerCase().includes(q);
        const matchDesc = goal.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchCategory && !matchDesc) return false;
      }
      return true;
    });
  }, [goals, activeFilter, searchQuery]);

  const overallProgress =
    summary.totalTarget > 0
      ? Math.min(100, Math.round((summary.totalSaved / summary.totalTarget) * 100))
      : 0;

  const openCreateModal = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const openTxModal = (mode, goal) => {
    setTxModalState({ open: true, mode, goal });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 space-y-8">
        {/* Top Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {user?.name?.split(' ')[0] || 'Saver'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Create vaults, log deposits, and monitor unlock dates with server-enforced locks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Goal
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between text-slate-400 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Total Saved</span>
              <PiggyBank className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {formatCurrency(summary.totalSaved, currency)}
            </div>
            <div className="mt-1 text-xs text-slate-400">{overallProgress}% of overall target</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between text-slate-400 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Total Target</span>
              <Target className="h-4 w-4 text-teal-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {formatCurrency(summary.totalTarget, currency)}
            </div>
            <div className="mt-1 text-xs text-slate-400">Across {summary.goalCount} vaults</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between text-slate-400 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Total Vaults</span>
              <Layers className="h-4 w-4 text-sky-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{summary.goalCount}</div>
            <div className="mt-1 text-xs text-slate-400">
              {summary.completedCount} target{summary.completedCount === 1 ? '' : 's'} reached
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between text-slate-400 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Unlocked</span>
              <Unlock className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{summary.unlockedCount}</div>
            <div className="mt-1 text-xs text-slate-400">
              {Math.max(0, summary.goalCount - summary.unlockedCount)} currently time-locked
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Goals Section */}
          <section className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-1">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      activeFilter === tab.id
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search vaults..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
              </div>
            ) : filteredGoals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center space-y-3">
                <PiggyBank className="mx-auto h-8 w-8 text-slate-600" />
                <h3 className="text-sm font-semibold text-slate-200">
                  {goals.length === 0
                    ? 'No savings vaults yet'
                    : 'No vaults match the selected filter'}
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  {goals.length === 0
                    ? 'Create your first time-locked savings goal to start logging deposits.'
                    : 'Try switching filter tabs or clearing your search query.'}
                </p>
                {goals.length === 0 && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Create First Goal
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredGoals.map((goal) => {
                  const pct = Math.min(100, Math.round(goal.progressPercentage || 0));
                  return (
                    <article
                      key={goal._id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-300 mb-1.5">
                              {goal.category || 'general'}
                            </span>
                            <Link
                              to={`/goals/${goal._id}`}
                              className="block text-base font-bold text-white leading-snug hover:text-emerald-400 transition truncate"
                            >
                              {goal.title}
                            </Link>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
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
                        </div>

                        {goal.description && (
                          <p className="text-xs text-slate-400 line-clamp-2">{goal.description}</p>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between">
                          <span className="text-lg font-bold font-mono text-white">
                            {formatCurrency(goal.currentAmount, currency)}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            / {formatCurrency(goal.targetAmount, currency)}
                          </span>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
                            {formatUnlockStatus(goal.unlockDate)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-slate-300">
                            {goal.status === 'completed' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            {pct}%
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-500">
                          Unlock date: {formatDate(goal.unlockDate)}
                        </div>

                        {/* Quick Actions */}
                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => openTxModal('deposit', goal)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                          >
                            <ArrowDownLeft className="h-3 w-3" />
                            Deposit
                          </button>

                          <button
                            type="button"
                            onClick={() => openTxModal('withdraw', goal)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                              goal.isUnlocked
                                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            {goal.isUnlocked ? (
                              <ArrowUpRight className="h-3 w-3" />
                            ) : (
                              <Lock className="h-3 w-3 text-amber-400" />
                            )}
                            Withdraw
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(goal)}
                            aria-label={`Edit ${goal.title}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>

                          <Link
                            to={`/goals/${goal._id}`}
                            className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-emerald-400 transition"
                          >
                            Details
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Ledger Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Recent Activity
                </h2>
                <Link
                  to="/transactions"
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition"
                >
                  Full ledger
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {loading ? (
                <div className="py-8 flex justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                </div>
              ) : recentTransactions.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  No deposits or withdrawals recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-800/80">
                  {recentTransactions.map((tx) => {
                    const isDeposit = tx.type === 'deposit';
                    return (
                      <li
                        key={tx._id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isDeposit
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {isDeposit ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            {tx.goal?._id ? (
                              <Link
                                to={`/goals/${tx.goal._id}`}
                                className="block truncate text-xs font-semibold text-white hover:text-emerald-400"
                              >
                                {tx.goal.title}
                              </Link>
                            ) : (
                              <div className="truncate text-xs font-semibold text-white">
                                Savings Goal
                              </div>
                            )}
                            <div className="text-[11px] text-slate-500">
                              {formatDate(tx.createdAt)}
                            </div>
                          </div>
                        </div>

                        <div
                          className={`text-xs font-mono font-semibold shrink-0 ${
                            isDeposit ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {isDeposit ? '+' : '-'}
                          {formatCurrency(tx.amount, currency)}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>

      <GoalFormModal
        isOpen={goalModalOpen}
        initialGoal={editingGoal}
        onClose={() => setGoalModalOpen(false)}
        onSaved={() => fetchDashboardData(true)}
      />

      <TransactionModal
        isOpen={txModalState.open}
        mode={txModalState.mode}
        goal={txModalState.goal}
        currency={currency}
        onClose={() => setTxModalState((prev) => ({ ...prev, open: false }))}
        onComplete={() => fetchDashboardData(true)}
      />
    </div>
  );
};

export default DashboardPage;
