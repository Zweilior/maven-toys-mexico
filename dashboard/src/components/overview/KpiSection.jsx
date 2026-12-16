import {
  AlertTriangle,
  CircleDollarSign,
  Clock,
  Layers,
  Package,
  Percent,
  TrendingUp,
} from 'lucide-react';
import { TARGETS } from '../../utils/analytics';
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatNumber,
  formatPercent,
} from '../../utils/formatters';

const ICON_TONES = {
  cobalt: { background: '#eff6ff', color: '#2563eb' },
  emerald: { background: '#ecfdf5', color: '#16a34a' },
  indigo: { background: '#eef2ff', color: '#4f46e5' },
  teal: { background: '#f0fdfa', color: '#0d9488' },
  danger: { background: '#fef2f2', color: '#dc2626' },
  amber: { background: '#fffbeb', color: '#d97706' },
  sky: { background: '#f0f9ff', color: '#0284c7' },
};

function KpiIcon({ icon: Icon, tone }) {
  return (
    <span className="kpi-icon" style={ICON_TONES[tone]} aria-hidden="true">
      <Icon size={16} strokeWidth={1.9} />
    </span>
  );
}

function hasInvValue(kpis) {
  return kpis.invRowCount > 0;
}

function KpiTypeTag({ type }) {
  return (
    <span className="kpi-type-tag" style={{ marginLeft: 'auto' }}>
      {type === 'result' ? 'Hasil' : 'Pendorong'}
    </span>
  );
}

