/**
 * Pure BI analytics engine for Maven Toys Mexico Dashboard.
 * Zero DOM/D3 dependencies so every formula can be unit-tested directly in Node.js.
 */

export const TARGETS = {
  monthlyRevenue: 773_600, // KPI 1: >= USD 773.600/bulan (baseline Jan-Sep 2018)
  monthlyGrossProfit: 228_200, // KPI 2: >= USD 228.200/bulan (= 773.600 x 29,5%)
  marginPct: 29.5, // KPI 3: >= 29,5% (acuan Jan-Sep 2017)
  monthlyUnits: 60_119, // KPI 4: >= 60.119 unit/bulan (baseline Jan-Sep 2018)
  zeroStockRatePct: 2.7, // KPI 5: <= 2,7%
  stockCoverOverall: 20, // KPI 6: >= 20 hari agregat
  stockCoverStore: 14, // KPI 6: >= 14 hari tiap toko
  inventoryValueMax: 313_000, // KPI 7: <= USD 313.000 (batas indikatif simulasi, bukan target historis)
};

export const CATEGORY_COLORS = {
  Toys: '#2563EB',
  Electronics: '#0D9488',
  'Art & Crafts': '#D97706',
  Games: '#7C3AED',
  'Sports & Outdoors': '#E11D48',
};

export const STOCK_STATUS_ORDER = [
  'zero_stock',
  'critical',
  'warning',
  'healthy',
  'overstock',
  'no_sales',
];

export const STOCK_STATUS_META = {
  zero_stock: {
    key: 'zero_stock',
    label: 'Zero Stock (0)',
    badgeLabel: 'Zero Stock',
    color: '#DC2626',
    textColor: '#B91C1C',
    badgeClass: 'badge-danger',
  },
  critical: {
    key: 'critical',
    label: 'Kritis (<7 hari)',
    badgeLabel: 'Kritis <7h',
    color: '#D97706',
    textColor: '#B45309',
    badgeClass: 'badge-warn',
  },
  warning: {
    key: 'warning',
    label: 'Waspada (7–14h)',
    badgeLabel: 'Waspada 7–14h',
    color: '#EAB308',
    textColor: '#A16207',
    badgeClass: 'badge-warn',
  },
  healthy: {
    key: 'healthy',
    label: 'Sehat (14–60h)',
    badgeLabel: 'Sehat 14–60h',
    color: '#16A34A',
    textColor: '#15803D',
    badgeClass: 'badge-ok',
  },
  overstock: {
    key: 'overstock',
    label: 'Overstock (>60h)',
    badgeLabel: 'Overstock >60h',
    color: '#0284C7',
    textColor: '#0369A1',
    badgeClass: 'badge-overstock',
  },
  no_sales: {
    key: 'no_sales',
    label: 'Tanpa Penjualan 91h',
    badgeLabel: 'Tanpa Sales 91h',
    color: '#94A3B8',
    textColor: '#475569',
    badgeClass: 'badge-neutral',
  },
};

/**
 * Classifies a single store-product inventory row into one of the 6 stock health buckets.
 * Verified counts on full dataset (1.593 rows):
 * zero_stock=77, critical=290, warning=266, healthy=660, overstock=209, no_sales=91.
 */
export function classifyStockHealth(stockOnHand, stockCoverDays) {
  if (stockOnHand === 0) return 'zero_stock';
  if (stockCoverDays === null || !Number.isFinite(stockCoverDays)) return 'no_sales';
  if (stockCoverDays < 7) return 'critical';
  if (stockCoverDays < 14) return 'warning';
  if (stockCoverDays <= 60) return 'healthy';
  return 'overstock';
}

/**
 * Classifies aggregate Stock Cover (Treemap & group summaries) into 3 health bands + no_sales.
 * Band 'critical' di sini = di bawah target 14 hari (ditampilkan sebagai "Di bawah target"),
 * berbeda dari status 'critical' per pasangan toko-produk (<7 hari) pada Tab 3.
 */
