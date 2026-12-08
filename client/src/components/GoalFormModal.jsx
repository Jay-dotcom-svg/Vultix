import { useEffect, useState } from 'react';
import { X, Lock, AlertCircle, Loader2, CalendarClock } from 'lucide-react';
import { goalsAPI } from '../services/api';
import { formatDate } from '../utils/formatters';

const CATEGORIES = ['general', 'travel', 'emergency', 'tech', 'education', 'group'];

const getTomorrowDateInput = () => {
  const tomorrow = new Date(Date.now() + 86400000);
  return tomorrow.toISOString().split('T')[0];
};

const GoalFormModal = ({ isOpen, onClose, onSaved, initialGoal = null }) => {
  const isEditing = Boolean(initialGoal);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [targetAmount, setTargetAmount] = useState('');
  const [unlockDate, setUnlockDate] = useState(getTomorrowDateInput);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialGoal) {
      setTitle(initialGoal.title || '');
      setDescription(initialGoal.description || '');
      setCategory(initialGoal.category || 'general');
      setTargetAmount(String(initialGoal.targetAmount ?? ''));
      setUnlockDate(
        initialGoal.unlockDate
          ? new Date(initialGoal.unlockDate).toISOString().split('T')[0]
          : getTomorrowDateInput()
      );
    } else {
      setTitle('');
      setDescription('');
      setCategory('general');
      setTargetAmount('');
      setUnlockDate(getTomorrowDateInput());
    }
  }, [isOpen, initialGoal]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 2) {
      setError('Goal title must be at least 2 characters.');
      return;
    }

    const parsedTarget = Number(targetAmount);
    if (!Number.isFinite(parsedTarget) || parsedTarget < 1) {
      setError('Target amount must be at least 1.');
      return;
    }

    if (!isEditing) {
      if (!unlockDate) {
        setError('Please choose an unlock date.');
        return;
      }
      // Interpret selected date as end-of-day UTC or noon UTC so today+1 is cleanly in the future
      const parsedDate = new Date(`${unlockDate}T23:59:59.000Z`);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
        setError('Unlock date must be set in the future.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let result;
      if (isEditing) {
        result = await goalsAPI.update(initialGoal._id, {
          title: title.trim(),
          description: description.trim(),
          category,
          targetAmount: parsedTarget,
        });
      } else {
        result = await goalsAPI.create({
          title: title.trim(),
          description: description.trim(),
          category,
          targetAmount: parsedTarget,
          unlockDate: new Date(`${unlockDate}T23:59:59.000Z`).toISOString(),
        });
      }
      onSaved(result.goal);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save savings goal.');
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
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">
            {isEditing ? 'Edit Savings Goal' : 'Create New Savings Goal'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="goal-title" className="block text-xs font-medium text-slate-300 mb-1.5">
              Goal title
            </label>
            <input
              id="goal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Summer Group Trip"
              maxLength={100}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="goal-target"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Target amount
              </label>
              <input
                id="goal-target"
                type="number"
                min="1"
                step="0.01"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="1000.00"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="goal-category"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="goal-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white capitalize focus:border-emerald-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="goal-unlock" className="block text-xs font-medium text-slate-300 mb-1.5">
              Unlock date
            </label>
            {isEditing ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-slate-500" />
                  {formatDate(initialGoal.unlockDate)}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300">
                  <Lock className="h-3 w-3" />
                  Immutable
                </span>
              </div>
            ) : (
              <>
                <input
                  id="goal-unlock"
                  type="date"
                  min={getTomorrowDateInput()}
                  value={unlockDate}
                  onChange={(e) => setUnlockDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-300/90">
                  <Lock className="h-3 w-3 shrink-0" />
                  Unlock date is permanently locked once created and cannot be changed later.
                </p>
              </>
            )}
          </div>

          <div>
            <label htmlFor="goal-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              id="goal-desc"
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you saving toward?"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none resize-none"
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
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Vault'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalFormModal;
