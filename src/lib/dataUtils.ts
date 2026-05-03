import { DataRow, ColumnConfig } from '../types';

export function inferColumnConfig(data: DataRow[]): ColumnConfig[] {
  if (data.length === 0) return [];
  
  const sample = data[0];
  return Object.keys(sample).map(key => {
    const value = sample[key];
    let type: ColumnConfig['type'] = 'string';
    
    if (typeof value === 'number') type = 'number';
    if (typeof value === 'boolean') type = 'boolean';
    if (typeof value === 'string' && !isNaN(Date.parse(value)) && isNaN(Number(value))) type = 'date';
    
    return {
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
      type
    };
  });
}

export function filterData(data: DataRow[], filters: Record<string, string[]>): DataRow[] {
  return data.filter(row => {
    return Object.entries(filters).every(([key, selectedValues]) => {
      if (!selectedValues || selectedValues.length === 0) return true;
      const val = String(row[key]);
      return selectedValues.includes(val);
    });
  });
}

export function sortData(data: DataRow[], key: string, direction: 'asc' | 'desc'): DataRow[] {
  return [...data].sort((a, b) => {
    const valA = a[key];
    const valB = b[key];
    
    if (valA === null || valA === undefined) return direction === 'asc' ? -1 : 1;
    if (valB === null || valB === undefined) return direction === 'asc' ? 1 : -1;
    
    if (valA < valB) return direction === 'asc' ? -1 : 1;
    if (valA > valB) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

export function getUniqueValues(data: DataRow[], key: string): string[] {
  const values = new Set(data.map(row => String(row[key])));
  return Array.from(values).sort();
}