export function classifyAggregateStockHealth(stockCoverDays) {
  if (stockCoverDays === null || !Number.isFinite(stockCoverDays)) return 'no_sales';
  if (stockCoverDays < 14) return 'critical';
  if (stockCoverDays <= 60) return 'healthy';
  return 'overstock';
}

/**
 * Joins the 5 star-schema CSV tables into normalized, fast-to-filter objects.
 */
export function buildNormalizedDataset({ dimDate, dimProduct, dimStore, factSales, factInv }) {
  const dateMap = new Map();
  for (const row of dimDate) {
    dateMap.set(String(row.Date_Key), {
      dateKey: String(row.Date_Key),
      year: Number(row.Year),
      monthNum: Number(row.Month_Num),
      monthName: row.Month_Name,
      yearMonth: row.Year_Month,
    });
  }

  const productMap = new Map();
  const products = dimProduct.map((row) => {
    const item = {
      productId: String(row.Product_ID),
      productName: row.Product_Name,
      category: row.Product_Category,
      unitCost: Number(row.Unit_Cost),
      unitPrice: Number(row.Unit_Price),
      unitMargin: Number(row.Unit_Margin),
      unitMarginPct: Number(row.Unit_Margin_Pct),
    };
    productMap.set(item.productId, item);
    return item;
  });

  const storeMap = new Map();
  const stores = dimStore.map((row) => {
    const item = {
      storeId: String(row.Store_ID),
      storeName: row.Store_Name,
      city: row.Store_City,
      location: row.Store_Location,
      openDate: row.Store_Open_Date,
      openYear: Number(row.Store_Open_Year),
      ageYears: Number(row.Store_Age_Years),
    };
    storeMap.set(item.storeId, item);
    return item;
  });

  const monthSet = new Set();
  const salesRows = factSales.map((row) => {
    const d = dateMap.get(String(row.Date_Key));
    const s = storeMap.get(String(row.Store_ID));
    const p = productMap.get(String(row.Product_ID));
    const yearMonth = d?.yearMonth ?? '';
    if (yearMonth) monthSet.add(yearMonth);

    return {
      dateKey: String(row.Date_Key),
      yearMonth,
      year: d?.year ?? 0,
      storeId: String(row.Store_ID),
      storeName: s?.storeName ?? '',
      city: s?.city ?? '',
      location: s?.location ?? '',
      productId: String(row.Product_ID),
      productName: p?.productName ?? '',
      category: p?.category ?? '',
      transactions: Number(row.Transactions),
      units: Number(row.Units),
      revenue: Number(row.Revenue),
      cost: Number(row.Cost),
      grossProfit: Number(row.Gross_Profit),
    };
  });

  const inventoryRows = factInv.map((row) => {
    const s = storeMap.get(String(row.Store_ID));
    const p = productMap.get(String(row.Product_ID));
    const stockOnHand = Number(row.Stock_On_Hand);
    const stockCoverDays =
      row.Stock_Cover_Days === '' || row.Stock_Cover_Days === null || row.Stock_Cover_Days === undefined
        ? null
        : Number(row.Stock_Cover_Days);
    const status = classifyStockHealth(stockOnHand, stockCoverDays);

    return {
      snapshotDateKey: String(row.Snapshot_Date_Key),
      storeId: String(row.Store_ID),
      storeName: s?.storeName ?? '',
      city: s?.city ?? '',
      location: s?.location ?? '',
      productId: String(row.Product_ID),
      productName: p?.productName ?? '',
      category: p?.category ?? '',
      stockOnHand,
      isZeroStock: Number(row.Is_Zero_Stock) === 1,
      inventoryValue: Number(row.Inventory_Value),
      retailValue: Number(row.Retail_Value),
      units91d: Number(row.Units_91d),
      avgDailyUnits91d: Number(row.Avg_Daily_Units_91d),
      stockCoverDays,
      status,
    };
  });

  const months = Array.from(monthSet).sort();
  const cities = Array.from(new Set(stores.map((s) => s.city))).sort((a, b) =>
    a.localeCompare(b, 'id')
  );
  const locations = Array.from(new Set(stores.map((s) => s.location))).sort((a, b) =>
    a.localeCompare(b, 'id')
  );
  const categories = Array.from(new Set(products.map((p) => p.category))).sort((a, b) =>
    a.localeCompare(b, 'id')
  );
  const sortedStores = [...stores].sort((a, b) => a.storeName.localeCompare(b.storeName, 'id'));

  return {
    salesRows,
    inventoryRows,
    products,
    stores: sortedStores,
    storeMap,
    productMap,
    options: {
      months,
      cities,
      locations,
      categories,
      stores: sortedStores,
    },
  };
}

