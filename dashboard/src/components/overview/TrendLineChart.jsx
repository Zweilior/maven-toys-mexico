import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ChartLine } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import { TARGETS } from '../../utils/analytics';
import {
  formatAxisCompact,
  formatCurrencyFull,
  formatInteger,
  formatPercent,
  formatYearMonthLong,
  formatYearMonthShort,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

const MODES = [
  { id: 'revenue_profit', label: 'Revenue & Profit' },
  { id: 'margin', label: 'Margin %' },
  { id: 'units', label: 'Units Sold' },
];

export default function TrendLineChart({
  allSeries,
  visibleSeries,
  mode,
  startMonth,
  endMonth,
  hasDimensionFilter,
  onModeChange,
  onPeriodChange,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(680);
  const mainSvgRef = useRef(null);
  const brushSvgRef = useRef(null);
  const isProgrammaticBrush = useRef(false);

  const hasData = visibleSeries.some((d) => d.hasData);

  // Main multi-series chart rendering
  useEffect(() => {
    if (!hasData || !mainSvgRef.current || width <= 0) return;

    const height = 258;
    const margin = { top: 20, right: 20, bottom: 32, left: 60 };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(mainSvgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const defs = svg.append('defs');
    const gradId = 'cobaltAreaGrad';
    const grad = defs
      .append('linearGradient')
      .attr('id', gradId)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#2563EB').attr('stop-opacity', 0.16);
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#2563EB').attr('stop-opacity', 0.0);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint()
      .domain(visibleSeries.map((d) => d.yearMonth))
      .range([0, innerW])
      .padding(0.2);

    let yMax;
    let yMin = 0;
    if (mode === 'revenue_profit') {
      const dataMax = d3.max(visibleSeries, (d) => d.revenue) ?? 0;
      const targetRef = !hasDimensionFilter ? TARGETS.monthlyRevenue : 0;
      yMax = Math.max(dataMax, targetRef) * 1.12 || 1000;
    } else if (mode === 'margin') {
      const dataMax = d3.max(visibleSeries, (d) => d.marginPct) ?? 35;
      const dataMin = d3.min(visibleSeries, (d) => d.marginPct) ?? 20;
      yMin = Math.max(0, Math.floor((Math.min(dataMin, TARGETS.marginPct) - 3) / 5) * 5);
      yMax = Math.ceil((Math.max(dataMax, TARGETS.marginPct) + 3) / 5) * 5;
    } else {
      yMax = (d3.max(visibleSeries, (d) => d.units) ?? 100) * 1.12 || 100;
    }

    const y = d3.scaleLinear().domain([yMin, yMax]).nice().range([innerH, 0]);

    // Horizontal gridlines
    g.append('g')
      .attr('class', 'd3-grid')
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(''));

    // X Axis (auto-thin ticks if narrow)
    const tickEvery = visibleSeries.length > 14 && innerW < 520 ? 3 : visibleSeries.length > 10 ? 2 : 1;
    const xTicks = visibleSeries
      .map((d) => d.yearMonth)
      .filter((_, i) => i % tickEvery === 0 || i === visibleSeries.length - 1);

    g.append('g')
      .attr('class', 'd3-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickValues(xTicks).tickFormat(formatYearMonthShort).tickSizeOuter(0));

    // Y Axis
    const yTickFormatter = (val) => {
      if (mode === 'margin') return `${val}%`;
      if (mode === 'units') return formatAxisCompact(val, false);
      return formatAxisCompact(val, true);
    };

    g.append('g')
      .attr('class', 'd3-axis')
      .call(d3.axisLeft(y).ticks(5).tickFormat(yTickFormatter).tickSizeOuter(0));

    // Reference Target Line (placed with crisp white halo to never clash with data curves)
    if (mode === 'revenue_profit' && !hasDimensionFilter) {
      const ty = y(TARGETS.monthlyRevenue);
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerW)
        .attr('y1', ty)
        .attr('y2', ty)
        .attr('stroke', '#D97706')
        .attr('stroke-width', 1.4)
        .attr('stroke-dasharray', '5 4');

      g.append('text')
        .attr('x', 8)
        .attr('y', ty - 7)
        .attr('text-anchor', 'start')
        .attr('fill', '#B45309')
        .attr('font-size', 10.5)
        .attr('font-weight', 700)
        .attr('paint-order', 'stroke')
        .attr('stroke', 'var(--bg-card)')
        .attr('stroke-width', 4)
        .attr('stroke-linejoin', 'round')
        .text('Target USD 773,6K/bln');
    } else if (mode === 'margin') {
      const ty = y(TARGETS.marginPct);
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerW)
        .attr('y1', ty)
        .attr('y2', ty)
        .attr('stroke', '#D97706')
        .attr('stroke-width', 1.4)
        .attr('stroke-dasharray', '5 4');

      g.append('text')
        .attr('x', innerW - 4)
        .attr('y', ty - 7)
        .attr('text-anchor', 'end')
        .attr('fill', '#B45309')
        .attr('font-size', 10.5)
        .attr('font-weight', 700)
        .attr('paint-order', 'stroke')
        .attr('stroke', 'var(--bg-card)')
        .attr('stroke-width', 4)
        .attr('stroke-linejoin', 'round')
        .text('Target Margin 29,5%');
    }

    const primaryAccessor =
      mode === 'revenue_profit'
        ? (d) => d.revenue
        : mode === 'margin'
          ? (d) => d.marginPct
          : (d) => d.units;

    // Area under primary series
    const areaGen = d3
      .area()
      .x((d) => x(d.yearMonth))
      .y0(innerH)
      .y1((d) => y(primaryAccessor(d)))
      .curve(d3.curveMonotoneX);

    g.append('path').datum(visibleSeries).attr('fill', `url(#${gradId})`).attr('d', areaGen);

    // Primary line (Cobalt Blue)
    const primaryLine = d3
      .line()
      .x((d) => x(d.yearMonth))
      .y((d) => y(primaryAccessor(d)))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(visibleSeries)
      .attr('fill', 'none')
      .attr('stroke', '#2563EB')
      .attr('stroke-width', 2.5)
      .attr('d', primaryLine);

    // Secondary dashed line (Gross Profit) in revenue_profit mode
    if (mode === 'revenue_profit') {
      const profitLine = d3
        .line()
        .x((d) => x(d.yearMonth))
        .y((d) => y(d.grossProfit))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(visibleSeries)
        .attr('fill', 'none')
        .attr('stroke', 'var(--text-secondary)')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '5 4')
        .attr('d', profitLine);
    }

    // Subtle dots on each month
    g.selectAll('.primary-dot')
      .data(visibleSeries)
      .join('circle')
      .attr('class', 'primary-dot')
      .attr('cx', (d) => x(d.yearMonth))
      .attr('cy', (d) => y(primaryAccessor(d)))
      .attr('r', 3)
      .attr('fill', 'var(--bg-card)')
      .attr('stroke', '#2563EB')
      .attr('stroke-width', 2);

    // Interactive hover elements
    const hoverLine = g
      .append('line')
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', 'var(--text-faint)')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3 3')
      .style('opacity', 0);

    const hoverDotPrimary = g
      .append('circle')
      .attr('r', 5)
      .attr('fill', '#2563EB')
      .attr('stroke', 'var(--bg-card)')
      .attr('stroke-width', 2)
      .style('opacity', 0);

    const hoverDotProfit = g
      .append('circle')
      .attr('r', 4.5)
      .attr('fill', 'var(--text-secondary)')
      .attr('stroke', 'var(--bg-card)')
      .attr('stroke-width', 2)
      .style('opacity', 0);

    // Pointer overlay for crisp nearest-month hover
    const xPositions = visibleSeries.map((d) => x(d.yearMonth));

    g.append('rect')
      .attr('width', innerW)
      .attr('height', innerH)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mousemove', (event) => {
        const [mx] = d3.pointer(event);
        let nearestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < xPositions.length; i += 1) {
          const dist = Math.abs(xPositions[i] - mx);
          if (dist < minDist) {
            minDist = dist;
            nearestIdx = i;
          }
        }

        const d = visibleSeries[nearestIdx];
        if (!d) return;
        const cx = x(d.yearMonth);

        hoverLine.attr('x1', cx).attr('x2', cx).style('opacity', 1);
        hoverDotPrimary.attr('cx', cx).attr('cy', y(primaryAccessor(d))).style('opacity', 1);
        if (mode === 'revenue_profit') {
          hoverDotProfit.attr('cx', cx).attr('cy', y(d.grossProfit)).style('opacity', 1);
        } else {
          hoverDotProfit.style('opacity', 0);
        }

        const marginGap = d.marginPct - TARGETS.marginPct;
        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: formatYearMonthLong(d.yearMonth),
          subtitle: `${formatInteger(d.transactions)} transaksi`,
          rows: [
            { label: 'Revenue', value: formatCurrencyFull(d.revenue), color: '#2563EB' },
            { label: 'Gross Profit', value: formatCurrencyFull(d.grossProfit), color: '#475569' },
            {
              label: 'Gross Profit Margin',
              value: formatPercent(d.marginPct, 2),
              color: d.marginPct >= TARGETS.marginPct ? '#16A34A' : '#D97706',
            },
            { label: 'Units Sold', value: formatInteger(d.units), color: '#0D9488' },
          ],
          note:
            mode === 'margin'
              ? `Selisih dari target 29,5%: ${marginGap >= 0 ? '+' : ''}${marginGap.toFixed(2).replace('.', ',')} pp`
              : mode === 'revenue_profit' && !hasDimensionFilter
                ? d.revenue >= TARGETS.monthlyRevenue
                  ? 'Di atas target bulanan USD 773,6K'
                  : 'Di bawah target bulanan USD 773,6K'
                : 'Tarik strip D3 Brush di bawah untuk menyaring rentang bulan.',
        });
      })
      .on('mouseleave', () => {
        hoverLine.style('opacity', 0);
        hoverDotPrimary.style('opacity', 0);
        hoverDotProfit.style('opacity', 0);
        onTooltip(null);
      });
  }, [visibleSeries, mode, width, hasData, hasDimensionFilter, onTooltip]);

  // D3 Brush Timeline Strip (all 21 months)
  useEffect(() => {
    if (!brushSvgRef.current || width <= 0 || allSeries.length === 0) return;

    const height = 52;
    const margin = { top: 6, right: 20, bottom: 20, left: 60 };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(brushSvgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const xBand = d3
      .scaleBand()
      .domain(allSeries.map((d) => d.yearMonth))
      .range([0, innerW])
      .padding(0.05);

    const yMini = d3
      .scaleLinear()
      .domain([0, (d3.max(allSeries, (d) => d.revenue) ?? 1) * 1.1])
      .range([innerH, 0]);

    // Mini track background
    g.append('rect')
      .attr('width', innerW)
      .attr('height', innerH)
      .attr('rx', 6)
      .attr('fill', 'var(--bg-subtle)')
      .attr('stroke', '#E6E8EE');

    // Mini sparkline area inside brush
    const miniArea = d3
      .area()
      .x((d) => (xBand(d.yearMonth) ?? 0) + xBand.bandwidth() / 2)
      .y0(innerH)
      .y1((d) => yMini(d.revenue))
      .curve(d3.curveMonotoneX);

    g.append('path').datum(allSeries).attr('fill', '#DBEAFE').attr('d', miniArea);

    const miniLine = d3
      .line()
      .x((d) => (xBand(d.yearMonth) ?? 0) + xBand.bandwidth() / 2)
      .y((d) => yMini(d.revenue))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(allSeries)
      .attr('fill', 'none')
      .attr('stroke', '#60A5FA')
      .attr('stroke-width', 1.3)
      .attr('d', miniLine);

    // Axis ticks at start, middle, end
    const axisMonths = [
      allSeries[0]?.yearMonth,
      allSeries[Math.floor(allSeries.length / 2)]?.yearMonth,
      allSeries[allSeries.length - 1]?.yearMonth,
    ].filter(Boolean);

    g.append('g')
      .attr('class', 'd3-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(xBand)
          .tickValues(axisMonths)
          .tickFormat(formatYearMonthShort)
          .tickSizeOuter(0)
      );

    const brush = d3
      .brushX()
      .extent([
        [0, 0],
        [innerW, innerH],
      ])
      .on('end', (event) => {
        if (isProgrammaticBrush.current) return;
        if (!event.selection) {
          const first = allSeries[0].yearMonth;
          const last = allSeries[allSeries.length - 1].yearMonth;
          if (startMonth !== first || endMonth !== last) {
            onPeriodChange(first, last);
          }
          return;
        }
        const [x0, x1] = event.selection;
        const selected = allSeries.filter((d) => {
          const center = (xBand(d.yearMonth) ?? 0) + xBand.bandwidth() / 2;
          return center >= x0 && center <= x1;
        });
        if (selected.length > 0) {
          const nextStart = selected[0].yearMonth;
          const nextEnd = selected[selected.length - 1].yearMonth;
          if (nextStart !== startMonth || nextEnd !== endMonth) {
            onPeriodChange(nextStart, nextEnd);
          }
        }
      });

    const brushG = g.append('g').attr('class', 'd3-brush').call(brush);

    // Sync brush visual selection with current global startMonth & endMonth
    const sPos = xBand(startMonth);
    const ePos = xBand(endMonth);
    if (sPos !== undefined && ePos !== undefined) {
      isProgrammaticBrush.current = true;
      brushG.call(brush.move, [sPos, ePos + xBand.bandwidth()]);
      isProgrammaticBrush.current = false;
    }
  }, [allSeries, startMonth, endMonth, width, onPeriodChange]);

  const chartTitle =
    mode === 'margin'
      ? 'Tren Gross Profit Margin Bulanan'
      : mode === 'units'
        ? 'Tren Volume Penjualan Bulanan'
        : 'Tren Revenue & Gross Profit Bulanan';

  const insightSubtitle =
    mode === 'margin'
      ? 'Gross Profit Margin turun dari 29,5% (2017) ke 26,2% pada Jan–Sep 2018'
      : mode === 'units'
        ? 'Volume penjualan melonjak musiman pada Des 2017 dan puncak Q1–Q2 2018'
        : 'Pendapatan memuncak pada Des 2017 & Mar 2018, namun margin tertekan pada 2018';

  return (
    <section className="surface-card" aria-label="Visual 1 Tren Bulanan">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <ChartLine size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            {chartTitle}
          </h3>
        </div>

        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Mode tampilan grafik tren">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`pill-toggle-btn${mode === m.id ? ' active' : ''}`}
                onClick={() => onModeChange(m.id)}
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
          <>
            <svg ref={mainSvgRef} className="chart-svg" aria-label="Grafik tren bulanan penjualan" />
            <div style={{ marginTop: '4px' }}>
              <svg ref={brushSvgRef} className="chart-svg" aria-label="D3 Brush pilih rentang periode" />
            </div>
          </>
        )}
      </div>

      <div className="chart-footnote">
        <div className="chart-legend">
          {mode === 'revenue_profit' && (
            <>
              <span className="legend-item">
                <span className="legend-line" style={{ backgroundColor: '#2563EB' }} />
                Revenue (garis penuh)
              </span>
              <span className="legend-item">
                <span className="legend-line dashed" style={{ color: 'var(--text-secondary)' }} />
                Gross Profit (garis putus)
              </span>
              {!hasDimensionFilter && (
                <span className="legend-item">
                  <span className="legend-line dashed" style={{ color: '#D97706' }} />
                  Target USD 773,6K/bln
                </span>
              )}
            </>
          )}
          {mode === 'margin' && (
            <>
              <span className="legend-item">
                <span className="legend-line" style={{ backgroundColor: '#2563EB' }} />
                Gross Profit Margin (%)
              </span>
              <span className="legend-item">
                <span className="legend-line dashed" style={{ color: '#D97706' }} />
                Target Strategis 29,5%
              </span>
            </>
          )}
          {mode === 'units' && (
            <span className="legend-item">
              <span className="legend-line" style={{ backgroundColor: '#2563EB' }} />
              Units Sold per Bulan
            </span>
          )}
        </div>
        <span className="chart-insight-note">{insightSubtitle}</span>
      </div>
    </section>
  );
}
