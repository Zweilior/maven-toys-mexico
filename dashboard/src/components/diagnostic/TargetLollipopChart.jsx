import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import { TARGETS } from '../../utils/analytics';
import {
  formatCurrencyFull,
  formatDays,
  formatInteger,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

export default function TargetLollipopChart({
  lollipopData,
  mode,
  activeStoreId,
  activeLocation,
  onModeChange,
  onSelectStore,
  onSelectLocation,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(560);
  const svgRef = useRef(null);

  const { items, totalEntities, below14Count } = lollipopData;
  const hasData = items.length > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const rowHeight = mode === 'store' ? 24 : 46;
    const leftMargin = mode === 'store' ? Math.min(185, Math.max(130, width * 0.3)) : 112;
    const margin = { top: 24, right: 56, bottom: 26, left: leftMargin };
    const innerH = Math.max(140, items.length * rowHeight);
    const height = innerH + margin.top + margin.bottom;
    const innerW = Math.max(110, width - margin.left - margin.right);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxVal = d3.max(items, (d) => d.stockCoverDays) ?? 20;
    const xMax = Math.max(maxVal * 1.12, TARGETS.stockCoverOverall + 4);
    const x = d3.scaleLinear().domain([0, xMax]).nice().range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(items.map((d) => d.key))
      .range([0, innerH])
      .padding(0.35);

    // Subtle gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-innerH).tickFormat(''));

    // X Axis
    g.append('g')
      .attr('class', 'd3-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat((v) => `${v}h`).tickSizeOuter(0));

    // Y Axis
    const byKey = new Map(items.map((d) => [d.key, d]));
    g.append('g')
      .attr('class', 'd3-axis')
      .call(
        d3
          .axisLeft(y)
          .tickSize(0)
          .tickFormat((k) => {
            const lbl = byKey.get(k)?.label ?? k;
            return lbl.length > 22 ? `${lbl.slice(0, 20)}…` : lbl;
          })
      )
      .call((axisG) => axisG.select('.domain').attr('stroke', '#CBD5E1'))
      .selectAll('text')
      .attr('fill', (k) => {
        const d = byKey.get(k);
        return d && d.stockCoverDays < TARGETS.stockCoverStore ? '#991B1B' : '#334155';
      })
      .attr('font-weight', (k) => {
        const d = byKey.get(k);
        return d && d.stockCoverDays < TARGETS.stockCoverStore ? 600 : 500;
      })
      .attr('font-size', 11)
      .attr('dx', -6);

    // Reference Line: Target Toko 14 hari
    const x14 = x(TARGETS.stockCoverStore);
    g.append('line')
      .attr('x1', x14)
      .attr('x2', x14)
      .attr('y1', -4)
      .attr('y2', innerH)
      .attr('stroke', '#DC2626')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '4 3');

    g.append('text')
      .attr('x', x14 - 4)
      .attr('y', -9)
      .attr('text-anchor', 'end')
      .attr('fill', '#B91C1C')
      .attr('font-size', 10)
      .attr('font-weight', 700)
      .text('Target Toko 14h');

    // Reference Line: Target Nasional 20 hari
    const x20 = x(TARGETS.stockCoverOverall);
    g.append('line')
      .attr('x1', x20)
      .attr('x2', x20)
      .attr('y1', -4)
      .attr('y2', innerH)
      .attr('stroke', '#16A34A')
      .attr('stroke-width', 1.3)
      .attr('stroke-dasharray', '3 3');

    g.append('text')
      .attr('x', x20 + 4)
      .attr('y', -9)
      .attr('text-anchor', 'start')
      .attr('fill', '#15803D')
      .attr('font-size', 10)
      .attr('font-weight', 700)
      .text('Nasional 20h');

    const getColor = (days) => {
      if (days < 12) return '#DC2626';
      if (days < TARGETS.stockCoverStore) return '#D97706';
      if (days < TARGETS.stockCoverOverall) return '#2563EB';
      return '#16A34A';
    };

    const rowG = g
      .selectAll('g.lollipop-row')
      .data(items)
      .join('g')
      .attr('class', 'lollipop-row')
      .style('cursor', 'pointer')
      .on('click', (_, d) => {
        if (mode === 'store') {
          onSelectStore(activeStoreId === d.key ? 'ALL' : d.key);
        } else {
          onSelectLocation(activeLocation === d.key ? 'ALL' : d.key);
        }
      })
      .on('mousemove', (event, d) => {
        const gap14 = d.stockCoverDays - TARGETS.stockCoverStore;
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.fullName,
          subtitle:
            mode === 'store'
              ? `${d.city} · ${d.location} · Snapshot 30 Sep 2018`
              : `${d.storeCount} toko · Snapshot 30 Sep 2018`,
          rows: [
            {
              label: 'Stock Cover Agregat',
              value: formatDays(d.stockCoverDays, 2),
              color: getColor(d.stockCoverDays),
            },
            {
              label: 'Selisih dari Target 14h',
              value: `${gap14 >= 0 ? '+' : ''}${gap14.toFixed(1).replace('.', ',')} hari`,
              color: gap14 >= 0 ? '#16A34A' : '#DC2626',
            },
            {
              label: 'Total Stok',
              value: `${formatInteger(d.stockOnHand)} unit`,
              color: '#2563EB',
            },
            {
              label: 'Pasangan Zero Stock',
              value: `${formatInteger(d.zeroStockCount)} pasangan`,
              color: d.zeroStockCount > 0 ? '#DC2626' : '#64748B',
            },
            {
              label: 'Inventory Value',
              value: formatCurrencyFull(d.invValue),
              color: '#475569',
            },
          ],
          note:
            mode === 'store'
              ? 'Klik untuk menyaring seluruh diagnostik & tabel ke toko ini.'
              : 'Klik untuk menyaring seluruh diagnostik & tabel ke tipe lokasi ini.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    // Invisible hover strip for easier clicking
    rowG
      .append('rect')
      .attr('x', 0)
      .attr('y', (d) => (y(d.key) ?? 0) - 3)
      .attr('width', innerW + 46)
      .attr('height', y.bandwidth() + 6)
      .attr('fill', 'transparent');

    // Stem
    rowG
      .append('line')
      .attr('x1', 0)
      .attr('x2', (d) => x(d.stockCoverDays))
      .attr('y1', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2)
      .attr('y2', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2)
      .attr('stroke', (d) => getColor(d.stockCoverDays))
      .attr('stroke-width', 2.4)
      .attr('stroke-linecap', 'round');

    // Circle head
    rowG
      .append('circle')
      .attr('cx', (d) => x(d.stockCoverDays))
      .attr('cy', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2)
      .attr('r', mode === 'store' ? 5 : 6.5)
      .attr('fill', (d) => getColor(d.stockCoverDays))
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 1.8);

    // Value label with crisp white halo so labels near 14h never clash with dashed reference line
    rowG
      .append('text')
      .attr('class', 'tabular-nums')
      .attr('x', (d) => x(d.stockCoverDays) + 10)
      .attr('y', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr('font-size', 11)
      .attr('font-weight', 700)
      .attr('fill', (d) => getColor(d.stockCoverDays))
      .attr('paint-order', 'stroke')
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 4.5)
      .attr('stroke-linejoin', 'round')
      .text((d) => `${d.stockCoverDays.toFixed(1).replace('.', ',')}h`);
  }, [
    items,
    mode,
    activeStoreId,
    activeLocation,
    width,
    hasData,
    onSelectStore,
    onSelectLocation,
    onTooltip,
  ]);

  return (
    <section className="surface-card" aria-label="Visual 7 Kepatuhan Target Stock Cover">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            14 dari 50 toko gagal target 14 hari — termasuk tipe lokasi Airport (12,7 hari)
          </h3>
          <p className="chart-subtitle">
            <span>
              Visual 7 · Lollipop Target Compliance ·{' '}
              {mode === 'store'
                ? `${below14Count} dari ${totalEntities} toko < 14 hari`
                : `${totalEntities} tipe lokasi`}
            </span>
          </p>
        </div>

        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Dimensi grafik lollipop">
            <button
              type="button"
              className={`pill-toggle-btn${mode === 'store' ? ' active' : ''}`}
              onClick={() => onModeChange('store')}
            >
              Per Toko (15 Terendah)
            </button>
            <button
              type="button"
              className={`pill-toggle-btn${mode === 'location' ? ' active' : ''}`}
              onClick={() => onModeChange('location')}
            >
              Per Tipe Lokasi
            </button>
          </div>
        </div>
      </div>

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Grafik lollipop kepatuhan target stock cover" />
        )}
      </div>

      <div className="chart-footnote">
        <span>Klik titik toko atau tipe lokasi untuk memfilter tabel prioritas di bawah.</span>
        {(activeStoreId !== 'ALL' || activeLocation !== 'ALL') && (
          <button
            type="button"
            className="breadcrumb-btn"
            onClick={() => {
              if (mode === 'store') onSelectStore('ALL');
              else onSelectLocation('ALL');
            }}
          >
            Lepas Pilihan
          </button>
        )}
      </div>
    </section>
  );
}
