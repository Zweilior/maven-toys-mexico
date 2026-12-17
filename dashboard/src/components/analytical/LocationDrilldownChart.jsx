import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MapPin } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatPercent,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

const DIMENSIONS = [
  { id: 'location', label: 'Tipe Lokasi' },
  { id: 'city', label: 'Kota (Top 10)' },
  { id: 'store', label: 'Toko' },
];

const METRICS = [
  { id: 'grossProfit', label: 'Gross Profit' },
  { id: 'revenue', label: 'Revenue' },
  { id: 'marginPct', label: 'Margin %' },
  { id: 'units', label: 'Units' },
];

export default function LocationDrilldownChart({
  drillData,
  dimension,
  aggMode,
  storeOrder,
  metric,
  selectedParent,
  onDimensionChange,
  onAggModeChange,
  onStoreOrderChange,
  onMetricChange,
  onDrillIntoParent,
  onClearDrill,
  onJumpToStoreDiagnostic,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(980);
  const svgRef = useRef(null);

  const { rows, effectiveDim, isDrilled, useAvg } = drillData;
  const hasData = rows.length > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const rowHeight = effectiveDim === 'location' ? 46 : 34;
    const leftMargin = effectiveDim === 'store' ? Math.min(220, Math.max(150, width * 0.25)) : 165;
    const rightMargin = width < 640 ? 125 : 205;
    const margin = { top: 8, right: rightMargin, bottom: 20, left: leftMargin };
    const innerH = rows.length * rowHeight;
    const height = innerH + margin.top + margin.bottom;
    const innerW = Math.max(100, width - margin.left - margin.right);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxVal = d3.max(rows, (d) => d.displayValue) ?? 1;
    const x = d3.scaleLinear().domain([0, maxVal * 1.08 || 1]).range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.key))
      .range([0, innerH])
      .padding(0.28);

    // Subtle vertical gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-innerH).tickFormat(''));

    // Y labels
    const formatYLabel = (d) => {
      if (effectiveDim === 'location') return `${d.label} (${d.storeCount} toko)`;
      if (effectiveDim === 'city') return `${d.label} (${d.storeCount})`;
      const clean = d.label.replace(/^Maven Toys\s+/i, '');
      return clean.length > 26 ? `${clean.slice(0, 24)}…` : clean;
    };

    const rowByKey = new Map(rows.map((r) => [r.key, r]));

    g.append('g')
      .attr('class', 'd3-axis')
      .call(
        d3
          .axisLeft(y)
          .tickSize(0)
          .tickFormat((k) => formatYLabel(rowByKey.get(k)))
      )
      .call((axisG) => axisG.select('.domain').remove())
      .selectAll('text')
      .attr('fill', (_, idx) => (idx === 0 ? 'var(--text-primary)' : 'var(--text-secondary)'))
      .attr('font-weight', (_, idx) => (idx === 0 ? 700 : 500))
      .attr('font-size', 11.5)
      .attr('dx', -8);

    // Track bars
    g.selectAll('.track-bar')
      .data(rows)
      .join('rect')
      .attr('x', 0)
      .attr('y', (d) => y(d.key))
      .attr('width', innerW)
      .attr('height', y.bandwidth())
      .attr('rx', 6)
      .attr('fill', 'var(--chart-track)');

    // Interactive value bars
    g.selectAll('.drill-bar')
      .data(rows)
      .join('rect')
      .attr('class', 'drill-bar d3-bar-interactive')
      .attr('x', 0)
      .attr('y', (d) => y(d.key))
      .attr('width', (d) => Math.max(4, x(d.displayValue)))
      .attr('height', y.bandwidth())
      .attr('rx', 6)
      .attr('fill', (_, idx) => {
        if (idx === 0) return '#2563EB';
        if (idx <= 2) return '#60A5FA';
        return '#93C5FD';
      })
      .on('click', (_, d) => {
        if (effectiveDim === 'location' || effectiveDim === 'city') {
          onDrillIntoParent({ dimension: effectiveDim, value: d.key });
        } else if (d.storeId) {
          onJumpToStoreDiagnostic(d.storeId);
        }
      })
      .on('mousemove', (event, d) => {
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.label,
          subtitle:
            effectiveDim === 'store'
              ? `${d.city} · ${d.location}`
              : `${d.storeCount} toko dalam segmen ini`,
          rows: [
            { label: 'Total Gross Profit', value: formatCurrencyFull(d.grossProfit), color: '#2563EB' },
            { label: 'Total Revenue', value: formatCurrencyFull(d.revenue), color: '#3B82F6' },
            {
              label: 'Gross Profit Margin',
              value: formatPercent(d.marginPct, 2),
              color: d.marginPct >= 29.5 ? '#16A34A' : '#D97706',
            },
            ...(effectiveDim !== 'store'
              ? [
                  {
                    label: 'Rata-rata Profit / Toko',
                    value: formatCurrencyFull(d.avgProfitPerStore),
                    color: '#1D4ED8',
                  },
                ]
              : []),
            {
              label: 'Stock Cover (30 Sep 2018)',
              value: formatDays(d.stockCoverDays, 1),
              color:
                d.stockCoverDays !== null && d.stockCoverDays < 14
                  ? '#DC2626'
                  : d.stockCoverDays !== null && d.stockCoverDays >= 20
                    ? '#16A34A'
                    : '#D97706',
            },
          ],
          note:
            effectiveDim === 'store'
              ? 'Klik bar toko untuk membuka rincian SKU toko ini di Tab 3.'
              : 'Klik bar untuk drill-down melihat daftar toko di segmen ini.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    const formatMetricValue = (d) => {
      if (metric === 'marginPct') return formatPercent(d.marginPct, 1);
      if (metric === 'units') {
        const suffix = useAvg ? ' / toko' : '';
        return `${formatInteger(d.displayValue)}${suffix}`;
      }
      const compact = formatCurrencyCompact(d.displayValue, 1);
      return useAvg ? `${compact} / toko` : compact;
    };

    // Value + Stock Cover labels aligned cleanly in a right column outside the track
    g.selectAll('.drill-val')
      .data(rows)
      .join('text')
      .attr('class', 'tabular-nums')
      .attr('x', innerW + 10)
      .attr('y', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('font-size', 11)
      .attr('font-weight', (_, idx) => (idx === 0 ? 700 : 600))
      .attr('fill', (_, idx) => (idx === 0 ? 'var(--cobalt-700)' : 'var(--text-secondary)'))
      .text((d) => {
        const base = formatMetricValue(d);
        if (width < 640 || d.stockCoverDays === null) return base;
        return `${base} (SC: ${d.stockCoverDays.toFixed(1).replace('.', ',')}h)`;
      });
  }, [
    rows,
    effectiveDim,
    useAvg,
    metric,
    width,
    hasData,
    onDrillIntoParent,
    onJumpToStoreDiagnostic,
    onTooltip,
  ]);

  const rootLabel =
    dimension === 'location'
      ? 'Semua Tipe Lokasi'
      : dimension === 'city'
        ? 'Semua Kota (Top 10)'
        : `Toko (${storeOrder === 'top' ? 'Top 10' : 'Bottom 10'})`;

  return (
    <section className="surface-card" aria-label="Visual 3 Perbandingan Lokasi Kota dan Toko">
      <div className="chart-card-head chart-card-head-stack">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <MapPin size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Performa per Lokasi, Kota &amp; Toko
          </h3>
        </div>

        {/* Level 1 Dimension Selector */}
        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Pilih dimensi">
            {DIMENSIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`pill-toggle-btn${!isDrilled && dimension === d.id ? ' active' : ''}`}
                onClick={() => onDimensionChange(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-controls">
          {/* Contextual Sub-Toggle */}
          {!isDrilled && dimension === 'location' && metric !== 'marginPct' && (
            <div className="pill-toggle-group" role="group" aria-label="Mode agregasi lokasi">
              <button
                type="button"
                className={`pill-toggle-btn${aggMode === 'avg' ? ' active' : ''}`}
                onClick={() => onAggModeChange('avg')}
              >
                Rata-rata / Toko
              </button>
              <button
                type="button"
                className={`pill-toggle-btn${aggMode === 'total' ? ' active' : ''}`}
                onClick={() => onAggModeChange('total')}
              >
                Total
              </button>
            </div>
          )}

          {!isDrilled && dimension === 'store' && (
            <div className="pill-toggle-group" role="group" aria-label="Urutan toko">
              <button
                type="button"
                className={`pill-toggle-btn${storeOrder === 'top' ? ' active' : ''}`}
                onClick={() => onStoreOrderChange('top')}
              >
                Top 10
              </button>
              <button
                type="button"
                className={`pill-toggle-btn${storeOrder === 'bottom' ? ' active' : ''}`}
                onClick={() => onStoreOrderChange('bottom')}
              >
                Bottom 10
              </button>
            </div>
          )}

          {/* Metric Selector */}
          <div className="pill-toggle-group" role="group" aria-label="Metrik perbandingan">
            {METRICS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`pill-toggle-btn${metric === m.id ? ' active' : ''}`}
                onClick={() => onMetricChange(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Drill-Down Breadcrumb */}
      <div className="breadcrumb-bar">
        <div className="breadcrumb-trail">
          <span>Breadcrumb Drill-Down:</span>
          {isDrilled ? (
            <>
              <button type="button" className="breadcrumb-btn" onClick={onClearDrill}>
                {selectedParent.dimension === 'location' ? 'Semua Tipe Lokasi' : 'Semua Kota'}
              </button>
              <span>›</span>
              <span className="breadcrumb-current">
                {selectedParent.value} ({rows.length} toko)
              </span>
            </>
          ) : (
            <span className="breadcrumb-current">{rootLabel}</span>
          )}
        </div>
        <span className="breadcrumb-hint">
          {effectiveDim === 'store'
            ? 'Klik batang toko untuk melihat detail stok SKU di Tab 3.'
            : 'Klik batang untuk drill-down ke daftar toko.'}
        </span>
      </div>

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Grafik drill-down lokasi, kota, dan toko" />
        )}
      </div>

      <p className="chart-insight-note">
        Gerai Airport (3 toko) menghasilkan rata-rata profit per toko 62% lebih tinggi dari lokasi lain.
      </p>
    </section>
  );
}