/**
 * Applies all 5 global filters to fact_sales_monthly (including period range).
 */
export function filterSales(salesRows, filters, { ignorePeriod = false, ignoreCategory = false } = {}) {
  const { startMonth, endMonth, city, location, storeId, category } = filters;
  return salesRows.filter((r) => {
    if (!ignorePeriod) {
      if (startMonth && r.yearMonth < startMonth) return false;
      if (endMonth && r.yearMonth > endMonth) return false;
    }
    if (city && city !== 'ALL' && r.city !== city) return false;
    if (location && location !== 'ALL' && r.location !== location) return false;
    if (storeId && storeId !== 'ALL' && r.storeId !== storeId) return false;
    if (!ignoreCategory && category && category !== 'ALL' && r.category !== category) return false;
    return true;
  });
}

/**
 * Applies ONLY dimension filters (city, location, storeId, category) to fact_inventory_snapshot.
 * Period filter intentionally does NOT affect Snapshot 30 Sep 2018 (TC-04).
 */
export function filterInventory(inventoryRows, filters, { ignoreCategory = false } = {}) {
  const { city, location, storeId, category } = filters;
  return inventoryRows.filter((r) => {
    if (city && city !== 'ALL' && r.city !== city) return false;
    if (location && location !== 'ALL' && r.location !== location) return false;
    if (storeId && storeId !== 'ALL' && r.storeId !== storeId) return false;
    if (!ignoreCategory && category && category !== 'ALL' && r.category !== category) return false;
    return true;
  });
}

/**
 * Computes all 7 KPIs and target comparison helpers using exact aggregate formulas.
 */
export function computeKpis(filteredSales, filteredInv) {
  let revenue = 0;
  let cost = 0;
  let grossProfit = 0;
  let unitsSold = 0;
  let transactions = 0;
  const activeMonths = new Set();

  for (const r of filteredSales) {
    revenue += r.revenue;
    cost += r.cost;
    grossProfit += r.grossProfit;
    unitsSold += r.units;
    transactions += r.transactions;
    activeMonths.add(r.yearMonth);
  }

  const monthCount = activeMonths.size;
  const avgMonthlyRevenue = monthCount > 0 ? revenue / monthCount : null;
  const avgMonthlyGrossProfit = monthCount > 0 ? grossProfit / monthCount : null;
  const avgMonthlyUnits = monthCount > 0 ? unitsSold / monthCount : null;
  const grossProfitMarginPct = revenue > 0 ? (grossProfit / revenue) * 100 : null;

  let zeroStockCount = 0;
  let zeroStockUnits91d = 0;
  let totalStockUnits = 0;
  let totalUnits91d = 0;
  let inventoryValue = 0;
  const storeStockMap = new Map();

  for (const r of filteredInv) {
    if (r.isZeroStock) {
      zeroStockCount += 1;
      zeroStockUnits91d += r.units91d;
    }
    totalStockUnits += r.stockOnHand;
    totalUnits91d += r.units91d;
    inventoryValue += r.inventoryValue;

    let agg = storeStockMap.get(r.storeId);
    if (!agg) {
      agg = { stock: 0, units91d: 0 };
      storeStockMap.set(r.storeId, agg);
    }
    agg.stock += r.stockOnHand;
    agg.units91d += r.units91d;
  }

  const invRowCount = filteredInv.length;
  const zeroStockRatePct = invRowCount > 0 ? (zeroStockCount / invRowCount) * 100 : null;
  const zeroStockDailyDemand = zeroStockUnits91d / 91;
  // Exact aggregate Stock Cover formula: Total Stock_On_Hand / (Total Units_91d / 91)
  const stockCoverDays = totalUnits91d > 0 ? totalStockUnits / (totalUnits91d / 91) : null;

  let storesMeeting14d = 0;
  let storesBelow14d = 0;
  for (const agg of storeStockMap.values()) {
    const storeCover = agg.units91d > 0 ? agg.stock / (agg.units91d / 91) : null;
    if (storeCover !== null && storeCover >= TARGETS.stockCoverStore) {
      storesMeeting14d += 1;
    } else if (storeCover !== null) {
      storesBelow14d += 1;
    }
  }

  return {
    salesRowCount: filteredSales.length,
    revenue,
    cost,
    grossProfit,
    grossProfitMarginPct,
    unitsSold,
    transactions,
    monthCount,
    avgMonthlyRevenue,
    avgMonthlyGrossProfit,
    avgMonthlyUnits,
    invRowCount,
    zeroStockCount,
    zeroStockRatePct,
    zeroStockDailyDemand,
    totalStockUnits,
    totalUnits91d,
    stockCoverDays,
    inventoryValue,
    storesTotal: storeStockMap.size,
    storesMeeting14d,
    storesBelow14d,
  };
}

