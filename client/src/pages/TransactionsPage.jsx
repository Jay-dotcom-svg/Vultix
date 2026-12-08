import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  ReceiptText,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { goalsAPI, transactionsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';

const TransactionsPage = () => {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';

  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [goalFilter, setGoalFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    goalsAPI
      .getAll()
      .then((res) => setGoals(res.data?.goals || []))
      .catch(() => {});
  }, []);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 15 };
      if (typeFilter === 'deposit' || typeFilter === 'withdrawal') {
        params.type = typeFilter;
      }
      if (goalFilter) {
        params.goalId = goalFilter;
      }

      const res = await transactionsAPI.getAll(params);
      setTransactions(res.data?.transactions || []);
      setPages(res.pages || 1);
      setTotal(res.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load transaction ledger.');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, goalFilter]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Transaction Ledger</h1>
            <p className="mt-1 text-sm text-slate-400">
              Complete audit log across all your vaults ({total} total entries)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by goal"
              value={goalFilter}
              onChange={(e) => {
                setGoalFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Vaults</option>
              {goals.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.title}
                </option>
              ))}
            </select>

            <div className="flex gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'deposit', label: 'Deposits' },
                { id: 'withdrawal', label: 'Withdrawals' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tab.id);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    typeFilter === tab.id
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <ReceiptText className="mx-auto h-8 w-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">No transactions recorded yet</p>
              <p className="text-xs text-slate-500">
                Log a deposit from your dashboard to see entries appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 pr-4">Vault</th>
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
                        <td className="py-3.5 pr-4 font-semibold text-white">
                          {tx.goal?._id ? (
                            <Link
                              to={`/goals/${tx.goal._id}`}
                              className="hover:text-emerald-400 transition"
                            >
                              {tx.goal.title}
                            </Link>
                          ) : (
                            'Deleted Vault'
                          )}
                        </td>
                        <td className="py-3.5 pr-4">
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
                          className={`py-3.5 pr-4 font-mono font-semibold ${
                            isDeposit ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {isDeposit ? '+' : '-'}
                          {formatCurrency(tx.amount, currency)}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-slate-200">
                          {formatCurrency(tx.balanceAfter, currency)}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-400 max-w-xs truncate">
                          {tx.note || '—'}
                        </td>
                        <td className="py-3.5 text-right text-slate-400 whitespace-nowrap">
                          {formatDate(tx.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
              <span>
                Page {page} of {pages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default TransactionsPage;
