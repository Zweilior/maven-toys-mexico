export default function ChartTooltip({ tooltip }) {
  if (!tooltip) return null;

  const offset = 16;
  const estWidth = 285;
  const estHeight = 195;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  let left = tooltip.x + offset;
  let top = tooltip.y - 18;

  if (left + estWidth > vw - 14) {
    left = Math.max(14, tooltip.x - estWidth - offset);
  }
  if (top + estHeight > vh - 14) {
    top = Math.max(14, vh - estHeight - 14);
  }
  if (top < 14) top = 14;

  return (
    <div
      className="chart-tooltip"
      role="status"
      aria-live="polite"
      style={{ left: `${left}px`, top: `${top}px` }}
    >
      <div className="tooltip-header">{tooltip.title}</div>
      {tooltip.subtitle && <div className="tooltip-sub">{tooltip.subtitle}</div>}
      {tooltip.rows && tooltip.rows.length > 0 && (
        <div className="tooltip-rows">
          {tooltip.rows.map((row) => (
            <div className="tooltip-row" key={row.label}>
              <span className="tooltip-label">
                {row.color && (
                  <span className="status-dot" style={{ backgroundColor: row.color }} />
                )}
                <span>{row.label}</span>
              </span>
              <span className="tooltip-val">{row.value}</span>
            </div>
          ))}
        </div>
      )}
      {tooltip.note && <div className="tooltip-note">{tooltip.note}</div>}
    </div>
  );
}