/**
 * Visual 1: Monthly time series across all 21 months (for brush strip) and active period window.
 */
export function computeMonthlyTrend(salesWithoutPeriod, allMonths, startMonth, endMonth) {
  const byMonth = new Map();
  for (const ym of allMonths) {
    byMonth.set(ym, {
      yearMonth: ym,
      revenue: 0,
      grossProfit: 0,
      units: 0,
      transactions: 0,
    });
  }

  for (const r of salesWithoutPeriod) {
    const bucket = byMonth.get(r.yearMonth);
    if (!bucket) continue;
    bucket.revenue += r.revenue;
    bucket.grossProfit += r.grossProfit;
    bucket.units += r.units;
    bucket.transactions += r.transactions;
  }

  const allSeries = allMonths.map((ym) => {
    const b = byMonth.get(ym);
    return {
      ...b,
      marginPct: b.revenue > 0 ? (b.grossProfit / b.revenue) * 100 : 0,
      hasData: b.transactions > 0,
    };
  });

  const visibleSeries = allSeries.filter(
    (d) => (!startMonth || d.yearMonth >= startMonth) && (!endMonth || d.yearMonth <= endMonth)
  );

  return { allSeries, visibleSeries };
}

/**
 * Visual 2: Category breakdown (ignores active category filter optionally so user can switch categories easily).
 */
export function computeCategoryBreakdown(salesRows, metric = 'grossProfit') {
  const map = new Map();
  for (const r of salesRows) {
    let item = map.get(r.category);
    if (!item) {
      item = {
        category: r.category,
        revenue: 0,
        grossProfit: 0,
        units: 0,
        transactions: 0,
      };
      map.set(r.category, item);
    }
    item.revenue += r.revenue;
    item.grossProfit += r.grossProfit;
    item.units += r.units;
    item.transactions += r.transactions;
  }

  const list = Array.from(map.values()).map((item) => ({
    ...item,
    marginPct: item.revenue > 0 ? (item.grossProfit / item.revenue) * 100 : 0,
  }));

  list.sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0));
  return list;
}

/**
 * Visual 3: Drill-down Bar Chart (Tipe Lokasi / Kota Top 10 / Toko Top-Bottom 10 -> Stores).
 */