export default function KpiSection({ kpis, hasDimensionFilter }) {
  const hasSales = kpis.salesRowCount > 0;
  const hasInv = kpis.invRowCount > 0;

  // Target Revenue (US$773.600) adalah pembulatan baseline Jan-Sep 2018 (US$773.564),
  // sehingga perbandingan dibulatkan ke ratusan terdekat agar baseline tidak tampil "belum tercapai".
  const revMeetsTarget =
    kpis.avgMonthlyRevenue !== null &&
    Math.round(kpis.avgMonthlyRevenue / 100) * 100 >= TARGETS.monthlyRevenue;
  const marginMeetsTarget =
    kpis.grossProfitMarginPct !== null && kpis.grossProfitMarginPct >= TARGETS.marginPct;
  const gpMeetsTarget =
    kpis.avgMonthlyGrossProfit !== null && kpis.avgMonthlyGrossProfit >= TARGETS.monthlyGrossProfit;
  const unitsMeetTarget =
    kpis.avgMonthlyUnits !== null && kpis.avgMonthlyUnits >= TARGETS.monthlyUnits;
  const invWithinLimit = hasInvValue(kpis) && kpis.inventoryValue <= TARGETS.inventoryValueMax;
  const zeroMeetsTarget =
    kpis.zeroStockRatePct !== null && kpis.zeroStockRatePct <= TARGETS.zeroStockRatePct;
  const coverMeetsTarget =
    kpis.stockCoverDays !== null && kpis.stockCoverDays >= TARGETS.stockCoverOverall;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 1A. Profitability KPIs */}
      <section className="kpi-group" aria-label="Profitability KPIs">
        <div className="section-header">
          <h2 className="section-title">Profitability</h2>
          <span className="kpi-target-note">
            Target bulanan dibandingkan dengan rata-rata per bulan pada periode terpilih. Baseline target: Jan–Sep 2018.
          </span>
        </div>

        <div className="kpi-grid-4">
          {/* KPI 1: Revenue */}
          <article className="kpi-card accent-top">
            <div className="kpi-top">
              <KpiIcon icon={CircleDollarSign} tone="cobalt" />
              <span className="kpi-name">Revenue</span>
              <KpiTypeTag type="result" />
            </div>
            <div className="kpi-value tabular-nums" title={hasSales ? formatCurrencyFull(kpis.revenue) : undefined}>
              {hasSales ? formatCurrencyCompact(kpis.revenue, 2) : '—'}
            </div>
            <div className="kpi-sub tabular-nums">
              {hasSales && kpis.avgMonthlyRevenue !== null
                ? `Rata-rata: ${formatCurrencyCompact(kpis.avgMonthlyRevenue, 1)}/bln`
                : 'Tidak ada data penjualan'}
            </div>
            <div className="kpi-footer">
              {hasSales && kpis.avgMonthlyRevenue !== null && !hasDimensionFilter ? (
                <span className={`kpi-target-text tabular-nums ${revMeetsTarget ? 'is-ok' : 'is-warn'}`}>
                  Target ≥ 773,6K/bln
                </span>
              ) : (
                <span className="kpi-target-note">Target perusahaan ≥ USD 773,6K/bln</span>
              )}
            </div>
          </article>

          {/* KPI 2: Gross Profit */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={TrendingUp} tone="emerald" />
              <span className="kpi-name">Gross Profit</span>
              <KpiTypeTag type="result" />
            </div>
            <div className="kpi-value tabular-nums" title={hasSales ? formatCurrencyFull(kpis.grossProfit) : undefined}>
              {hasSales ? formatCurrencyCompact(kpis.grossProfit, 2) : '—'}
            </div>
            <div className="kpi-sub tabular-nums">
              {hasSales && kpis.avgMonthlyGrossProfit !== null
                ? `Rata-rata: ${formatCurrencyCompact(kpis.avgMonthlyGrossProfit, 1)}/bln · Biaya pokok: ${formatCurrencyCompact(kpis.cost, 2)}`
                : 'Tidak ada data penjualan'}
            </div>
            <div className="kpi-footer">
              {hasSales && kpis.avgMonthlyGrossProfit !== null && !hasDimensionFilter ? (
                <span className={`kpi-target-text tabular-nums ${gpMeetsTarget ? 'is-ok' : 'is-warn'}`}>
                  Target ≥ {formatCurrencyCompact(TARGETS.monthlyGrossProfit, 1).replace('USD ', '')}/bln
                </span>
              ) : (
                <span className="kpi-target-note">
                  Target perusahaan ≥ {formatCurrencyCompact(TARGETS.monthlyGrossProfit, 1)}/bln
                </span>
              )}
            </div>
          </article>

          {/* KPI 3: Gross Profit Margin */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={Percent} tone="indigo" />
              <span className="kpi-name">Gross Profit Margin</span>
              <KpiTypeTag type="result" />
            </div>
            <div className="kpi-value tabular-nums">
              {hasSales ? formatPercent(kpis.grossProfitMarginPct, 2) : '—'}
            </div>
            <div className="kpi-footer">
              {hasSales ? (
                <>
                  <span className={`kpi-target-text ${marginMeetsTarget ? 'is-ok' : 'is-warn'}`}>
                    Target ≥ 29,5%
                  </span>
                  <span className="kpi-target-note tabular-nums">
                    {marginMeetsTarget
                      ? `+${formatNumber(kpis.grossProfitMarginPct - TARGETS.marginPct, 2)} pp`
                      : `${formatNumber(kpis.grossProfitMarginPct - TARGETS.marginPct, 2)} pp`}
                  </span>
                </>
              ) : (
                <span className="kpi-target-note">Target ≥ 29,5%</span>
              )}
            </div>
          </article>

          {/* KPI 4: Units Sold */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={Package} tone="teal" />
              <span className="kpi-name">Units Sold</span>
              <KpiTypeTag type="driver" />
            </div>
            <div className="kpi-value tabular-nums">
              {hasSales ? formatInteger(kpis.unitsSold) : '—'}
            </div>
            <div className="kpi-sub tabular-nums">
              {hasSales && kpis.avgMonthlyUnits !== null
                ? `Rata-rata: ${formatInteger(kpis.avgMonthlyUnits)}/bln · ${formatInteger(kpis.transactions)} transaksi`
                : 'Tidak ada transaksi'}
            </div>
            <div className="kpi-footer">
              {hasSales && kpis.avgMonthlyUnits !== null && !hasDimensionFilter ? (
                <span className={`kpi-target-text tabular-nums ${unitsMeetTarget ? 'is-ok' : 'is-warn'}`}>
                  Target ≥ {formatInteger(TARGETS.monthlyUnits)}/bln
                </span>
              ) : (
                <span className="kpi-target-note">
                  Target perusahaan ≥ {formatInteger(TARGETS.monthlyUnits)}/bln
                </span>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* 1B. Stock Availability KPIs (Snapshot 30 Sep 2018) */}
      <section className="kpi-group" aria-label="Stock Availability KPIs">
        <div className="section-header">
          <h2 className="section-title">Stock Availability</h2>
        </div>

        <div className="kpi-grid-3">
          {/* KPI 5: Zero Stock Rate */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={AlertTriangle} tone="danger" />
              <span className="kpi-name">Zero Stock Rate</span>
              <KpiTypeTag type="result" />
            </div>
            <div className="kpi-value tabular-nums">
              {hasInv ? formatPercent(kpis.zeroStockRatePct, 2) : '—'}
            </div>
            <div className="kpi-sub tabular-nums">
              {hasInv
                ? `${formatInteger(kpis.zeroStockCount)} dari ${formatInteger(kpis.invRowCount)} pasangan · ~${formatInteger(kpis.zeroStockDailyDemand)} unit/hari demand aktif`
                : 'Tidak ada data persediaan'}
            </div>
            <div className="kpi-footer">
              {hasInv ? (
                <>
                  <span className={`kpi-target-text ${zeroMeetsTarget ? 'is-ok' : 'is-danger'}`}>
                    Target ≤ 2,7%
                  </span>
                  <span className="kpi-target-note">
                    {zeroMeetsTarget ? 'Memenuhi target' : 'Belum tercapai'}
                  </span>
                </>
              ) : (
                <span className="kpi-target-note">Target ≤ 2,7%</span>
              )}
            </div>
          </article>

          {/* KPI 6: Stock Cover */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={Clock} tone="amber" />
              <span className="kpi-name">Stock Cover</span>
              <KpiTypeTag type="driver" />
            </div>
            <div className="kpi-value tabular-nums">
              {hasInv ? formatDays(kpis.stockCoverDays, 2) : '—'}
            </div>
            {!hasInv && <div className="kpi-sub">Tidak ada data persediaan</div>}
            <div className="kpi-footer">
              {hasInv ? (
                <>
                  <span className={`kpi-target-text ${coverMeetsTarget ? 'is-ok' : 'is-warn'}`}>
                    Target ≥ 20 hari
                  </span>
                  <span className="kpi-target-note">
                    {kpis.storesBelow14d > 0
                      ? `${kpis.storesBelow14d} toko < 14 hari`
                      : 'Semua toko ≥ 14 hari'}
                  </span>
                </>
              ) : (
                <span className="kpi-target-note">Target ≥ 20 hari agregat</span>
              )}
            </div>
          </article>

          {/* KPI 7: Inventory Value */}
          <article className="kpi-card">
            <div className="kpi-top">
              <KpiIcon icon={Layers} tone="sky" />
              <span className="kpi-name">Inventory Value</span>
              <KpiTypeTag type="driver" />
            </div>
            <div
              className="kpi-value tabular-nums"
              title={hasInv ? `${formatCurrencyFull(kpis.inventoryValue)} (at cost)` : undefined}
            >
              {hasInv ? formatCurrencyCompact(kpis.inventoryValue, 2) : '—'}
            </div>
            {!hasInv && <div className="kpi-sub">Tidak ada data persediaan</div>}
            {hasInv && (
              <div className="kpi-sub tabular-nums">
                {`Alokasi modal di ${formatInteger(kpis.totalStockUnits)} unit stok`}
              </div>
            )}
            <div className="kpi-footer">
              {hasInv && !hasDimensionFilter ? (
                <>
                  <span className={`kpi-target-text tabular-nums ${invWithinLimit ? 'is-ok' : 'is-warn'}`}>
                    Target ≤ {formatCurrencyCompact(TARGETS.inventoryValueMax, 1).replace('USD ', '')}
                  </span>
                  <span className="kpi-target-note">Batas indikatif simulasi</span>
                </>
              ) : (
                <span className="kpi-target-note">
                  Batas perusahaan ≤ {formatCurrencyCompact(TARGETS.inventoryValueMax, 1)}
                </span>
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}