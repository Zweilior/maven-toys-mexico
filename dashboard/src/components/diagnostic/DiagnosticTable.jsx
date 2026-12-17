import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Search } from 'lucide-react';
import { STOCK_STATUS_META, STOCK_STATUS_ORDER } from '../../utils/analytics';
import {
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatNumber,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

export default function DiagnosticTable({
  rows,
  statusCounts = [],
  totalPairs = 0,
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

  const countByStatus = new Map(statusCounts.map((item) => [item.key, item.count]));
  const priorityCount =
    (countByStatus.get('zero_stock') ?? 0) + (countByStatus.get('critical') ?? 0);

  const handleSelectStatus = (nextStatus) => {
    onStatusFilterChange(nextStatus);
    setRequestedPage(1);
  };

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

  const renderSortIcon = (key) => {
    const isFlipped = sortKey === key && sortDir === 'asc';
    return (
      <ChevronDown
        className={`sort-chevron${isFlipped ? ' flipped' : ''}`}
        size={13}
        strokeWidth={2}
        aria-hidden="true"
      />
    );
  };

  return (
    <section className="surface-card" aria-label="Visual 8 Tabel Prioritas Diagnostik">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <ClipboardList size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Daftar Prioritas Restock SKU–Toko
          </h3>
          <p className="chart-subtitle">
            <span>
              Default menampilkan pasangan Zero Stock &amp; Kritis (&lt;7 hari) urut permintaan 91 hari tertinggi
            </span>
          </p>
        </div>
      </div>

      {/* Status Filter Pills (Reference Style) */}
      <div className="status-pill-bar" role="group" aria-label="Filter status kesehatan stok">
        <button
          type="button"
          className={`status-filter-pill${statusFilter === 'priority' ? ' active' : ''}`}
          onClick={() => handleSelectStatus('priority')}
        >
          <span>Prioritas</span>
          <span className="status-pill-count tabular-nums">{formatInteger(priorityCount)}</span>
        </button>

        <button
          type="button"
          className={`status-filter-pill${statusFilter === 'ALL' ? ' active' : ''}`}
          onClick={() => handleSelectStatus('ALL')}
        >
          <span>Semua</span>
          <span className="status-pill-count tabular-nums">{formatInteger(totalPairs)}</span>
        </button>

        {STOCK_STATUS_ORDER.map((stKey) => {
          const meta = STOCK_STATUS_META[stKey];
          const count = countByStatus.get(stKey) ?? 0;
          const isActive = statusFilter === stKey;
          return (
            <button
              key={stKey}
              type="button"
              className={`status-filter-pill${isActive ? ' active' : ''}`}
              onClick={() => handleSelectStatus(stKey)}
            >
              <span className="status-dot" style={{ backgroundColor: meta.color }} />
              <span>{meta.badgeLabel}</span>
              <span className="status-pill-count tabular-nums">{formatInteger(count)}</span>
            </button>
          );
        })}
      </div>

      {/* Table Controls: Search on left, Page Size on right */}
      <div className="table-toolbar">
        <div className="table-search-wrap">
          <Search className="table-search-icon" size={15} strokeWidth={2} aria-hidden="true" />
          <input
            type="search"
            className="filter-input table-search-input"
            aria-label="Cari toko, kota, atau produk"
            placeholder="Cari nama toko, kota, atau produk..."
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setRequestedPage(1);
            }}
          />
        </div>

        <div className="table-toolbar-left">
          <select
            className="filter-select tabular-nums table-pagesize-select"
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
                    <span className="th-sort-content">Toko {renderSortIcon('storeName')}</span>
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('city')}>
                    <span className="th-sort-content">Kota {renderSortIcon('city')}</span>
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('productName')}>
                    <span className="th-sort-content">Produk {renderSortIcon('productName')}</span>
                  </th>
                  <th className="sortable" onClick={() => handleHeaderSort('category')}>
                    <span className="th-sort-content">Kategori {renderSortIcon('category')}</span>
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('stockOnHand')}>
                    <span className="th-sort-content num">Stok {renderSortIcon('stockOnHand')}</span>
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('units91d')}>
                    <span className="th-sort-content num">Units 91d {renderSortIcon('units91d')}</span>
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('avgDailyUnits91d')}>
                    <span className="th-sort-content num">Avg/Hari {renderSortIcon('avgDailyUnits91d')}</span>
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('stockCoverDays')}>
                    <span className="th-sort-content num">Stock Cover {renderSortIcon('stockCoverDays')}</span>
                  </th>
                  <th className="num sortable" onClick={() => handleHeaderSort('inventoryValue')}>
                    <span className="th-sort-content num">Inv. Value {renderSortIcon('inventoryValue')}</span>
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
                aria-label="Halaman sebelumnya"
                title="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setRequestedPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
              <span className="tabular-nums" style={{ padding: '0 6px', fontWeight: 600 }}>
                Hal {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="page-btn"
                aria-label="Halaman berikutnya"
                title="Halaman berikutnya"
                disabled={currentPage >= totalPages}
                onClick={() => setRequestedPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
