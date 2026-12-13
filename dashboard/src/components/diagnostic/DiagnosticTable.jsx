import { useState } from 'react';
import { STOCK_STATUS_META, STOCK_STATUS_ORDER } from '../../utils/analytics';
import {
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatNumber,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

const SORT_PRESETS = [
  { key: 'units91d', dir: 'desc', label: 'Units 91d (Tertinggi ↓)' },
  { key: 'stockCoverDays', dir: 'asc', label: 'Stock Cover (Terendah ↑)' },
  { key: 'stockOnHand', dir: 'asc', label: 'Stok (Terendah ↑)' },
  { key: 'inventoryValue', dir: 'desc', label: 'Inventory Value (Tertinggi ↓)' },
  { key: 'storeName', dir: 'asc', label: 'Nama Toko (A–Z)' },
];

export default function DiagnosticTable({
  rows,
  search,
  statusFilter,
  sortKey,
  sortDir,
  onSearchChange,
  onStatusFilterChange,
  onSortChange,
  onResetAll,
}) {
  const [pageSize, setPageSize] = useState(25);
  const [requestedPage, setRequestedPage] = useState(1);

  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIdx = (currentPage - 1) * pageSize;
  const visibleRows = rows.slice(startIdx, startIdx + pageSize);

  const handleHeaderSort = (key) => {
    if (sortKey === key) {
      onSortChange(key, sortDir === 'desc' ? 'asc' : 'desc');
    } else {
      const defaultDir =
        key === 'storeName' || key === 'city' || key === 'productName' || key === 'category'
          ? 'asc'
          : key === 'stockCoverDays' || key === 'stockOnHand'
            ? 'asc'
            : 'desc';
      onSortChange(key, defaultDir);
    }
    setRequestedPage(1);
  };

  const sortIndicator = (key) => {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  const activePresetValue = `${sortKey}|${sortDir}`;

  return (
    <section className="surface-card" aria-label="Visual 8 Tabel Prioritas Diagnostik">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            Tabel Prioritas Diagnostik — Aksi Restock SKU–Toko (Snapshot 30 Sep 2018)
          </h3>
          <p className="chart-subtitle">
            <span>
              Default menampilkan pasangan Zero Stock &amp; Kritis (&lt;7 hari) urut permintaan 91 hari tertinggi
            </span>
          </p>
        </div>

        <span className="badge badge-cobalt tabular-nums">
          {formatInteger(totalRows)} pasangan cocok
        </span>
      </div>

      {/* Integrated Vessa-style Table Controls */}
      <div className="table-toolbar">
        <input
          type="search"
          className="filter-input"
          aria-label="Cari toko, kota, atau produk"
          placeholder="Cari nama toko, kota, atau produk..."
          value={search}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setRequestedPage(1);
          }}
        />

        <select
          className="filter-select"
          aria-label="Filter status kesehatan stok"
          value={statusFilter}
          onChange={(e) => {
            onStatusFilterChange(e.target.value);
            setRequestedPage(1);
          }}
        >
          <option value="priority">Status: Prioritas (Zero Stock + Kritis &lt;7h)</option>
          <option value="ALL">Status: Semua Status</option>
          {STOCK_STATUS_ORDER.map((stKey) => (
            <option key={stKey} value={stKey}>
              Status: {STOCK_STATUS_META[stKey].label}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Urutkan tabel"
          value={
            SORT_PRESETS.some((p) => `${p.key}|${p.dir}` === activePresetValue)
              ? activePresetValue
              : 'custom'
          }
          onChange={(e) => {
            const [k, d] = e.target.value.split('|');
            if (k && d) {
              onSortChange(k, d);
              setRequestedPage(1);
            }
          }}
        >
          {SORT_PRESETS.map((p) => (
            <option key={`${p.key}|${p.dir}`} value={`${p.key}|${p.dir}`}>
              Urutkan: {p.label}
            </option>
          ))}
          {!SORT_PRESETS.some((p) => `${p.key}|${p.dir}` === activePresetValue) && (
            <option value="custom">Urutkan: Kolom Pilihan ({sortKey})</option>
          )}
        </select>

        <select
          className="filter-select tabular-nums"
          aria-label="Baris per halaman"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setRequestedPage(1);
          }}
        >
          <option value={25}>25 / hal</option>
          <option value={50}>50 / hal</option>
          <option value={100}>100 / hal</option>
        </select>
      </div>

      {totalRows === 0 ? (
        <EmptyState
          title="Tidak ada data untuk kombinasi filter ini"
          description="Tidak ditemukan pasangan toko–produk yang sesuai dengan filter global, pencarian, atau status stok terpilih."
          onReset={onResetAll}
        />
      ) : (
        <>
          <div className="table-scroll">
            <table className="diag-table">
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleHeaderSort('storeName')}>
                    Toko{sortIndicator('storeName')}
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('city')}>
                    Kota{sortIndicator('city')}
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('productName')}>
                    Produk{sortIndicator('productName')}
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('category')}>
                    Kategori{sortIndicator('category')}
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('stockOnHand')}>
                    Stok{sortIndicator('stockOnHand')}
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('units91d')}>
                    Units 91d{sortIndicator('units91d')}
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('avgDailyUnits91d')}>
                    Avg/Hari{sortIndicator('avgDailyUnits91d')}
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('stockCoverDays')}>
                    Stock Cover{sortIndicator('stockCoverDays')}
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('inventoryValue')}>
                    Inv. Value{sortIndicator('inventoryValue')}
                  </th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const meta = STOCK_STATUS_META[row.status];
                  return (
                    <tr key={`${row.storeId}-${row.productId}`}>
                      <td className="cell-strong">{row.storeName}</td>
                      <td className="cell-muted">{row.city}</td>
                      <td className="cell-strong">{row.productName}</td>
                      <td className="cell-muted">{row.category}</td>
                      <td className="num">{formatInteger(row.stockOnHand)}</td>
                      <td className="num">{formatInteger(row.units91d)}</td>
                      <td className="num">{formatNumber(row.avgDailyUnits91d, 2)}</td>
                      <td className="num">
                        {row.stockCoverDays === null ? '—' : formatDays(row.stockCoverDays, 1)}
                      </td>
                      <td className="num">{formatCurrencyFull(row.inventoryValue)}</td>
                      <td>
                        <span className={`badge ${meta.badgeClass}`}>
                          <span className="status-dot" style={{ backgroundColor: meta.color }} />
                          {meta.badgeLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="table-pagination">
            <span className="tabular-nums">
              Menampilkan {formatInteger(startIdx + 1)}–
              {formatInteger(Math.min(startIdx + pageSize, totalRows))} dari{' '}
              {formatInteger(totalRows)} pasangan toko–produk
            </span>
            <div className="page-actions">
              <button
                type="button"
                className="page-btn"
                disabled={currentPage <= 1}
                onClick={() => setRequestedPage((p) => Math.max(1, p - 1))}
              >
                ← Sebelumnya
              </button>
              <span className="tabular-nums" style={{ padding: '0 6px', fontWeight: 600 }}>
                Hal {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="page-btn"
                disabled={currentPage >= totalPages}
                onClick={() => setRequestedPage((p) => Math.min(totalPages, p + 1))}
              >
                Berikutnya →
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
