import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import { loadDashboardData } from './utils/dataLoader';
import {
  computeCategoryBreakdown,
  computeDiagnosticRows,
  computeKpis,
  computeLocationDrilldown,
  computeLollipopData,
  computeMonthlyTrend,
  computeProductScatter,
  computeStockDistribution,
  computeTreemapNodes,
  filterInventory,
  filterSales,
} from './utils/analytics';
import HeaderNav from './components/common/HeaderNav';
import GlobalFilterBar from './components/common/GlobalFilterBar';
import ChartTooltip from './components/common/ChartTooltip';
import KpiSection from './components/overview/KpiSection';
import TrendLineChart from './components/overview/TrendLineChart';
import CategoryBarChart from './components/overview/CategoryBarChart';
import LocationDrilldownChart from './components/analytical/LocationDrilldownChart';
import ProductScatterChart from './components/analytical/ProductScatterChart';
import InventoryTreemapChart from './components/analytical/InventoryTreemapChart';
import StockDistributionChart from './components/diagnostic/StockDistributionChart';
import TargetLollipopChart from './components/diagnostic/TargetLollipopChart';
import DiagnosticTable from './components/diagnostic/DiagnosticTable';

const DEFAULT_FILTERS = {
  startMonth: '2017-01',
  endMonth: '2018-09',
  city: 'ALL',
  location: 'ALL',
  storeId: 'ALL',
  category: 'ALL',
};

