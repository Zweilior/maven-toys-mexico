import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { LayoutGrid } from 'lucide-react';
import { useContainerWidth } from '../../hooks/useContainerWidth';
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatDays,
  formatInteger,
  formatPercent,
} from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

const HEALTH_STYLE = {
  critical: {
    fill: 'var(--danger-bg)',
    stroke: 'var(--danger-fill)',
    title: 'var(--danger-text)',
    sub: 'var(--danger-text)',
  },
  healthy: {
    fill: 'var(--ok-bg)',
    stroke: 'var(--ok-fill)',
    title: 'var(--ok-text)',
    sub: 'var(--ok-text)',
  },
  overstock: {
    fill: 'var(--overstock-bg)',
    stroke: 'var(--overstock-fill)',
    title: 'var(--overstock-text)',
    sub: 'var(--overstock-text)',
  },
  no_sales: {
    fill: 'var(--neutral-bg)',
    stroke: 'var(--neutral-fill)',
    title: 'var(--neutral-text)',
    sub: 'var(--text-muted)',
  },
};

export default function InventoryTreemapChart({
  treemapData,
  mode,
  isDrilled,
  activeDrillLabel,
  onModeChange,
  onDrillDown,
  onResetDrill,
  onTooltip,
  onReset,
}) {
  const [containerRef, width] = useContainerWidth(560);
  const svgRef = useRef(null);

  const { totalValue, children } = treemapData;
  const hasData = children.length > 0;

  useEffect(() => {
    if (!hasData || !svgRef.current || width <= 0) return;

    const height = 278;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);

    const root = d3
      .hierarchy({ name: 'root', children })
      .sum((d) => d.inventoryValue ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    d3.treemap().size([width, height]).paddingInner(5).paddingOuter(2).round(true)(root);

    const leaves = root.leaves();

    const defs = svg.append('defs');
    leaves.forEach((leaf, idx) => {
      const w = Math.max(0, leaf.x1 - leaf.x0);
      const h = Math.max(0, leaf.y1 - leaf.y0);
      defs
        .append('clipPath')
        .attr('id', `tm-clip-${idx}`)
        .append('rect')
        .attr('width', Math.max(0, w - 6))
        .attr('height', Math.max(0, h - 4))
        .attr('rx', 6);
    });

    const cell = svg
      .selectAll('g.tm-cell')
      .data(leaves)
      .join('g')
      .attr('class', 'tm-cell')
      .attr('transform', (d) => `translate(${d.x0},${d.y0})`)
      .style('cursor', !isDrilled || mode === 'city' ? 'pointer' : 'default')
      .on('click', (_, leaf) => {
        onDrillDown(leaf.data);
      })
      .on('mousemove', (event, leaf) => {
        const d = leaf.data;
        const bandText =
          d.healthBand === 'critical'
            ? 'Di bawah target (<14 hari)'
            : d.healthBand === 'healthy'
              ? 'Sehat (14–60 hari)'
              : d.healthBand === 'overstock'
                ? 'Overstock (>60 hari)'
                : 'Tanpa Penjualan 91h';

        onTooltip({
          x: event.clientX,
          y: event.clientY,
          title: d.label,
          subtitle: `${d.sublabel} · Snapshot 30 Sep 2018`,
          rows: [
            {
              label: 'Inventory Value',
              value: `${formatCurrencyFull(d.inventoryValue)} (${formatPercent(d.sharePct, 1)})`,
              color: '#2563EB',
            },
            {
              label: 'Stock Cover Agregat',
              value: formatDays(d.stockCoverDays, 2),
              color: HEALTH_STYLE[d.healthBand]?.stroke ?? '#64748B',
            },
            { label: 'Status Stok', value: bandText, color: HEALTH_STYLE[d.healthBand]?.stroke },
            { label: 'Unit di Gudang', value: `${formatInteger(d.stockOnHand)} unit`, color: '#475569' },
            {
              label: 'Pasangan Zero Stock',
              value: `${formatInteger(d.zeroStockCount)} pasangan`,
              color: d.zeroStockCount > 0 ? '#DC2626' : '#64748B',
            },
          ],
          note: !isDrilled
            ? mode === 'category'
              ? 'Klik blok untuk drill-down ke daftar produk & cross-filter kategori.'
              : 'Klik blok untuk drill-down ke daftar toko & filter kota.'
            : mode === 'city'
              ? 'Klik toko untuk melihat rincian SKU di Tab 3.'
              : 'Klik breadcrumb di atas untuk kembali ke semua kategori.',
        });
      })
      .on('mouseleave', () => onTooltip(null));

    cell
      .append('rect')
      .attr('width', (d) => Math.max(0, d.x1 - d.x0))
      .attr('height', (d) => Math.max(0, d.y1 - d.y0))
      .attr('rx', 8)
      .attr('fill', (d) => (HEALTH_STYLE[d.data.healthBand] ?? HEALTH_STYLE.no_sales).fill)
      .attr('stroke', (d) => (HEALTH_STYLE[d.data.healthBand] ?? HEALTH_STYLE.no_sales).stroke)
      .attr('stroke-width', 1.3);

    const textG = cell
      .append('g')
      .attr('clip-path', (_, idx) => `url(#tm-clip-${idx})`)
      .style('pointer-events', 'none');

    textG.each(function renderLabels(d) {
      const w = d.x1 - d.x0;
      const h = d.y1 - d.y0;
      const st = HEALTH_STYLE[d.data.healthBand] ?? HEALTH_STYLE.no_sales;
      const group = d3.select(this);

      if (w < 46 || h < 24) return;

      const labelText =
        mode === 'city' && isDrilled
          ? d.data.label.replace(/^Maven Toys\s+/i, '')
          : d.data.label;

      const baseFontSize = w > 125 ? 12 : w > 95 ? 10.5 : 9.5;
      const charsFor = (fs) => Math.max(1, Math.floor((w - 14) / (fs * 0.56)));
      // Perkecil font (minimum 8,5) agar nama utuh muat sebelum dipotong
      let fontSize = baseFontSize;
      while (fontSize > 8.5 && labelText.length > charsFor(fontSize) && !(labelText.includes(' ') && h >= 58)) {
        fontSize -= 0.5;
      }
      const maxChars = charsFor(fontSize);
      const lines = [];
      if (labelText.length > maxChars && labelText.includes(' ') && h >= 58) {
        const words = labelText.split(' ');
        let line1 = '';
        let line2 = '';
        for (const word of words) {
          if (!line1 || `${line1} ${word}`.length <= maxChars) {
            line1 = line1 ? `${line1} ${word}` : word;
          } else {
            line2 = line2 ? `${line2} ${word}` : word;
          }
        }
        lines.push(line1);
        if (line2) {
          lines.push(line2.length > maxChars ? `${line2.slice(0, maxChars - 1)}…` : line2);
        }
      } else if (labelText.length <= maxChars) {
        lines.push(labelText);
      } else if (maxChars >= labelText.length * 0.75) {
        lines.push(`${labelText.slice(0, maxChars - 1)}…`);
      }
      // Jika nama hanya terlihat sepotong (<75%), label disembunyikan; tooltip tetap menampilkan nama lengkap.

      lines.forEach((ln, idx) => {
        group
          .append('text')
          .attr('x', 8)
          .attr('y', 17 + idx * 13)
          .attr('font-size', fontSize)
          .attr('font-weight', 700)
          .attr('fill', st.title)
          .text(ln);
      });

      const subStartY = 17 + lines.length * 13 + 3;

      if (w >= 72 && h >= subStartY + 6) {
        group
          .append('text')
          .attr('class', 'tabular-nums')
          .attr('x', 8)
          .attr('y', subStartY)
          .attr('font-size', 10)
          .attr('font-weight', 600)
          .attr('fill', st.sub)
          .text(
            `${formatCurrencyCompact(d.data.inventoryValue, 1)} (${formatPercent(d.data.sharePct, 0)})`
          );
      }

      if (w >= 86 && h >= subStartY + 21) {
        group
          .append('text')
          .attr('class', 'tabular-nums')
          .attr('x', 8)
          .attr('y', subStartY + 14)
          .attr('font-size', 9.5)
          .attr('font-weight', 600)
          .attr('fill', st.sub)
          .text(`SC: ${formatDays(d.data.stockCoverDays, 1)}`);
      }
    });
  }, [children, width, hasData, mode, isDrilled, onDrillDown, onTooltip]);

  const rootCrumb = mode === 'category' ? 'Semua Kategori' : 'Semua Kota';

  return (
    <section className="surface-card" aria-label="Visual 5 Treemap Nilai Persediaan">
      <div className="chart-card-head">
        <div className="chart-titles">
          <h3 className="chart-insight">
            <LayoutGrid size={17} strokeWidth={2} className="chart-title-icon" aria-hidden="true" />
            Komposisi Nilai Persediaan &amp; Stock Cover
          </h3>
          <p className="chart-subtitle">
            <span>Toys menahan 33% modal stok (USD 99,9K), sementara Art &amp; Crafts paling tipis (12,98 hari)</span>
          </p>
        </div>

        <div className="chart-controls">
          <div className="pill-toggle-group" role="group" aria-label="Mode hirarki Treemap">
            <button
              type="button"
              className={`pill-toggle-btn${mode === 'category' ? ' active' : ''}`}
              onClick={() => onModeChange('category')}
            >
              Kategori → Produk
            </button>
            <button
              type="button"
              className={`pill-toggle-btn${mode === 'city' ? ' active' : ''}`}
              onClick={() => onModeChange('city')}
            >
              Kota → Toko
            </button>
          </div>
        </div>
      </div>

      {/* Treemap Breadcrumb */}
      <div className="breadcrumb-bar">
        <div className="breadcrumb-trail">
          <span>Treemap Drill-Down:</span>
          {isDrilled ? (
            <>
              <button type="button" className="breadcrumb-btn" onClick={onResetDrill}>
                {rootCrumb}
              </button>
              <span>›</span>
              <span className="breadcrumb-current tabular-nums">
                {activeDrillLabel} ({formatCurrencyCompact(totalValue, 1)})
              </span>
            </>
          ) : (
            <span className="breadcrumb-current tabular-nums">
              {rootCrumb} ({formatCurrencyCompact(totalValue, 1)})
            </span>
          )}
        </div>
        <span className="breadcrumb-hint">
          {!isDrilled
            ? mode === 'category'
              ? 'Klik blok kategori untuk lihat produk'
              : 'Klik blok kota untuk lihat toko'
            : 'Klik breadcrumb root untuk kembali'}
        </span>
      </div>

      <div className="chart-body" ref={containerRef}>
        {!hasData ? (
          <EmptyState onReset={onReset} />
        ) : (
          <svg ref={svgRef} className="chart-svg" aria-label="Treemap komposisi nilai persediaan" />
        )}
      </div>

      <div className="chart-footnote">
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-swatch" style={{ backgroundColor: '#FEE2E2', border: '1px solid #EF4444' }} />
            Di bawah target (&lt;14h)
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ backgroundColor: '#DCFCE7', border: '1px solid #22C55E' }} />
            Sehat (14–60h)
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ backgroundColor: '#E0F2FE', border: '1px solid #0284C7' }} />
            Overstock (&gt;60h)
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ backgroundColor: 'var(--neutral-bg)', border: '1px solid var(--neutral-fill)' }} />
            Tanpa Sales 91h
          </span>
        </div>
      </div>
    </section>
  );
}