/**
 * Format a numeric amount using the user's preferred currency code.
 */
export const formatCurrency = (amount, currency = 'USD') => {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${currency || 'USD'} ${safeAmount.toFixed(2)}`;
  }
};

/**
 * Format an ISO/Date string into a readable short date.
 */
export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Return a human-readable lock countdown or unlocked status string.
 */
export const formatUnlockStatus = (unlockDate) => {
  if (!unlockDate) return 'No unlock date';
  const target = new Date(unlockDate).getTime();
  const diffMs = target - Date.now();

  if (diffMs <= 0) {
    return `Unlocked on ${formatDate(unlockDate)}`;
  }

  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days === 1) return 'Unlocks in 1 day';
  if (days < 30) return `Unlocks in ${days} days`;

  const months = Math.floor(days / 30);
  return months === 1 ? 'Unlocks in ~1 month' : `Unlocks in ~${months} months`;
};
