const TABS = [
  { id: 'overview', label: '1. Executive Overview' },
  { id: 'analytical', label: '2. Analytical View' },
  { id: 'diagnostic', label: '3. Detail & Diagnostic' },
];

export default function HeaderNav({ activeTab, onChangeTab }) {
  return (
    <header className="top-header">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="10" width="5" height="11" rx="1.5" fill="currentColor" fillOpacity="0.6" />
            <rect x="9.5" y="6" width="5" height="15" rx="1.5" fill="currentColor" fillOpacity="0.85" />
            <rect x="16" y="3" width="5" height="18" rx="1.5" fill="currentColor" />
          </svg>
        </div>
        <div className="brand-text">
          <div className="brand-title">Maven Toys Mexico</div>
          <div className="brand-subtitle">Sales &amp; Inventory Business Intelligence</div>
        </div>
      </div>

      <nav className="top-pill-nav" role="tablist" aria-label="Navigasi Tab Dashboard">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`top-pill-btn${isActive ? ' active' : ''}`}
              onClick={() => onChangeTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className="header-meta">
        <span className="badge badge-cobalt">Sales: Jan 2017 – Sep 2018</span>
        <span className="badge badge-warn">Snapshot Stok: 30 Sep 2018</span>
      </div>
    </header>
  );
}