export default function App() {
  const [dataset, setDataset] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // Single Global State
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [trendMode, setTrendMode] = useState('revenue_profit');
  const [categoryMetric, setCategoryMetric] = useState('grossProfit');
  const [drillDimension, setDrillDimension] = useState('location');
  const [drillAggMode, setDrillAggMode] = useState('avg');
  const [drillStoreOrder, setDrillStoreOrder] = useState('top');
  const [drillMetric, setDrillMetric] = useState('grossProfit');
  const [drillSelectedParent, setDrillSelectedParent] = useState(null);
  const [scatterRefMode, setScatterRefMode] = useState('target');
  const [treemapMode, setTreemapMode] = useState('category');
  const [lollipopMode, setLollipopMode] = useState('store');
  const [tableSearch, setTableSearch] = useState('');
  const [tableStatusFilter, setTableStatusFilter] = useState('priority');
  const [tableSortKey, setTableSortKey] = useState('units91d');
  const [tableSortDir, setTableSortDir] = useState('desc');
  const [tooltip, setTooltip] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('maven-toys-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('maven-toys-theme', theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadDashboardData()
      .then((loaded) => {
        if (cancelled) return;
        setDataset(loaded);
        if (loaded.options.months.length > 0) {
          setFilters((prev) => ({
            ...prev,
            startMonth: loaded.options.months[0],
            endMonth: loaded.options.months[loaded.options.months.length - 1],
          }));
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err?.message ?? 'Gagal memuat dataset final.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cascading stores narrowed automatically by City and Location
  const availableStores = useMemo(() => {
    if (!dataset) return [];
    return dataset.options.stores.filter((st) => {
      if (filters.city !== 'ALL' && st.city !== filters.city) return false;
      if (filters.location !== 'ALL' && st.location !== filters.location) return false;
      return true;
    });
  }, [dataset, filters.city, filters.location]);

  // Unified filter update with cascading store validation
  const handleUpdateFilter = useCallback(
    (patch) => {
      setTooltip(null);
      setFilters((prev) => {
        const next = { ...prev, ...patch };
        if (dataset && next.storeId !== 'ALL') {
          const st = dataset.storeMap.get(next.storeId);
          if (
            !st ||
            (next.city !== 'ALL' && st.city !== next.city) ||
            (next.location !== 'ALL' && st.location !== next.location)
          ) {
            next.storeId = 'ALL';
          }
        }
        return next;
      });
      if ('city' in patch || 'location' in patch || 'storeId' in patch) {
        setDrillSelectedParent(null);
      }
    },
    [dataset]
  );

  const handlePeriodChange = useCallback((startMonth, endMonth) => {
    setFilters((prev) => {
      if (prev.startMonth === startMonth && prev.endMonth === endMonth) return prev;
      return { ...prev, startMonth, endMonth };
    });
  }, []);

  const handleSelectCategory = useCallback((nextCategory) => {
    setTooltip(null);
    setFilters((prev) => ({ ...prev, category: nextCategory }));
  }, []);

  const handleResetAll = useCallback(() => {
    setTooltip(null);
    const months = dataset?.options.months ?? [];
    setFilters({
      startMonth: months[0] ?? DEFAULT_FILTERS.startMonth,
      endMonth: months[months.length - 1] ?? DEFAULT_FILTERS.endMonth,
      city: 'ALL',
      location: 'ALL',
      storeId: 'ALL',
      category: 'ALL',
    });
    setDrillSelectedParent(null);
    setTableSearch('');
    setTableStatusFilter('priority');
    setTableSortKey('units91d');
    setTableSortDir('desc');
  }, [dataset]);

  const handleTabChange = useCallback((nextTab) => {
    setTooltip(null);
    setActiveTab(nextTab);
  }, []);

  const handleDrillDimensionChange = useCallback((nextDim) => {
    setTooltip(null);
    setDrillDimension(nextDim);
    setDrillSelectedParent(null);
  }, []);

  const handleJumpToStoreDiagnostic = useCallback((storeId) => {
    setTooltip(null);
    setFilters((prev) => ({ ...prev, storeId }));
    setDrillSelectedParent(null);
    setTableStatusFilter('ALL');
    setActiveTab('diagnostic');
  }, []);

  const handleTreemapDrillDown = useCallback(
    (nodeData) => {
      setTooltip(null);
      if (treemapMode === 'category') {
        if (filters.category === 'ALL') {
          setFilters((prev) => ({ ...prev, category: nodeData.key }));
        }
      } else if (filters.city === 'ALL') {
        setFilters((prev) => ({ ...prev, city: nodeData.key, storeId: 'ALL' }));
      } else {
        // Level 2 in city mode: clicking a store jumps to Tab 3
        handleJumpToStoreDiagnostic(nodeData.key);
      }
    },
    [treemapMode, filters.category, filters.city, handleJumpToStoreDiagnostic]
  );

  const handleTreemapResetDrill = useCallback(() => {
    setTooltip(null);
    if (treemapMode === 'category') {
      setFilters((prev) => ({ ...prev, category: 'ALL' }));
    } else {
      setFilters((prev) => ({ ...prev, city: 'ALL', storeId: 'ALL' }));
    }
  }, [treemapMode]);

  const handleSelectStatus = useCallback((nextStatus) => {
    setTooltip(null);
    setTableStatusFilter(nextStatus);
  }, []);

  const handleDrillIntoParent = useCallback((parent) => {
    setTooltip(null);
    setDrillSelectedParent(parent);
  }, []);

  const handleClearDrill = useCallback(() => {
    setTooltip(null);
    setDrillSelectedParent(null);
  }, []);

  const handleSelectStore = useCallback(
    (nextStoreId) => handleUpdateFilter({ storeId: nextStoreId }),
    [handleUpdateFilter]
  );

  const handleSelectLocation = useCallback(
    (nextLocation) => handleUpdateFilter({ location: nextLocation }),
    [handleUpdateFilter]
  );

  // Derived filtered facts
  const filteredSales = useMemo(
    () => (dataset ? filterSales(dataset.salesRows, filters) : []),
    [dataset, filters]
  );

  const salesWithoutPeriod = useMemo(
    () => (dataset ? filterSales(dataset.salesRows, filters, { ignorePeriod: true }) : []),
    [dataset, filters]
  );

  const salesWithoutCategory = useMemo(
    () => (dataset ? filterSales(dataset.salesRows, filters, { ignoreCategory: true }) : []),
    [dataset, filters]
  );

  const filteredInv = useMemo(
    () => (dataset ? filterInventory(dataset.inventoryRows, filters) : []),
    [dataset, filters]
  );

  const invWithoutCategory = useMemo(
    () => (dataset ? filterInventory(dataset.inventoryRows, filters, { ignoreCategory: true }) : []),
    [dataset, filters]
  );

  // Derived KPI & Visual Datasets
  const kpis = useMemo(() => computeKpis(filteredSales, filteredInv), [filteredSales, filteredInv]);

  const trendData = useMemo(
    () =>
      dataset
        ? computeMonthlyTrend(
            salesWithoutPeriod,
            dataset.options.months,
            filters.startMonth,
            filters.endMonth
          )
        : { allSeries: [], visibleSeries: [] },
    [dataset, salesWithoutPeriod, filters.startMonth, filters.endMonth]
  );

  const categoryData = useMemo(
    () => computeCategoryBreakdown(salesWithoutCategory, categoryMetric),
    [salesWithoutCategory, categoryMetric]
  );

  const drillData = useMemo(
    () =>
      computeLocationDrilldown(filteredSales, filteredInv, {
        dimension: drillDimension,
        aggMode: drillAggMode,
        storeOrder: drillStoreOrder,
        metric: drillMetric,
        selectedParent: drillSelectedParent,
      }),
    [
      filteredSales,
      filteredInv,
      drillDimension,
      drillAggMode,
      drillStoreOrder,
      drillMetric,
      drillSelectedParent,
    ]
  );

  const scatterData = useMemo(
    () =>
      dataset
        ? computeProductScatter(salesWithoutCategory, invWithoutCategory, dataset.productMap)
        : { points: [], avgRevenue: 0, avgMarginPct: 0 },
    [dataset, salesWithoutCategory, invWithoutCategory]
  );

  const isTreemapDrilled =
    (treemapMode === 'category' && filters.category !== 'ALL') ||
    (treemapMode === 'city' && filters.city !== 'ALL');

  const treemapData = useMemo(
    () => computeTreemapNodes(filteredInv, { mode: treemapMode, isDrilled: isTreemapDrilled }),
    [filteredInv, treemapMode, isTreemapDrilled]
  );

  const stockDistribution = useMemo(() => computeStockDistribution(filteredInv), [filteredInv]);

  const lollipopData = useMemo(
    () => computeLollipopData(filteredInv, lollipopMode),
    [filteredInv, lollipopMode]
  );

  const diagnosticRows = useMemo(
    () =>
      computeDiagnosticRows(filteredInv, {
        search: tableSearch,
        statusFilter: tableStatusFilter,
        sortKey: tableSortKey,
        sortDir: tableSortDir,
      }),
    [filteredInv, tableSearch, tableStatusFilter, tableSortKey, tableSortDir]
  );

  const hasDimensionFilter =
    filters.city !== 'ALL' ||
    filters.location !== 'ALL' ||
    filters.storeId !== 'ALL' ||
    filters.category !== 'ALL';

  const isPeriodCustom =
    dataset !== null &&
    dataset.options.months.length > 0 &&
    (filters.startMonth !== dataset.options.months[0] ||
      filters.endMonth !== dataset.options.months[dataset.options.months.length - 1]);

  const hasActiveFilters =
    isPeriodCustom ||
    hasDimensionFilter ||
    drillSelectedParent !== null ||
    tableStatusFilter !== 'priority' ||
    tableSearch.trim() !== '';

  if (loadError) {
    return (
      <main className="dashboard-shell">
        <div className="surface-card">
          <h2>Gagal Memuat Dataset Dashboard</h2>
          <p style={{ color: 'var(--text-muted)' }}>{loadError}</p>
        </div>
      </main>
    );
  }

  if (!dataset) {
    return (
      <main className="dashboard-shell">
        <div className="loading-state" role="status">
          <div className="loading-spinner" />
          <p>Memuat dataset final Maven Toys Mexico...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-shell">
      {/* Kerangka Persisten: Header & Navigasi 3 Tab */}
      <HeaderNav
        activeTab={activeTab}
        onChangeTab={handleTabChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Kerangka Persisten: Global Filter Bar */}
      <GlobalFilterBar
        filters={filters}
        options={dataset.options}
        availableStores={availableStores}
        storeMap={dataset.storeMap}
        isPeriodApplicable={activeTab !== 'diagnostic'}
        drillSelectedParent={drillSelectedParent}
        tableStatusFilter={tableStatusFilter}
        hasActiveFilters={hasActiveFilters}
        onUpdateFilter={handleUpdateFilter}
        onClearDrill={() => setDrillSelectedParent(null)}
        onResetTableStatus={() => setTableStatusFilter('priority')}
        onResetAll={handleResetAll}
      />

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="tab-content" role="tabpanel" aria-label="Executive Overview">
          <div className="tab-intro">
            <div>
              <h1>Executive Overview</h1>
            </div>
          </div>

          <KpiSection kpis={kpis} hasDimensionFilter={hasDimensionFilter} />

          <div className="chart-grid-overview">
            <TrendLineChart
              allSeries={trendData.allSeries}
              visibleSeries={trendData.visibleSeries}
              mode={trendMode}
              startMonth={filters.startMonth}
              endMonth={filters.endMonth}
              hasDimensionFilter={hasDimensionFilter}
              onModeChange={setTrendMode}
              onPeriodChange={handlePeriodChange}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />

            <CategoryBarChart
              data={categoryData}
              metric={categoryMetric}
              activeCategory={filters.category}
              onMetricChange={setCategoryMetric}
              onSelectCategory={handleSelectCategory}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICAL VIEW */}
      {activeTab === 'analytical' && (
        <div className="tab-content" role="tabpanel" aria-label="Analytical View">
          <div className="tab-intro">
            <div>
              <h1>Analytical View</h1>
            </div>
          </div>

          <LocationDrilldownChart
            drillData={drillData}
            dimension={drillDimension}
            aggMode={drillAggMode}
            storeOrder={drillStoreOrder}
            metric={drillMetric}
            selectedParent={drillSelectedParent}
            onDimensionChange={handleDrillDimensionChange}
            onAggModeChange={setDrillAggMode}
            onStoreOrderChange={setDrillStoreOrder}
            onMetricChange={setDrillMetric}
            onDrillIntoParent={handleDrillIntoParent}
            onClearDrill={handleClearDrill}
            onJumpToStoreDiagnostic={handleJumpToStoreDiagnostic}
            onTooltip={setTooltip}
            onReset={handleResetAll}
          />

          <div className="chart-grid-equal">
            <ProductScatterChart
              scatterData={scatterData}
              refMode={scatterRefMode}
              activeCategory={filters.category}
              categories={dataset.options.categories}
              onRefModeChange={setScatterRefMode}
              onSelectCategory={handleSelectCategory}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />

            <InventoryTreemapChart
              treemapData={treemapData}
              mode={treemapMode}
              isDrilled={isTreemapDrilled}
              activeDrillLabel={treemapMode === 'category' ? filters.category : filters.city}
              onModeChange={(nextMode) => {
                setTooltip(null);
                setTreemapMode(nextMode);
              }}
              onDrillDown={handleTreemapDrillDown}
              onResetDrill={handleTreemapResetDrill}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />
          </div>
        </div>
      )}

      {/* TAB 3: DETAIL & DIAGNOSTIC */}
      {activeTab === 'diagnostic' && (
        <div className="tab-content" role="tabpanel" aria-label="Detail and Diagnostic">
          <div className="tab-intro">
            <div>
              <h1>Detail &amp; Diagnostic</h1>
            </div>
          </div>

          <div className="chart-grid-equal">
            <StockDistributionChart
              data={stockDistribution}
              activeStatusFilter={tableStatusFilter}
              totalPairs={filteredInv.length}
              onSelectStatus={handleSelectStatus}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />

            <TargetLollipopChart
              lollipopData={lollipopData}
              mode={lollipopMode}
              activeStoreId={filters.storeId}
              activeLocation={filters.location}
              onModeChange={(nextMode) => {
                setTooltip(null);
                setLollipopMode(nextMode);
              }}
              onSelectStore={handleSelectStore}
              onSelectLocation={handleSelectLocation}
              onTooltip={setTooltip}
              onReset={handleResetAll}
            />
          </div>

          <DiagnosticTable
            rows={diagnosticRows}
            statusCounts={stockDistribution}
            totalPairs={filteredInv.length}
            search={tableSearch}
            statusFilter={tableStatusFilter}
            sortKey={tableSortKey}
            sortDir={tableSortDir}
            onSearchChange={setTableSearch}
            onStatusFilterChange={setTableStatusFilter}
            onSortChange={(k, d) => {
              setTableSortKey(k);
              setTableSortDir(d);
            }}
            onResetAll={handleResetAll}
          />
        </div>
      )}

      {/* Shared Floating Vessa-style Tooltip */}
      <ChartTooltip tooltip={tooltip} />
    </main>
  );
}