export function computeLocationDrilldown(
  filteredSales,
  filteredInv,
  {
    dimension = 'location',
    aggMode = 'avg',
    storeOrder = 'top',
    metric = 'grossProfit',
    selectedParent = null,
  }
) {
  const isDrilled =
    selectedParent !== null &&
    (selectedParent.dimension === 'location' || selectedParent.dimension === 'city');

  const scopedSales = isDrilled
    ? filteredSales.filter((r) =>
        selectedParent.dimension === 'location'
          ? r.location === selectedParent.value
          : r.city === selectedParent.value
      )
    : filteredSales;

  const scopedInv = isDrilled
    ? filteredInv.filter((r) =>
        selectedParent.dimension === 'location'
          ? r.location === selectedParent.value
          : r.city === selectedParent.value
      )
    : filteredInv;

  const effectiveDim = isDrilled ? 'store' : dimension;
  const groups = new Map();

  for (const r of scopedSales) {
    const key =
      effectiveDim === 'location'
        ? r.location
        : effectiveDim === 'city'
          ? r.city
          : r.storeId;
    const label =
      effectiveDim === 'location'
        ? r.location
        : effectiveDim === 'city'
          ? r.city
          : r.storeName;

    let g = groups.get(key);
    if (!g) {
      g = {
        key,
        label,
        city: r.city,
        location: r.location,
        storeId: effectiveDim === 'store' ? r.storeId : null,
        revenue: 0,
        grossProfit: 0,
        units: 0,
        transactions: 0,
        storeIds: new Set(),
        stockOnHand: 0,
        units91d: 0,
      };
      groups.set(key, g);
    }
    g.revenue += r.revenue;
    g.grossProfit += r.grossProfit;
    g.units += r.units;
    g.transactions += r.transactions;
    g.storeIds.add(r.storeId);
  }

  // Attach Stock Cover from snapshot inventory
  for (const r of scopedInv) {
    const key =
      effectiveDim === 'location'
        ? r.location
        : effectiveDim === 'city'
          ? r.city
          : r.storeId;
    const g = groups.get(key);
    if (!g) continue;
    g.stockOnHand += r.stockOnHand;
    g.units91d += r.units91d;
    g.storeIds.add(r.storeId);
  }

  const useAvg = !isDrilled && dimension === 'location' && aggMode === 'avg' && metric !== 'marginPct';

  let rows = Array.from(groups.values()).map((g) => {
    const storeCount = Math.max(1, g.storeIds.size);
    const marginPct = g.revenue > 0 ? (g.grossProfit / g.revenue) * 100 : 0;
    const stockCoverDays = g.units91d > 0 ? g.stockOnHand / (g.units91d / 91) : null;
    const rawMetricValue =
      metric === 'revenue'
        ? g.revenue
        : metric === 'units'
          ? g.units
          : metric === 'marginPct'
            ? marginPct
            : g.grossProfit;
    const displayValue = useAvg ? rawMetricValue / storeCount : rawMetricValue;

    return {
      key: g.key,
      label: g.label,
      city: g.city,
      location: g.location,
      storeId: g.storeId,
      storeCount,
      revenue: g.revenue,
      grossProfit: g.grossProfit,
      units: g.units,
      marginPct,
      avgRevenuePerStore: g.revenue / storeCount,
      avgProfitPerStore: g.grossProfit / storeCount,
      avgUnitsPerStore: g.units / storeCount,
      stockCoverDays,
      displayValue,
    };
  });

  if (effectiveDim === 'store' && !isDrilled && storeOrder === 'bottom') {
    rows.sort((a, b) => a.displayValue - b.displayValue);
    rows = rows.slice(0, 10);
  } else {
    rows.sort((a, b) => b.displayValue - a.displayValue);
    if (!isDrilled && (effectiveDim === 'city' || effectiveDim === 'store')) {
      rows = rows.slice(0, 10);
    }
  }

  return {
    rows,
    effectiveDim,
    isDrilled,
    useAvg,
    totalGroups: groups.size,
  };
}

/**
 * Visual 4: 35-Product Scatter / Bubble Quadrant data.
 */
