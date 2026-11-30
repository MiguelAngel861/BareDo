const ISO_DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/;

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) {
    return '';
  }
  const match = ISO_DATE_PREFIX.exec(dateStr);
  const d = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    return dateStr.substring(0, 10);
  }
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr?: string | null, fallback = '—'): string {
  if (!dateStr) {
    return fallback;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    return dateStr;
  }
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
