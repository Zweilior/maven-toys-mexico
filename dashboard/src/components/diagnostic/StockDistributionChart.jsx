import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ChartBarStacked } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import {
  formatCurrencyFull,
  formatInteger,
  formatNumber,
  formatPercent,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

export default function StockDistributionChart({
  data,
  activeStatusFilter,
  totalPairs,
  onSelectStatus,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(560);
  const svgRef = useRef(null);

  const hasData = totalPairs > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const rowHeight = 40;
    const margin = { top: 8, right: 98, bottom: 18, left: 142 };
    const innerH = data.length * rowHeight;
    const height = innerH + margin.top + margin.bottom;
    const innerW = Math.max(90, width - margin.left - margin.right);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxCount = d3.max(data, (d) => d.count) ?? 1;
    const x = d3.scaleLinear().domain([0, maxCount || 1]).range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.key))
      .range([0, innerH])
      .padding(0.32);

    // Subtle gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(4).tickSize(-innerH).tickFormat(''));

    const byKey = new Map(data.map((d) => [d.key, d]));

    g.append('g')
      .attr('class', 'd3-axis')
      .call(
        d3
          .axisLeft(y)
          .tickSize(0)
          .tickFormat((k) => byKey.get(k)?.label ?? k)
      )
      .call((axisG) => axisG.select('.domain').remove())
      .selectAll('text')
      .attr('fill', (k) => {
        if (activeStatusFilter === k) return 'var(--text-primary)';
        if (k === 'zero_stock') return 'var(--danger-text)';
        if (k === 'critical' || k === 'warning') return 'var(--warn-text)';
        if (k === 'healthy') return 'var(--ok-text)';
        if (k === 'overstock') return 'var(--overstock-text)';
        return 'var(--text-secondary)';
      })
      .attr('font-weight', (k) => (activeStatusFilter === k ? 700 : 600))
      .attr('font-size', 11.5)
      .attr('dx', -8);

    // Track bars
    g.selectAll('.dist-track')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', (d) => y(d.key))
      .attr('width', innerW)
      .attr('height', y.bandwidth())
      .attr('rx', 6)
      .attr('fill', 'var(--chart-track)');

    const isHighlighted = (key) => {
      if (activeStatusFilter === 'ALL') return true;
      if (activeStatusFilter === 'priority') return key === 'zero_stock' || key === 'critical';
      return activeStatusFilter === key;
    };

    // Status bars
    g.selectAll('.dist-bar')
      .data(data)
      .join('rect')
      .attr('class', 'dist-bar d3-bar-interactive')
      .attr('x', 0)
      .attr('y', (d) => y(d.key))
      .attr('width', (d) => (d.count > 0 ? Math.max(5, x(d.count)) : 0))
      .attr('height', y.bandwidth())
      .attr('rx', 6)
      .attr('fill', (d) => d.color)
      .attr('opacity', (d) => (isHighlighted(d.key) ? 0.92 : 0.3))
      .on('click', (_, d) => {
        onSelectStatus(activeStatusFilter === d.key ? 'priority' : d.key);
      })
      .on('mousemove', (event, d) => {
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.label,
          subtitle: 'Snapshot 30 Sep 2018 · Klik untuk menyaring tabel',
          rows: [
            {
              label: 'Jumlah Pasangan',
              value: `${formatInteger(d.count)} (${formatPercent(d.pct, 1)})`,
              color: d.color,
            },
            { label: 'Inventory Value', value: formatCurrencyFull(d.invValue), color: '#2563EB' },
            {
              label: 'Demand Aktif (91h)',
              value: `${formatNumber(d.dailyDemand, 1)} unit/hari`,
              color: '#0D9488',
            },
          ],
          note:
            activeStatusFilter === d.key
              ? 'Sedang aktif memfilter tabel (klik ulang untuk kembali ke Prioritas).'
              : 'Klik batang untuk menampilkan status ini pada tabel prioritas di bawah.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    // Count & % labels aligned cleanly in a right column outside the track
    g.selectAll('.dist-label')
      .data(data)
      .join('text')
      .attr('class', 'tabular-nums')
      .attr('x', innerW + 10)
      .attr('y', (d) => (y(d.key) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('font-size', 11)
      .attr('font-weight', (d) => (isHighlighted(d.key) ? 700 : 500))
      .attr('fill', (d) => (isHighlighted(d.key) ? 'var(--text-primary)' : 'var(--text-faint)'))
      .text((d) => `${formatInteger(d.count)} (${formatPercent(d.pct, 1)})`);
  }, [data, activeStatusFilter, totalPairs, width, hasData, onSelectStatus, onTooltip]);

  return (
    <section className="surface-card" aria-label="Visual 6 Distribusi Kesehatan Stok">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <ChartBarStacked size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Distribusi Status Kesehatan Stok
          </h3>
          <p className="chart-subtitle">
            <span>Seluruh 77 pasangan stok nol masih aktif terjual (~82 unit/hari), plus 290 pasangan kritis &lt;7 hari</span>
          </p>
        </div>
      </div>

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Distribusi 6 status kesehatan persediaan" />
        )}
      </div>

      <div className="chart-footnote">
        <span>Klik salah satu batang status untuk menyaring Tabel Prioritas Diagnostik di bawah.</span>
        {activeStatusFilter !== 'priority' && (
          <button
            type="button"
            className="breadcrumb-btn"
            onClick={() => onSelectStatus('priority')}
          >
            Kembali ke Prioritas
          </button>
        )}
      </div>
    </section>
  );
}