export function computeProductScatter(filteredSales, filteredInv, productMap) {
  const map = new Map();

  for (const r of filteredSales) {
    let item = map.get(r.productId);
    if (!item) {
      const meta = productMap.get(r.productId);
      item = {
        productId: r.productId,
        productName: r.productName,
        category: r.category,
        unitPrice: meta?.unitPrice ?? 0,
        unitCost: meta?.unitCost ?? 0,
        revenue: 0,
        grossProfit: 0,
        units: 0,
        stockOnHand: 0,
        units91d: 0,
        zeroStockStores: 0,
      };
      map.set(r.productId, item);
    }
    item.revenue += r.revenue;
    item.grossProfit += r.grossProfit;
    item.units += r.units;
  }

  for (const r of filteredInv) {
    const item = map.get(r.productId);
    if (!item) continue;
    item.stockOnHand += r.stockOnHand;
    item.units91d += r.units91d;
    if (r.isZeroStock) item.zeroStockStores += 1;
  }

  const points = Array.from(map.values()).map((item) => ({
    ...item,
    marginPct: item.revenue > 0 ? (item.grossProfit / item.revenue) * 100 : 0,
    stockCoverDays: item.units91d > 0 ? item.stockOnHand / (item.units91d / 91) : null,
  }));

  const count = points.length;
  const avgRevenue = count > 0 ? points.reduce((s, p) => s + p.revenue, 0) / count : 0;
  const totalRev = points.reduce((s, p) => s + p.revenue, 0);
  const totalProfit = points.reduce((s, p) => s + p.grossProfit, 0);
  const avgMarginPct = totalRev > 0 ? (totalProfit / totalRev) * 100 : 0;

  return { points, avgRevenue, avgMarginPct };
}

/**
 * Visual 5: Treemap nodes (Level 1: Category/City, Level 2: Product/Store when drilled).
 */
export function computeTreemapNodes(filteredInv, { mode = 'category', isDrilled = false }) {
  const totalValue = filteredInv.reduce((sum, r) => sum + r.inventoryValue, 0);
  const map = new Map();

  for (const r of filteredInv) {
    let key;
    let label;
    let sublabel;
    if (mode === 'category') {
      if (!isDrilled) {
        key = r.category;
        label = r.category;
        sublabel = 'Kategori';
      } else {
        key = r.productId;
        label = r.productName;
        sublabel = r.category;
      }
    } else if (!isDrilled) {
      key = r.city;
      label = r.city;
      sublabel = 'Kota';
    } else {
      key = r.storeId;
      label = r.storeName;
      sublabel = `${r.city} · ${r.location}`;
    }

    let node = map.get(key);
    if (!node) {
      node = {
        key,
        label,
        sublabel,
        inventoryValue: 0,
        stockOnHand: 0,
        units91d: 0,
        zeroStockCount: 0,
        skuCount: 0,
      };
      map.set(key, node);
    }
    node.inventoryValue += r.inventoryValue;
    node.stockOnHand += r.stockOnHand;
    node.units91d += r.units91d;
    if (r.isZeroStock) node.zeroStockCount += 1;
    node.skuCount += 1;
  }

  const children = Array.from(map.values())
    .filter((n) => n.inventoryValue > 0)
    .map((n) => {
      const stockCoverDays = n.units91d > 0 ? n.stockOnHand / (n.units91d / 91) : null;
      return {
        ...n,
        stockCoverDays,
        healthBand: classifyAggregateStockHealth(stockCoverDays),
        sharePct: totalValue > 0 ? (n.inventoryValue / totalValue) * 100 : 0,
      };
    })
    .sort((a, b) => b.inventoryValue - a.inventoryValue);

  return { totalValue, children };
}

/**
 * Visual 6: 6-Status Stock Health Distribution Bar.
 */
