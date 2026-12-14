const MONTH_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const nfInt = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const nfDec1 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const nfDec2 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInteger(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return nfInt.format(Math.round(value));
}

export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return decimals === 1 ? nfDec1.format(value) : nfDec2.format(value);
}

export function formatCurrencyFull(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `USD ${nfDec2.format(value)}`;
}

export function formatCurrencyCompact(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const fmt = decimals === 1 ? nfDec1 : nfDec2;
  if (abs >= 1_000_000) {
    return `${sign}USD ${fmt.format(abs / 1_000_000)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}USD ${fmt.format(abs / 1_000)}K`;
  }
  return `${sign}USD ${nfDec2.format(abs)}`;
}

export function formatAxisCompact(value, isCurrency = true) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const prefix = isCurrency ? '$' : '';
  if (abs >= 1_000_000) {
    const num = abs / 1_000_000;
    return `${sign}${prefix}${Number.isInteger(num) ? num : num.toFixed(1).replace('.', ',')}M`;
  }
  if (abs >= 1_000) {
    const num = abs / 1_000;
    return `${sign}${prefix}${Number.isInteger(num) ? num : num.toFixed(0)}K`;
  }
  return `${sign}${prefix}${Math.round(abs)}`;
}

export function formatPercent(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${decimals === 1 ? nfDec1.format(value) : nfDec2.format(value)}%`;
}

export function formatDays(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${decimals === 1 ? nfDec1.format(value) : nfDec2.format(value)} hari`;
}

export function formatYearMonthShort(yearMonth) {
  if (!yearMonth || !yearMonth.includes('-')) return yearMonth ?? '';
  const [year, monthStr] = yearMonth.split('-');
  const idx = Number(monthStr) - 1;
  const label = MONTH_NAMES_ID[idx] ?? monthStr;
  return `${label} ${year.slice(2)}`;
}

export function formatYearMonthLong(yearMonth) {
  if (!yearMonth || !yearMonth.includes('-')) return yearMonth ?? '';
  const [year, monthStr] = yearMonth.split('-');
  const idx = Number(monthStr) - 1;
  const label = MONTH_NAMES_ID[idx] ?? monthStr;
  return `${label} ${year}`;
}
