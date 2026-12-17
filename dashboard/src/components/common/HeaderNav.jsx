import { Moon, Sun } from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytical', label: 'Analytical View' },
  { id: 'diagnostic', label: 'Diagnostic' },
];

export default function HeaderNav({ activeTab, onChangeTab, theme = 'light', onToggleTheme }) {
  const isDark = theme === 'dark';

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
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={isDark ? 'Mode Gelap (klik untuk Mode Terang)' : 'Mode Terang (klik untuk Mode Gelap)'}
          className={`theme-toggle${isDark ? ' is-dark' : ''}`}
          onClick={onToggleTheme}
        >
          <span className="theme-toggle-thumb" aria-hidden="true" />
          <span className={`theme-toggle-icon${!isDark ? ' is-active' : ''}`} aria-hidden="true">
            <Sun size={15} strokeWidth={2.1} />
          </span>
          <span className={`theme-toggle-icon${isDark ? ' is-active' : ''}`} aria-hidden="true">
            <Moon size={15} strokeWidth={2.1} />
          </span>
        </button>
      </div>
    </header>
  );
}
