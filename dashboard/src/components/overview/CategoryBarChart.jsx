import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ChartBar } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatInteger,
  formatPercent,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';
import { buildCategoryInsight } from '../../utils/categoryInsight';

const METRICS = [
  { id: 'grossProfit', label: 'Gross Profit' },
  { id: 'revenue', label: 'Revenue' },
  { id: 'units', label: 'Units' },
  { id: 'marginPct', label: 'Margin %' },
];

export default function CategoryBarChart({
  data,
  metric,
  activeCategory,
  onMetricChange,
  onSelectCategory,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(460);
  const svgRef = useRef(null);

  const hasData = data.length > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const rowHeight = 46;
    const margin = { top: 8, right: 86, bottom: 24, left: 118 };
    const innerH = data.length * rowHeight;
    const height = innerH + margin.top + margin.bottom;
    const innerW = Math.max(100, width - margin.left - margin.right);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxVal = d3.max(data, (d) => d[metric]) ?? 1;
    const x = d3.scaleLinear().domain([0, maxVal * 1.12 || 1]).range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.category))
      .range([0, innerH])
      .padding(0.32);

    // Subtle vertical gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(4).tickSize(-innerH).tickFormat(''));

    // Category labels on Y axis
    g.append('g')
      .attr('class', 'd3-axis')
      .call(d3.axisLeft(y).tickSize(0))
      .call((axisG) => axisG.select('.domain').remove())
      .selectAll('text')
      .attr('fill', (d) =>
        activeCategory !== 'ALL' && d === activeCategory ? 'var(--cobalt-700)' : 'var(--text-primary)'
      )
      .attr('font-weight', (d) => (activeCategory !== 'ALL' && d === activeCategory ? 700 : 600))
      .attr('font-size', 12)
      .attr('dx', -8);

    // Track background bars (subtle Vessa feel)
    g.selectAll('.bar-track')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', (d) => y(d.category))
      .attr('width', innerW)
      .attr('height', y.bandwidth())
      .attr('rx', 7)
      .attr('fill', 'var(--chart-track)');

    // Value bars
    g.selectAll('.cat-bar')
      .data(data)
      .join('rect')
      .attr('class', 'cat-bar d3-bar-interactive')
      .attr('x', 0)
      .attr('y', (d) => y(d.category))
      .attr('width', (d) => Math.max(4, x(d[metric])))
      .attr('height', y.bandwidth())
      .attr('rx', 7)
      .attr('fill', (d, idx) => {
        if (activeCategory !== 'ALL') {
          return d.category === activeCategory ? '#2563EB' : 'var(--chart-bar-dim)';
        }
        return idx === 0 ? '#2563EB' : idx === 1 ? '#3B82F6' : '#93C5FD';
      })
      .attr('opacity', (d) =>
        activeCategory !== 'ALL' && d.category !== activeCategory ? 0.5 : 1
      )
      .on('click', (_, d) => {
        onSelectCategory(d.category === activeCategory ? 'ALL' : d.category);
      })
      .on('mousemove', (event, d) => {
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.category,
          subtitle: 'Klik bar untuk cross-filter kategori',
          rows: [
            { label: 'Gross Profit', value: formatCurrencyFull(d.grossProfit), color: '#2563EB' },
            { label: 'Revenue', value: formatCurrencyFull(d.revenue), color: '#3B82F6' },
            {
              label: 'Gross Profit Margin',
              value: formatPercent(d.marginPct, 2),
              color: d.marginPct >= 29.5 ? '#16A34A' : '#D97706',
            },
            { label: 'Units Sold', value: formatInteger(d.units), color: '#0D9488' },
          ],
          note:
            activeCategory === d.category
              ? 'Sedang aktif sebagai cross-filter (klik ulang untuk melepas).'
              : 'Klik untuk menyaring seluruh KPI dan grafik ke kategori ini.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    const formatBarLabel = (d) => {
      if (metric === 'marginPct') return formatPercent(d.marginPct, 1);
      if (metric === 'units') return `${formatInteger(d.units)}`;
      return formatCurrencyCompact(d[metric], 2).replace('USD ', '$');
    };

    // Value labels aligned cleanly in a right column outside the track
    g.selectAll('.bar-val')
      .data(data)
      .join('text')
      .attr('class', 'tabular-nums')
      .attr('x', innerW + 10)
      .attr('y', (d) => (y(d.category) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('font-size', 11.5)
      .attr('font-weight', (d, idx) =>
        activeCategory === d.category || (activeCategory === 'ALL' && idx === 0) ? 700 : 600
      )
      .attr('fill', (d) =>
        activeCategory !== 'ALL' && d.category !== activeCategory ? 'var(--text-faint)' : 'var(--text-secondary)'
      )
      .text(formatBarLabel);
  }, [data, metric, activeCategory, width, hasData, onSelectCategory, onTooltip]);

  return (
    <section className="surface-card" aria-label="Visual 2 Performa Kategori Produk">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <ChartBar size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Performa per Kategori Produk
          </h3>
        </div>

        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Metrik grafik kategori">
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

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Grafik batang horizontal kategori produk" />
        )}
      </div>

      <div className="chart-footnote">
        <span className="chart-insight-note">{buildCategoryInsight(data, metric)}</span>
        {activeCategory !== 'ALL' && (
          <span className="badge badge-cobalt">Cross-Filter: {activeCategory}</span>
        )}
      </div>
    </section>
  );
}