import { RotateCw } from 'lucide-react';
import { STOCK_STATUS_META } from '../../utils/analytics';

export default function GlobalFilterBar({
  filters,
  options,
  availableStores,
  storeMap,
  isPeriodApplicable = true,
  drillSelectedParent,
  tableStatusFilter,
  hasActiveFilters,
  onUpdateFilter,
  onClearDrill,
  onResetTableStatus,
  onResetAll,
}) {
  const { startMonth, endMonth, city, location, storeId, category } = filters;
  const { months, cities, locations, categories } = options;

  const startIndex = months.indexOf(startMonth);
  const endIndex = months.indexOf(endMonth);
  const selectedMonthCount =
    startIndex >= 0 && endIndex >= startIndex ? endIndex - startIndex + 1 : months.length;

  const isPeriodCustom =
    months.length > 0 && (startMonth !== months[0] || endMonth !== months[months.length - 1]);

  const handleStartChange = (nextStart) => {
    if (nextStart > endMonth) {
      onUpdateFilter({ startMonth: nextStart, endMonth: nextStart });
    } else {
      onUpdateFilter({ startMonth: nextStart });
    }
  };

  const handleEndChange = (nextEnd) => {
    if (nextEnd < startMonth) {
      onUpdateFilter({ startMonth: nextEnd, endMonth: nextEnd });
    } else {
      onUpdateFilter({ endMonth: nextEnd });
    }
  };

  const selectedStoreObj = storeId !== 'ALL' ? storeMap.get(storeId) : null;

  return (
    <section className="filter-card" aria-label="Global Filter Bar">
      <div className="filter-grid">
        {/* 1. Periode (Year_Month) */}
        <div className="filter-field">
          <label className="filter-label" htmlFor={isPeriodApplicable ? 'filter-start-month' : undefined}>
            Periode{!isPeriodApplicable && <span className="period-locked-tag">(Nonaktif)</span>}
          </label>
          {isPeriodApplicable ? (
            <div className="period-pair">
              <select
                id="filter-start-month"
                aria-label="Bulan Awal Periode"
                className={`filter-select tabular-nums${isPeriodCustom ? ' is-filtered' : ''}`}
                value={startMonth}
                onChange={(e) => handleStartChange(e.target.value)}
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <span className="period-sep">s.d.</span>
              <select
                id="filter-end-month"
                aria-label="Bulan Akhir Periode"
                className={`filter-select tabular-nums${isPeriodCustom ? ' is-filtered' : ''}`}
                value={endMonth}
                onChange={(e) => handleEndChange(e.target.value)}
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div
              className="period-locked"
              aria-disabled="true"
              title="Tab Detail & Diagnostic hanya menampilkan data stok per Snapshot 30 Sep 2018 sehingga filter periode tidak berlaku."
            >
              <span className="period-locked-dot" aria-hidden="true" />
              <span>Snapshot 30 Sep 2018</span>
            </div>
          )}
        </div>

        {/* 2. Kota */}
        <div className="filter-field">
          <label className="filter-label" htmlFor="filter-city">
            Kota
          </label>
          <select
            id="filter-city"
            className={`filter-select${city !== 'ALL' ? ' is-filtered' : ''}`}
            value={city}
            onChange={(e) => onUpdateFilter({ city: e.target.value })}
          >
            <option value="ALL">Semua Kota ({cities.length})</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Tipe Lokasi */}
        <div className="filter-field">
          <label className="filter-label" htmlFor="filter-location">
            Tipe Lokasi
          </label>
          <select
            id="filter-location"
            className={`filter-select${location !== 'ALL' ? ' is-filtered' : ''}`}
            value={location}
            onChange={(e) => onUpdateFilter({ location: e.target.value })}
          >
            <option value="ALL">Semua Lokasi ({locations.length})</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Toko (dinamis mengikuti Kota & Tipe Lokasi) */}
        <div className="filter-field">
          <label className="filter-label" htmlFor="filter-store">
            Toko
          </label>
          <select
            id="filter-store"
            className={`filter-select${storeId !== 'ALL' ? ' is-filtered' : ''}`}
            value={storeId}
            onChange={(e) => onUpdateFilter({ storeId: e.target.value })}
          >
            <option value="ALL">Semua Toko ({availableStores.length})</option>
            {availableStores.map((st) => (
              <option key={st.storeId} value={st.storeId}>
                {st.storeName}
              </option>
            ))}
          </select>
        </div>

        {/* 5. Kategori */}
        <div className="filter-field">
          <label className="filter-label" htmlFor="filter-category">
            Kategori
          </label>
          <select
            id="filter-category"
            className={`filter-select${category !== 'ALL' ? ' is-filtered' : ''}`}
            value={category}
            onChange={(e) => onUpdateFilter({ category: e.target.value })}
          >
            <option value="ALL">Semua Kategori ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Action */}
        <div className="filter-field">
          <span className="filter-label" aria-hidden="true">
            &nbsp;
          </span>
          <button
            type="button"
            className={`btn-reset${hasActiveFilters ? ' has-active' : ''}`}
            disabled={!hasActiveFilters}
            onClick={onResetAll}
          >
            <RotateCw size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Active Chips & Snapshot Rule */}
      <div className="filter-footer">
        <div className="active-chips">
          <span className="chips-label">Filter Aktif:</span>
          {isPeriodApplicable ? (
            <span className={`filter-chip tabular-nums${isPeriodCustom ? '' : ' neutral'}`}>
              Periode: {startMonth} s.d. {endMonth} ({selectedMonthCount} bln)
              {isPeriodCustom && (
                <button
                  type="button"
                  className="chip-remove"
                  aria-label="Reset periode"
                  onClick={() =>
                    onUpdateFilter({
                      startMonth: months[0],
                      endMonth: months[months.length - 1],
                    })
                  }
                >
                  ×
                </button>
              )}
            </span>
          ) : (
            <span className="filter-chip neutral">Periode: Snapshot 30 Sep 2018 (Tetap)</span>
          )}

          {city !== 'ALL' && (
            <span className="filter-chip">
              Kota: {city}
              <button
                type="button"
                className="chip-remove"
                aria-label="Hapus filter kota"
                onClick={() => onUpdateFilter({ city: 'ALL' })}
              >
                ×
              </button>
            </span>
          )}

          {location !== 'ALL' && (
            <span className="filter-chip">
              Lokasi: {location}
              <button
                type="button"
                className="chip-remove"
                aria-label="Hapus filter lokasi"
                onClick={() => onUpdateFilter({ location: 'ALL' })}
              >
                ×
              </button>
            </span>
          )}

          {selectedStoreObj && (
            <span className="filter-chip">
              Toko: {selectedStoreObj.storeName}
              <button
                type="button"
                className="chip-remove"
                aria-label="Hapus filter toko"
                onClick={() => onUpdateFilter({ storeId: 'ALL' })}
              >
                ×
              </button>
            </span>
          )}

          {category !== 'ALL' && (
            <span className="filter-chip">
              Kategori: {category}
              <button
                type="button"
                className="chip-remove"
                aria-label="Hapus filter kategori"
                onClick={() => onUpdateFilter({ category: 'ALL' })}
              >
                ×
              </button>
            </span>
          )}

          {drillSelectedParent && (
            <span className="filter-chip">
              Drill-Down: {drillSelectedParent.value}
              <button
                type="button"
                className="chip-remove"
                aria-label="Keluar dari drill-down"
                onClick={onClearDrill}
              >
                ×
              </button>
            </span>
          )}

          {tableStatusFilter !== 'priority' && (
            <span className="filter-chip">
              Status Tabel:{' '}
              {tableStatusFilter === 'ALL'
                ? 'Semua Status'
                : (STOCK_STATUS_META[tableStatusFilter]?.badgeLabel ?? tableStatusFilter)}
              <button
                type="button"
                className="chip-remove"
                aria-label="Kembalikan filter status tabel ke prioritas"
                onClick={onResetTableStatus}
              >
                ×
              </button>
            </span>
          )}

          {!hasActiveFilters && (
            <span className="filter-chip neutral">Cross-Filter / Drill-Down: Tidak ada</span>
          )}
        </div>
      </div>
    </section>
  );
}
