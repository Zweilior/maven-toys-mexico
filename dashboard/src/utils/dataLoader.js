import * as d3 from 'd3';
import { buildNormalizedDataset } from './analytics';

export async function loadDashboardData() {
  const [dimDate, dimProduct, dimStore, factSales, factInv] = await Promise.all([
    d3.csv('/data/dim_date.csv'),
    d3.csv('/data/dim_product.csv'),
    d3.csv('/data/dim_store.csv'),
    d3.csv('/data/fact_sales_monthly.csv'),
    d3.csv('/data/fact_inventory_snapshot.csv'),
  ]);

  return buildNormalizedDataset({
    dimDate,
    dimProduct,
    dimStore,
    factSales,
    factInv,
  });
}
