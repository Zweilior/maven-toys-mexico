import { formatCurrencyCompact, formatInteger, formatPercent } from './formatters.js';

/** Kalimat insight dinamis: mengikuti metrik aktif dan data yang sedang difilter. */
export function buildCategoryInsight(data, metric) {
  if (!data || data.length === 0) return '';
  const desc = (key) => [...data].sort((a, b) => b[key] - a[key]);
  const top = desc(metric)[0];
  const topMargin = desc('marginPct')[0];
  const lowMargin = desc('marginPct')[data.length - 1];

  if (data.length === 1) {
    return `${top.category}: revenue ${formatCurrencyCompact(top.revenue, 1)} dengan margin ${formatPercent(top.marginPct, 1)}`;
  }
  if (metric === 'marginPct') {
    return `${topMargin.category} bermargin tertinggi (${formatPercent(topMargin.marginPct, 1)}), ${lowMargin.category} terendah (${formatPercent(lowMargin.marginPct, 1)})`;
  }

  let base;
  if (metric === 'revenue') {
    base = `${top.category} memimpin omzet (${formatCurrencyCompact(top.revenue, 1)}) dengan margin ${formatPercent(top.marginPct, 1)}`;
  } else if (metric === 'units') {
    base = `${top.category} terjual terbanyak (${formatInteger(top.units)} unit)`;
  } else {
    base = `${top.category} memimpin laba kotor (${formatCurrencyCompact(top.grossProfit, 1)})`;
  }
  if (topMargin.category !== top.category) {
    base += `; margin tertinggi ada di ${topMargin.category} (${formatPercent(topMargin.marginPct, 1)})`;
  }
  return base;
}