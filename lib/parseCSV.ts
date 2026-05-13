import Papa from 'papaparse';
import { UsageRow } from './metrics';

export async function parseCSV(filePath: string): Promise<UsageRow[]> {
  const response = await fetch(filePath);
  const text = await response.text();

  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows: UsageRow[] = results.data.map((row) => ({
          date: row.date?.trim() ?? '',
          department: row.department?.trim() ?? '',
          employee_id: row.employee_id?.trim() ?? '',
          employee_name: row.employee_name?.trim() ?? '',
          tool: row.tool?.trim() ?? '',
          pricing_model: row.pricing_model?.trim() ?? '',
          seats_purchased: parseInt(row.seats_purchased) || 0,
          cost_usd: parseFloat(row.cost_usd) || 0,
          estimated_hours_saved: parseFloat(row.estimated_hours_saved) || 0,
          task_complexity: (row.task_complexity?.trim() as UsageRow['task_complexity']) ?? 'Medium',
          sessions: parseInt(row.sessions) || 1,
        }));
        resolve(rows.filter((r) => r.date && r.tool));
      },
      error: (err: Error) => reject(err),
    });
  });
}

// ─── Filter helpers ────────────────────────────────────────────────────────
export interface DashboardFilters {
  dateFrom: string;       // 'YYYY-MM-DD' or ''
  dateTo: string;         // 'YYYY-MM-DD' or ''
  departments: string[];  // empty = all
  tools: string[];        // empty = all
  employees: string[];    // employee_ids, empty = all
  complexities: string[]; // empty = all
}

export function applyFilters(rows: UsageRow[], filters: DashboardFilters): UsageRow[] {
  return rows.filter((row) => {
    if (filters.dateFrom && row.date < filters.dateFrom) return false;
    if (filters.dateTo && row.date > filters.dateTo) return false;
    if (filters.departments.length && !filters.departments.includes(row.department)) return false;
    if (filters.tools.length && !filters.tools.includes(row.tool)) return false;
    if (filters.employees.length && !filters.employees.includes(row.employee_id)) return false;
    if (filters.complexities.length && !filters.complexities.includes(row.task_complexity)) return false;
    return true;
  });
}

export function getFilterOptions(rows: UsageRow[]) {
  return {
    departments: [...new Set(rows.map((r) => r.department))].sort(),
    tools: [...new Set(rows.map((r) => r.tool))].sort(),
    employees: [...new Map(rows.map((r) => [r.employee_id, { id: r.employee_id, name: r.employee_name, dept: r.department }])).values()].sort((a, b) => a.name.localeCompare(b.name)),
    complexities: ['Low', 'Medium', 'High'],
    dateMin: rows.reduce((min, r) => r.date < min ? r.date : min, rows[0]?.date ?? ''),
    dateMax: rows.reduce((max, r) => r.date > max ? r.date : max, rows[0]?.date ?? ''),
  };
}
