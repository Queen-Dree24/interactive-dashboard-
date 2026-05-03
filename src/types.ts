/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DataRow {
  [key: string]: string | number | boolean | null;
}

export interface ColumnConfig {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
}

export type ChartType = 'bar' | 'line' | 'area' | 'pie' | 'scatter';

export interface DashboardState {
  data: DataRow[];
  columns: ColumnConfig[];
  filteredData: DataRow[];
  selectedXAxis: string;
  selectedYAxis: string;
  selectedChartType: ChartType;
  filters: Record<string, string[]>;
  sortBy: { key: string; direction: 'asc' | 'desc' } | null;
}
