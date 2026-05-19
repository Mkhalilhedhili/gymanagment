export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

export function percent(done, total) {
  if (!total) return 0;
  return Math.round((Number(done) / Number(total)) * 100);
}