export function computeStockDistribution(filteredInv) {
  const counts = Object.fromEntries(STOCK_STATUS_ORDER.map((k) => [k, { count: 0, invValue: 0, units91d: 0 }]));
  for (const r of filteredInv) {
    const bucket = counts[r.status];
    if (!bucket) continue;
    bucket.count += 1;
    bucket.invValue += r.inventoryValue;
    bucket.units91d += r.units91d;
  }
  const total = filteredInv.length;
  return STOCK_STATUS_ORDER.map((key) => ({
    ...STOCK_STATUS_META[key],
    count: counts[key].count,
    pct: total > 0 ? (counts[key].count / total) * 100 : 0,
    invValue: counts[key].invValue,
    dailyDemand: counts[key].units91d / 91,
  }));
}

/**
 * Visual 7: Lollipop Target Compliance Chart (Per Toko 15 Terendah | Per Tipe Lokasi).
 */
export function computeLollipopData(filteredInv, mode = 'store') {
  const groups = new Map();

  for (const r of filteredInv) {
    const key = mode === 'store' ? r.storeId : r.location;
    const label = mode === 'store' ? r.storeName.replace(/^Maven Toys\s+/i, '') : r.location;
    let g = groups.get(key);
    if (!g) {
      g = {
        key,
        label,
        fullName: mode === 'store' ? r.storeName : r.location,
        city: r.city,
        location: r.location,
        stockOnHand: 0,
        units91d: 0,
        zeroStockCount: 0,
        invValue: 0,
        storeIds: new Set(),
      };
      groups.set(key, g);
    }
    g.stockOnHand += r.stockOnHand;
    g.units91d += r.units91d;
    g.invValue += r.inventoryValue;
    if (r.isZeroStock) g.zeroStockCount += 1;
    g.storeIds.add(r.storeId);
  }

  const allItems = Array.from(groups.values())
    .map((g) => ({
      ...g,
      storeCount: g.storeIds.size,
      stockCoverDays: g.units91d > 0 ? g.stockOnHand / (g.units91d / 91) : null,
    }))
    .filter((g) => g.stockCoverDays !== null)
    .sort((a, b) => a.stockCoverDays - b.stockCoverDays);

  const below14Count = allItems.filter((g) => g.stockCoverDays < TARGETS.stockCoverStore).length;
  const items = mode === 'store' ? allItems.slice(0, 15) : allItems;

  return {
    items,
    totalEntities: allItems.length,
    below14Count,
  };
}

/**
 * Visual 8: Diagnostic Priority Restock Table filtering & sorting.
 */
export function computeDiagnosticRows(
  filteredInv,
  { search = '', statusFilter = 'priority', sortKey = 'units91d', sortDir = 'desc' }
) {
  const q = search.trim().toLowerCase();

  let rows = filteredInv.filter((r) => {
    if (statusFilter === 'priority') {
      if (r.status !== 'zero_stock' && r.status !== 'critical') return false;
    } else if (statusFilter !== 'ALL' && r.status !== statusFilter) {
      return false;
    }

    if (q) {
      const hay = `${r.storeName} ${r.city} ${r.productName} ${r.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dir = sortDir === 'asc' ? 1 : -1;
  rows = [...rows].sort((a, b) => {
    switch (sortKey) {
      case 'storeName':
        return a.storeName.localeCompare(b.storeName, 'id') * dir;
      case 'city':
        return a.city.localeCompare(b.city, 'id') * dir;
      case 'productName':
        return a.productName.localeCompare(b.productName, 'id') * dir;
      case 'category':
        return a.category.localeCompare(b.category, 'id') * dir;
      case 'stockOnHand':
        return (a.stockOnHand - b.stockOnHand) * dir;
      case 'avgDailyUnits91d':
        return (a.avgDailyUnits91d - b.avgDailyUnits91d) * dir;
      case 'stockCoverDays': {
        const av = a.stockCoverDays === null ? Number.POSITIVE_INFINITY : a.stockCoverDays;
        const bv = b.stockCoverDays === null ? Number.POSITIVE_INFINITY : b.stockCoverDays;
        return (av - bv) * dir;
      }
      case 'inventoryValue':
        return (a.inventoryValue - b.inventoryValue) * dir;
      case 'units91d':
      default:
        return (a.units91d - b.units91d) * dir;
    }
  });

  return rows;
}