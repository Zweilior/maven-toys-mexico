/**
 * Automated verification of dashboard/src/utils/analytics.js against data/final/
 * Covers TC-01, TC-02, TC-03, TC-04, TC-05, TC-08, and TC-11 from docs/testing.md.
 * Run: node dashboard/tests/validate_analytics.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { placeLabels } from '../src/utils/labelPlacement.js';
import { buildCategoryInsight } from '../src/utils/categoryInsight.js';
import {
  TARGETS,
  buildNormalizedDataset,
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
} from '../src/utils/analytics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FINAL_DIR = path.resolve(__dirname, '../../data/final');

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function readCsv(filename) {
  const raw = fs.readFileSync(path.join(FINAL_DIR, filename), 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? '';
    });
    return row;
  });
}

const dataset = buildNormalizedDataset({
  dimDate: readCsv('dim_date.csv'),
  dimProduct: readCsv('dim_product.csv'),
  dimStore: readCsv('dim_store.csv'),
  factSales: readCsv('fact_sales_monthly.csv'),
  factInv: readCsv('fact_inventory_snapshot.csv'),
});

const fullFilters = {
  startMonth: '2017-01',
  endMonth: '2018-09',
  city: 'ALL',
  location: 'ALL',
  storeId: 'ALL',
  category: 'ALL',
};

// TC-01: Full unfiltered KPIs match docs/data_transformation.md & docs/testing.md
const allSales = filterSales(dataset.salesRows, fullFilters);
const allInv = filterInventory(dataset.inventoryRows, fullFilters);
const fullKpis = computeKpis(allSales, allInv);

assert.equal(fullKpis.transactions, 829262, 'Transactions mismatch');
assert.equal(fullKpis.unitsSold, 1090565, 'Units Sold mismatch');
assert.equal(fullKpis.revenue.toFixed(2), '14444572.35', 'Revenue mismatch');
assert.equal(fullKpis.cost.toFixed(2), '10430543.35', 'Cost mismatch');
assert.equal(fullKpis.grossProfit.toFixed(2), '4014029.00', 'Gross Profit mismatch');
assert.equal(fullKpis.grossProfitMarginPct.toFixed(2), '27.79', 'Margin % mismatch');
assert.equal(fullKpis.zeroStockCount, 77, 'Zero stock count mismatch');
assert.equal(fullKpis.zeroStockRatePct.toFixed(2), '4.83', 'Zero stock rate mismatch');
assert.equal(fullKpis.inventoryValue.toFixed(2), '300209.58', 'Inventory value mismatch');
assert.equal(fullKpis.stockCoverDays.toFixed(2), '16.53', 'Aggregate Stock Cover mismatch');
assert.equal(fullKpis.storesTotal, 50, 'Total stores mismatch');
assert.equal(fullKpis.storesMeeting14d, 36, 'Stores >= 14d mismatch');
assert.equal(fullKpis.storesBelow14d, 14, 'Stores < 14d mismatch');

// Stock Distribution 6 buckets exact counts
const dist = computeStockDistribution(allInv);
const distMap = Object.fromEntries(dist.map((d) => [d.key, d.count]));
assert.deepEqual(distMap, {
  zero_stock: 77,
  critical: 290,
  warning: 266,
  healthy: 660,
  overstock: 209,
  no_sales: 91,
});

// TC-02: Filtered Gross Profit Margin uses Total Profit / Total Revenue (not mean of rows)
const elecFilters = { ...fullFilters, category: 'Electronics' };
const elecSales = filterSales(dataset.salesRows, elecFilters);
const elecInv = filterInventory(dataset.inventoryRows, elecFilters);
const elecKpis = computeKpis(elecSales, elecInv);
const manualElecMargin =
  (elecSales.reduce((s, r) => s + r.grossProfit, 0) /
    elecSales.reduce((s, r) => s + r.revenue, 0)) *
  100;
assert.equal(elecKpis.grossProfitMarginPct.toFixed(6), manualElecMargin.toFixed(6));
assert.equal(elecKpis.grossProfitMarginPct.toFixed(1), '44.6');

// TC-03: Filtered Stock Cover uses Total Stock_On_Hand / (Total Units_91d / 91) including no-sales pairs
const artFilters = { ...fullFilters, category: 'Art & Crafts' };
const artInv = filterInventory(dataset.inventoryRows, artFilters);
const artKpis = computeKpis(filterSales(dataset.salesRows, artFilters), artInv);
assert.equal(artKpis.stockCoverDays.toFixed(2), '12.98');

const airportFilters = { ...fullFilters, location: 'Airport' };
const airportInv = filterInventory(dataset.inventoryRows, airportFilters);
const airportKpis = computeKpis(filterSales(dataset.salesRows, airportFilters), airportInv);
assert.equal(airportKpis.stockCoverDays.toFixed(1), '12.7');

// TC-04: Period filter changes Profitability KPIs while Stock Availability stays Snapshot 30 Sep 2018
const period2018Filters = { ...fullFilters, startMonth: '2018-01', endMonth: '2018-09' };
const sales2018 = filterSales(dataset.salesRows, period2018Filters);
const inv2018 = filterInventory(dataset.inventoryRows, period2018Filters);
const kpis2018 = computeKpis(sales2018, inv2018);

assert.equal(kpis2018.monthCount, 9);
assert.equal(kpis2018.grossProfitMarginPct.toFixed(2), '26.20');
assert.equal(kpis2018.zeroStockRatePct.toFixed(2), '4.83', 'Period filter must not affect Zero Stock');
assert.equal(kpis2018.stockCoverDays.toFixed(2), '16.53', 'Period filter must not affect Stock Cover');
assert.equal(kpis2018.inventoryValue.toFixed(2), '300209.58', 'Period filter must not affect Inv Value');

// TC-05: Dimension filters synchronize across all visual datasets
const trend = computeMonthlyTrend(allSales, dataset.options.months, '2018-01', '2018-09');
assert.equal(trend.allSeries.length, 21);
assert.equal(trend.visibleSeries.length, 9);

const catBreakdown = computeCategoryBreakdown(allSales, 'grossProfit');
assert.equal(catBreakdown[0].category, 'Toys');
assert.equal(catBreakdown[1].category, 'Electronics');

const locDrill = computeLocationDrilldown(allSales, allInv, {
  dimension: 'location',
  aggMode: 'avg',
  metric: 'grossProfit',
});
assert.equal(locDrill.rows[0].key, 'Airport');
assert.equal((locDrill.rows[0].avgProfitPerStore / 1000).toFixed(1), '126.0');

const scatter = computeProductScatter(allSales, allInv, dataset.productMap);
assert.equal(scatter.points.length, 35);

const treemapCat = computeTreemapNodes(allInv, { mode: 'category', isDrilled: false });
assert.equal(treemapCat.children.length, 5);
assert.equal(treemapCat.children[0].key, 'Toys');

const lollipopStores = computeLollipopData(allInv, 'store');
assert.equal(lollipopStores.items.length, 15);
assert.equal(lollipopStores.below14Count, 14);

const priorityRows = computeDiagnosticRows(allInv, {
  search: '',
  statusFilter: 'priority',
  sortKey: 'units91d',
  sortDir: 'desc',
});
assert.equal(priorityRows.length, 77 + 290);

// TC-08: Empty state safety (no NaN or thrown errors)
const impossibleFilters = { ...fullFilters, city: 'Saltillo', location: 'Airport' };
const emptySales = filterSales(dataset.salesRows, impossibleFilters);
const emptyInv = filterInventory(dataset.inventoryRows, impossibleFilters);
const emptyKpis = computeKpis(emptySales, emptyInv);
assert.equal(emptySales.length, 0);
assert.equal(emptyInv.length, 0);
assert.equal(emptyKpis.grossProfitMarginPct, null);
assert.equal(emptyKpis.stockCoverDays, null);
assert.equal(emptyKpis.zeroStockRatePct, null);

// TC-11: Target 7 KPI sesuai Tugas 1 dan perbandingan target memakai rata-rata per bulan
assert.deepEqual(
  TARGETS,
  {
    monthlyRevenue: 773600,
    monthlyGrossProfit: 228200,
    marginPct: 29.5,
    monthlyUnits: 60119,
    zeroStockRatePct: 2.7,
    stockCoverOverall: 20,
    stockCoverStore: 14,
    inventoryValueMax: 313000,
  },
  'TARGETS tidak sesuai Tugas 1',
);
assert.equal(fullKpis.monthCount, 21, 'Month count (21 bulan) mismatch');
assert.equal(
  fullKpis.avgMonthlyGrossProfit.toFixed(2),
  (fullKpis.grossProfit / 21).toFixed(2),
  'Avg monthly Gross Profit mismatch',
);
assert.equal(fullKpis.avgMonthlyUnits.toFixed(2), (fullKpis.unitsSold / 21).toFixed(2), 'Avg monthly Units mismatch');
// Baseline Jan-Sep 2018 = dasar penetapan target KPI 1, 2, dan 4
const base2018 = computeKpis(
  filterSales(dataset.salesRows, { ...fullFilters, startMonth: '2018-01', endMonth: '2018-09' }),
  allInv,
);
assert.equal(base2018.monthCount, 9);
assert.equal(base2018.avgMonthlyRevenue.toFixed(0), '773564', 'Baseline revenue/bulan mismatch');
assert.equal(base2018.avgMonthlyGrossProfit.toFixed(0), '202694', 'Baseline Gross Profit/bulan mismatch');
assert.equal(base2018.avgMonthlyUnits.toFixed(0), '60119', 'Baseline Units/bulan mismatch');
assert.equal(base2018.grossProfitMarginPct.toFixed(1), '26.2', 'Baseline margin mismatch');
// Inventory Value saat ini berada di bawah batas indikatif US$313.000
assert.ok(fullKpis.inventoryValue <= TARGETS.inventoryValueMax, 'Inventory Value melebihi batas');

// TC-12: Teks insight kategori dinamis mengikuti metrik dan filter
const catAgg = (filters) => {
  const rows = filterSales(dataset.salesRows, filters);
  const map = new Map();
  for (const r of rows) {
    const c = map.get(r.category) ?? { category: r.category, revenue: 0, grossProfit: 0, units: 0 };
    c.revenue += r.revenue;
    c.grossProfit += r.grossProfit;
    c.units += r.units;
    map.set(r.category, c);
  }
  return [...map.values()].map((c) => ({ ...c, marginPct: (c.grossProfit / c.revenue) * 100 }));
};
const cats2018 = catAgg({ ...fullFilters, startMonth: '2018-01', endMonth: '2018-09' });
assert.ok(buildCategoryInsight(cats2018, 'grossProfit').startsWith('Art & Crafts memimpin laba kotor'), 'Insight Gross Profit Jan-Sep 2018 harus menyebut Art & Crafts');
assert.ok(buildCategoryInsight(cats2018, 'grossProfit').includes('Electronics'), 'Insight harus menyebut margin tertinggi (Electronics)');
assert.ok(buildCategoryInsight(cats2018, 'marginPct').startsWith('Electronics bermargin tertinggi'), 'Insight margin salah');
assert.ok(buildCategoryInsight(cats2018, 'units').includes('unit'), 'Insight units salah');
assert.equal(buildCategoryInsight([], 'grossProfit'), '', 'Insight data kosong harus string kosong');
assert.ok(buildCategoryInsight(cats2018.slice(0, 1), 'revenue').includes('margin'), 'Insight 1 kategori salah');

// TC-13: Label scatter tidak saling menimpa (kasus Magic Sand dan Lego Bricks berdekatan)
const nearby = [
  { x: 300, y: 200, r: 14, text: 'Lego Bricks (12,5%)' },
  { x: 318, y: 204, r: 13, text: 'Magic Sand (12,5%)' },
  { x: 140, y: 90, r: 10, text: 'Colorbuds (53,4%)' },
  { x: 345, y: 60, r: 9, text: 'Action Figure (37,5%)' },
];
const laid = placeLabels(nearby, { innerW: 360 });
for (let i = 0; i < laid.length; i++) {
  for (let j = i + 1; j < laid.length; j++) {
    const a = laid[i].box;
    const b = laid[j].box;
    const overlap = a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    assert.equal(overlap, false, `Label ${laid[i].text} dan ${laid[j].text} saling menimpa`);
  }
}

console.log('ALL ANALYTICS & TEST SCENARIO CHECKS PASSED (TC-01..TC-05, TC-08, TC-11..TC-13)');