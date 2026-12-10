/**
 * Validasi dataset final (data/final/) dan angka acuan 7 KPI untuk dashboard.
 * Menjalankan: node dashboard/tests/validate_final_data.js
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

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

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const dimDate = readCsv('dim_date.csv');
const dimProduct = readCsv('dim_product.csv');
const dimStore = readCsv('dim_store.csv');
const factSales = readCsv('fact_sales_monthly.csv');
const factInv = readCsv('fact_inventory_snapshot.csv');

// 1. Cek jumlah baris sesuai data_model.md & data_dictionary.md
assert.equal(dimDate.length, 638, 'dim_date harus 638 baris');
assert.equal(dimProduct.length, 35, 'dim_product harus 35 baris');
assert.equal(dimStore.length, 50, 'dim_store harus 50 baris');
assert.equal(factSales.length, 22931, 'fact_sales_monthly harus 22.931 baris');
assert.equal(factInv.length, 1593, 'fact_inventory_snapshot harus 1.593 baris');

// 2. Cek keunikan primary key & integritas relasi
const dateKeys = new Set(dimDate.map((r) => r.Date_Key));
const productIds = new Set(dimProduct.map((r) => r.Product_ID));
const storeIds = new Set(dimStore.map((r) => r.Store_ID));
assert.equal(dateKeys.size, dimDate.length, 'Date_Key duplikat');
assert.equal(productIds.size, dimProduct.length, 'Product_ID duplikat');
assert.equal(storeIds.size, dimStore.length, 'Store_ID duplikat');

const salesKeys = new Set();
let transactions = 0;
let unitsSold = 0;
let revenue = 0;
let cost = 0;
let grossProfit = 0;

for (const r of factSales) {
  assert.ok(dateKeys.has(r.Date_Key), `Date_Key hilang: ${r.Date_Key}`);
  assert.ok(storeIds.has(r.Store_ID), `Store_ID hilang di sales: ${r.Store_ID}`);
  assert.ok(productIds.has(r.Product_ID), `Product_ID hilang di sales: ${r.Product_ID}`);
  const pk = `${r.Date_Key}|${r.Store_ID}|${r.Product_ID}`;
  assert.ok(!salesKeys.has(pk), `Duplikat sales grain: ${pk}`);
  salesKeys.add(pk);

  transactions += Number(r.Transactions);
  unitsSold += Number(r.Units);
  revenue += Number(r.Revenue);
  cost += Number(r.Cost);
  grossProfit += Number(r.Gross_Profit);
}

const invKeys = new Set();
let zeroStockCount = 0;
let inventoryValue = 0;
const coverDays = [];

for (const r of factInv) {
  assert.ok(dateKeys.has(r.Snapshot_Date_Key), `Snapshot_Date_Key hilang: ${r.Snapshot_Date_Key}`);
  assert.ok(storeIds.has(r.Store_ID), `Store_ID hilang di inventory: ${r.Store_ID}`);
  assert.ok(productIds.has(r.Product_ID), `Product_ID hilang di inventory: ${r.Product_ID}`);
  const pk = `${r.Store_ID}|${r.Product_ID}`;
  assert.ok(!invKeys.has(pk), `Duplikat inventory grain: ${pk}`);
  invKeys.add(pk);

  if (Number(r.Is_Zero_Stock) === 1) zeroStockCount += 1;
  inventoryValue += Number(r.Inventory_Value);
  if (r.Stock_Cover_Days !== '') coverDays.push(Number(r.Stock_Cover_Days));
}

const marginPct = (grossProfit / revenue) * 100;
const zeroStockRatePct = (zeroStockCount / factInv.length) * 100;
const stockCoverMedian = median(coverDays);

// 3. Cocokkan dengan angka acuan di docs/data_transformation.md
assert.equal(transactions, 829262);
assert.equal(unitsSold, 1090565);
assert.equal(revenue.toFixed(2), '14444572.35');
assert.equal(cost.toFixed(2), '10430543.35');
assert.equal(grossProfit.toFixed(2), '4014029.00');
assert.equal(marginPct.toFixed(2), '27.79');
assert.equal(zeroStockCount, 77);
assert.equal(zeroStockRatePct.toFixed(2), '4.83');
assert.equal(inventoryValue.toFixed(2), '300209.58');
assert.equal(stockCoverMedian.toFixed(1), '17.8');

// Validasi Stock Cover agregat menggunakan seluruh stok inventory
const totalStock = factInv.reduce(
  (sum, r) => sum + Number(r.Stock_On_Hand),
  0
);

const totalUnits91d = factInv.reduce(
  (sum, r) => sum + Number(r.Units_91d),
  0
);

const stockCoverOverall = totalStock / (totalUnits91d / 91);

assert.equal(totalStock, 29742);
assert.equal(totalUnits91d, 163754);
assert.equal(stockCoverOverall.toFixed(2), '16.53');

console.log('ALL DATA & KPI CHECKS PASSED');
console.log(
  JSON.stringify(
    {
      rows: {
        dim_date: dimDate.length,
        dim_product: dimProduct.length,
        dim_store: dimStore.length,
        fact_sales_monthly: factSales.length,
        fact_inventory_snapshot: factInv.length,
      },
      kpis: {
        transactions,
        units_sold: unitsSold,
        revenue_usd: Number(revenue.toFixed(2)),
        cost_usd: Number(cost.toFixed(2)),
        gross_profit_usd: Number(grossProfit.toFixed(2)),
        gross_profit_margin_pct: Number(marginPct.toFixed(2)),
        zero_stock_count: zeroStockCount,
        zero_stock_rate_pct: Number(zeroStockRatePct.toFixed(2)),
        inventory_value_usd: Number(inventoryValue.toFixed(2)),
        stock_cover_median_days: Number(stockCoverMedian.toFixed(1)),
        stock_cover_non_empty_rows: coverDays.length,
      },
    },
    null,
    2,
  ),
);
