import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ChartScatter } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import { CATEGORY_COLORS, TARGETS } from '../../utils/analytics';
import {
  formatAxisCompact,
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatPercent,
} from '../../utils/formatters';
import { placeLabels } from '../../utils/labelPlacement';
import EmptyState from '../common/EmptyState';

const FEATURED_LABELS = new Set(['Colorbuds', 'Lego Bricks', 'Action Figure']);

export default function ProductScatterChart({
  scatterData,
  refMode,
  activeCategory,
  categories,
  onRefModeChange,
  onSelectCategory,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(560);
  const svgRef = useRef(null);

  const { points, avgRevenue, avgMarginPct } = scatterData;
  const hasData = points.length > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const height = 315;
    const margin = { top: 24, right: 24, bottom: 42, left: 52 };
    const innerW = Math.max(140, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxRev = d3.max(points, (d) => d.revenue) ?? 1;
    const minMargin = d3.min(points, (d) => d.marginPct) ?? 0;
    const maxMargin = d3.max(points, (d) => d.marginPct) ?? 60;
    const maxUnits = d3.max(points, (d) => d.units) ?? 1;

    const refMargin = refMode === 'target' ? TARGETS.marginPct : avgMarginPct;

    const x = d3.scaleLinear().domain([0, maxRev * 1.1]).nice().range([0, innerW]);
    const y = d3
      .scaleLinear()
      .domain([
        Math.max(0, Math.floor((Math.min(minMargin, refMargin) - 5) / 5) * 5),
        Math.ceil((Math.max(maxMargin, refMargin) + 6) / 5) * 5,
      ])
      .nice()
      .range([innerH, 0]);
    const r = d3.scaleSqrt().domain([0, maxUnits]).range([4.5, 16]);

    // Gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(''));
    g.append('g')
      .attr('class', 'd3-grid')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-innerH).tickFormat(''));

    // Axes
    g.append('g')
      .attr('class', 'd3-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat((v) => formatAxisCompact(v, true)).tickSizeOuter(0));

    g.append('g')
      .attr('class', 'd3-axis')
      .call(d3.axisLeft(y).ticks(5).tickFormat((v) => `${v}%`).tickSizeOuter(0));

    // Axis titles
    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 34)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--text-muted)')
      .attr('font-size', 11)
      .attr('font-weight', 600)
      .text('Revenue per Produk (USD) →');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerH / 2)
      .attr('y', -38)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--text-muted)')
      .attr('font-size', 11)
      .attr('font-weight', 600)
      .text('Gross Profit Margin (%)');

    // Quadrant Reference Lines
    const yRef = y(refMargin);
    const xRef = x(avgRevenue);

    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', yRef)
      .attr('y2', yRef)
      .attr('stroke', '#D97706')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '5 4');

    g.append('text')
      .attr('x', innerW - 4)
      .attr('y', yRef - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#B45309')
      .attr('font-size', 10.5)
      .attr('font-weight', 600)
      .text(
        refMode === 'target'
          ? 'Target Margin 29,5%'
          : `Rata-rata Margin ${formatPercent(avgMarginPct, 1)}`
      );

    g.append('line')
      .attr('x1', xRef)
      .attr('x2', xRef)
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', 'var(--border-strong)')
      .attr('stroke-width', 1.2)
      .attr('stroke-dasharray', '4 4');

    g.append('text')
      .attr('x', Math.min(xRef + 6, innerW - 95))
      .attr('y', 12)
      .attr('fill', 'var(--text-muted)')
      .attr('font-size', 10)
      .attr('font-weight', 600)
      .text('Rata-rata Revenue');

    // Sort larger bubbles first so smaller bubbles remain hoverable on top
    const orderedPoints = [...points].sort((a, b) => b.units - a.units);

    g.selectAll('.scatter-dot')
      .data(orderedPoints)
      .join('circle')
      .attr('class', 'scatter-dot')
      .attr('cx', (d) => x(d.revenue))
      .attr('cy', (d) => y(d.marginPct))
      .attr('r', (d) => r(d.units))
      .attr('fill', (d) => CATEGORY_COLORS[d.category] ?? '#2563EB')
      .attr('fill-opacity', (d) =>
        activeCategory !== 'ALL' && d.category !== activeCategory ? 0.14 : 0.78
      )
      .attr('stroke', (d) =>
        activeCategory !== 'ALL' && d.category === activeCategory ? 'var(--text-primary)' : 'var(--bg-card)'
      )
      .attr('stroke-width', (d) =>
        activeCategory !== 'ALL' && d.category === activeCategory ? 1.8 : 1.3
      )
      .style('cursor', 'pointer')
      .on('click', (_, d) => {
        onSelectCategory(d.category === activeCategory ? 'ALL' : d.category);
      })
      .on('mousemove', (event, d) => {
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.productName,
          subtitle: `Kategori: ${d.category} · Harga ${formatCurrencyFull(d.unitPrice)} / Biaya ${formatCurrencyFull(d.unitCost)}`,
          rows: [
            { label: 'Revenue', value: formatCurrencyFull(d.revenue), color: '#2563EB' },
            { label: 'Gross Profit', value: formatCurrencyFull(d.grossProfit), color: '#1D4ED8' },
            {
              label: 'Gross Profit Margin',
              value: formatPercent(d.marginPct, 2),
              color: d.marginPct >= TARGETS.marginPct ? '#16A34A' : '#DC2626',
            },
            { label: 'Units Sold', value: formatInteger(d.units), color: '#0D9488' },
            {
              label: 'Stock Cover (30 Sep 2018)',
              value: formatDays(d.stockCoverDays, 1),
              color:
                d.stockCoverDays !== null && d.stockCoverDays < 14 ? '#DC2626' : '#16A34A',
            },
            {
              label: 'Toko Zero Stock',
              value: `${d.zeroStockStores} toko`,
              color: d.zeroStockStores > 0 ? '#DC2626' : '#64748B',
            },
          ],
          note: 'Klik titik untuk cross-filter kategori produk ini.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    // Callout labels for key outlier products (or top 2 when filtered)
    const visibleActive = orderedPoints.filter(
      (d) => activeCategory === 'ALL' || d.category === activeCategory
    );
    const topByRev = [...visibleActive].sort((a, b) => b.revenue - a.revenue).slice(0, 2);
    const labelTargets = visibleActive.filter(
      (d) => FEATURED_LABELS.has(d.productName) || topByRev.some((t) => t.productId === d.productId)
    );

    const uniqueTargets = Array.from(
      new Map(labelTargets.map((d) => [d.productId, d])).values()
    ).slice(0, 4);

    // Posisi label dihitung dengan penghindaran tabrakan (lihat utils/labelPlacement.js)
    const labelLayout = placeLabels(
      uniqueTargets.map((d) => ({
        x: x(d.revenue),
        y: y(d.marginPct),
        r: r(d.units),
        text: `${d.productName} (${formatPercent(d.marginPct, 1)})`,
      })),
      { innerW }
    ).map((pos, i) => ({ ...pos, marginPct: uniqueTargets[i].marginPct }));

    g.selectAll('.scatter-label')
      .data(labelLayout)
      .join('text')
      .attr('x', (d) => d.x)
      .attr('y', (d) => d.y)
      .attr('text-anchor', (d) => d.anchor)
      .attr('font-size', 10.5)
      .attr('font-weight', 700)
      .attr('fill', (d) => (d.marginPct < TARGETS.marginPct ? 'var(--danger-text)' : 'var(--text-primary)'))
      .style('pointer-events', 'none')
      .text((d) => d.text);
  }, [points, avgRevenue, avgMarginPct, refMode, activeCategory, width, hasData, onSelectCategory, onTooltip]);

  return (
    <section className="surface-card" aria-label="Visual 4 Portofolio 35 Produk">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <ChartScatter size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Portofolio Produk: Revenue vs Margin
          </h3>
          <p className="chart-subtitle">
            <span>
              Colorbuds menyumbang 21% laba (margin 53,4%), sedangkan Lego Bricks beromzet #1 namun bermargin 12,5%
            </span>
          </p>
        </div>

        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Garis referensi kuadran">
            <button
              type="button"
              className={`pill-toggle-btn${refMode === 'target' ? ' active' : ''}`}
              onClick={() => onRefModeChange('target')}
            >
              Target
            </button>
            <button
              type="button"
              className={`pill-toggle-btn${refMode === 'average' ? ' active' : ''}`}
              onClick={() => onRefModeChange('average')}
            >
              Rata-rata
            </button>
          </div>
        </div>
      </div>

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Scatter plot 35 produk Revenue vs Margin" />
        )}
      </div>

      <div className="chart-footnote">
        <div className="chart-legend">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const isDimmed = activeCategory !== 'ALL' && !isActive;
            return (
              <button
                key={cat}
                type="button"
                className={`legend-item interactive${isActive ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
                style={{ background: isActive ? undefined : 'transparent' }}
                onClick={() => onSelectCategory(isActive ? 'ALL' : cat)}
              >
                <span
                  className="legend-dot"
                  style={{ backgroundColor: CATEGORY_COLORS[cat] ?? '#2563EB' }}
                />
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}