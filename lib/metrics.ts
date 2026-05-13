// Core metric computation for the AI Cost & Usage Intelligence Dashboard

export interface UsageRow {
  date: string;
  department: string;
  employee_id: string;
  employee_name: string;
  tool: string;
  pricing_model: string;
  seats_purchased: number;      // 0 for per-token / per-resolution / per-operation
  cost_usd: number;
  estimated_hours_saved: number;
  task_complexity: 'Low' | 'Medium' | 'High';
  sessions: number;
}

// ─── Complexity multiplier (AAI formula) ───────────────────────────────────
const COMPLEXITY_MULTIPLIER: Record<string, number> = {
  High: 1.5,
  Medium: 1.0,
  Low: 0.5,
};

// ─── Top-level KPIs ────────────────────────────────────────────────────────
export interface KPIs {
  totalSpend: number;
  totalHoursSaved: number;
  costPerHourSaved: number;
  avgAAI: number;
}

export function computeKPIs(rows: UsageRow[]): KPIs {
  const totalSpend = rows.reduce((s, r) => s + r.cost_usd, 0);
  const totalHoursSaved = rows.reduce((s, r) => s + r.estimated_hours_saved, 0);
  const costPerHourSaved = totalHoursSaved > 0 ? totalSpend / totalHoursSaved : 0;
  const toolAAI = computeToolAAI(rows);
  const avgAAI =
    toolAAI.length > 0
      ? toolAAI.reduce((s, t) => s + t.aai, 0) / toolAAI.length
      : 0;
  return { totalSpend, totalHoursSaved, costPerHourSaved, avgAAI };
}

// ─── Per-tool AAI scores ────────────────────────────────────────────────────
export interface ToolAAI {
  tool: string;
  department: string;
  aai: number;
  rawScore: number;
  totalCost: number;
  totalHours: number;
  cphs: number;
  pricing_model: string;
}

export function computeToolAAI(rows: UsageRow[]): ToolAAI[] {
  const toolMap = new Map<
    string,
    {
      tool: string;
      departments: Map<string, number>;
      totalCost: number;
      totalHours: number;
      weightedHours: number;
      pricing_model: string;
    }
  >();

  for (const row of rows) {
    const key = row.tool;
    if (!toolMap.has(key)) {
      toolMap.set(key, {
        tool: row.tool,
        departments: new Map(),
        totalCost: 0,
        totalHours: 0,
        weightedHours: 0,
        pricing_model: row.pricing_model,
      });
    }
    const entry = toolMap.get(key)!;
    entry.totalCost += row.cost_usd;
    entry.totalHours += row.estimated_hours_saved;
    entry.weightedHours +=
      row.estimated_hours_saved * (COMPLEXITY_MULTIPLIER[row.task_complexity] ?? 1.0);
    entry.departments.set(
      row.department,
      (entry.departments.get(row.department) ?? 0) + row.cost_usd
    );
  }

  const rawScores: Array<{ tool: string; raw: number }> = [];
  for (const [, entry] of toolMap) {
    rawScores.push({
      tool: entry.tool,
      raw: entry.totalCost > 0 ? entry.weightedHours / entry.totalCost : 0,
    });
  }

  const minRaw = Math.min(...rawScores.map((r) => r.raw));
  const maxRaw = Math.max(...rawScores.map((r) => r.raw));
  const range = maxRaw - minRaw || 1;

  const result: ToolAAI[] = [];
  for (const [, entry] of toolMap) {
    const rawScore = entry.totalCost > 0 ? entry.weightedHours / entry.totalCost : 0;
    const aai = Math.round(((rawScore - minRaw) / range) * 100);

    let primaryDept = 'Unknown';
    let maxDeptSpend = -1;
    for (const [dept, spend] of entry.departments) {
      if (spend > maxDeptSpend) {
        maxDeptSpend = spend;
        primaryDept = dept;
      }
    }

    result.push({
      tool: entry.tool,
      department: primaryDept,
      aai,
      rawScore,
      totalCost: entry.totalCost,
      totalHours: entry.totalHours,
      cphs: entry.totalHours > 0 ? entry.totalCost / entry.totalHours : 0,
      pricing_model: entry.pricing_model,
    });
  }

  return result.sort((a, b) => b.aai - a.aai);
}

// ─── Scatter matrix data ────────────────────────────────────────────────────
export interface ScatterPoint {
  tool: string;
  department: string;
  x: number;
  y: number;
  aai: number;
  cphs: number;
  pricing_model: string;
}

export function computeScatterData(rows: UsageRow[]): ScatterPoint[] {
  const toolAAI = computeToolAAI(rows);
  return toolAAI.map((t) => ({
    tool: t.tool,
    department: t.department,
    x: Math.round(t.totalCost),
    y: Math.round(t.totalHours),
    aai: t.aai,
    cphs: Math.round(t.cphs * 100) / 100,
    pricing_model: t.pricing_model,
  }));
}

// ─── Spend by department per month ─────────────────────────────────────────
export interface MonthlySpend {
  month: string;
  [dept: string]: number | string;
}

export function computeMonthlySpend(rows: UsageRow[]): MonthlySpend[] {
  const monthMap = new Map<string, Map<string, number>>();

  for (const row of rows) {
    const month = row.date.slice(0, 7);
    if (!monthMap.has(month)) monthMap.set(month, new Map());
    const deptMap = monthMap.get(month)!;
    deptMap.set(row.department, (deptMap.get(row.department) ?? 0) + row.cost_usd);
  }

  const result: MonthlySpend[] = [];
  for (const [month, deptMap] of monthMap) {
    const entry: MonthlySpend = { month: formatMonth(month) };
    for (const [dept, spend] of deptMap) {
      entry[dept] = Math.round(spend * 100) / 100;
    }
    result.push(entry);
  }

  return result.sort((a, b) => a.month.localeCompare(b.month));
}

function formatMonth(yyyymm: string): string {
  const [year, month] = yyyymm.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

// ─── Seat utilization — derived from CSV data (no hardcoded config) ─────────
export interface SeatUtilization {
  tool: string;
  seatsLicensed: number;
  activeUsers: number;
  utilizationPct: number;
  wasteCost: number;
  totalCost: number;
}

export function computeSeatUtilization(rows: UsageRow[]): SeatUtilization[] {
  const perSeatRows = rows.filter((r) => r.pricing_model === 'per-seat' && r.seats_purchased > 0);

  // Group by tool
  const toolMap = new Map<string, { seats: number; users: Set<string>; cost: number }>();
  for (const row of perSeatRows) {
    if (!toolMap.has(row.tool)) {
      toolMap.set(row.tool, { seats: row.seats_purchased, users: new Set(), cost: 0 });
    }
    const entry = toolMap.get(row.tool)!;
    entry.users.add(row.employee_id);
    entry.cost += row.cost_usd;
    // Keep max seats seen (should be consistent)
    if (row.seats_purchased > entry.seats) entry.seats = row.seats_purchased;
  }

  const result: SeatUtilization[] = [];
  for (const [tool, { seats, users, cost }] of toolMap) {
    const activeUsers = users.size;
    const utilizationPct = seats > 0 ? Math.min(100, Math.round((activeUsers / seats) * 100)) : 0;
    const wasteFraction = Math.max(0, 1 - utilizationPct / 100);
    result.push({
      tool,
      seatsLicensed: seats,
      activeUsers,
      utilizationPct,
      wasteCost: Math.round(cost * wasteFraction),
      totalCost: Math.round(cost),
    });
  }

  return result.filter((r) => r.totalCost > 0).sort((a, b) => a.utilizationPct - b.utilizationPct);
}

// ─── User-level metrics + anomaly detection ─────────────────────────────────
export interface UserMetrics {
  employee_id: string;
  employee_name: string;
  department: string;
  totalCost: number;
  totalHours: number;
  totalSessions: number;
  avgCostPerSession: number;
  avgHoursPerSession: number;
  cphs: number;
  aai: number;
  tools: string[];
  anomalyScore: number;         // 0–100, higher = more anomalous
  anomalyFlags: string[];       // human-readable reasons
}

export function computeUserMetrics(rows: UsageRow[]): UserMetrics[] {
  const userMap = new Map<
    string,
    {
      name: string;
      dept: string;
      totalCost: number;
      totalHours: number;
      totalSessions: number;
      weightedHours: number;
      tools: Set<string>;
      complexityCounts: Record<string, number>;
    }
  >();

  for (const row of rows) {
    const key = row.employee_id;
    if (!userMap.has(key)) {
      userMap.set(key, {
        name: row.employee_name,
        dept: row.department,
        totalCost: 0,
        totalHours: 0,
        totalSessions: 0,
        weightedHours: 0,
        tools: new Set(),
        complexityCounts: { Low: 0, Medium: 0, High: 0 },
      });
    }
    const u = userMap.get(key)!;
    u.totalCost += row.cost_usd;
    u.totalHours += row.estimated_hours_saved;
    u.totalSessions += row.sessions;
    u.weightedHours += row.estimated_hours_saved * (COMPLEXITY_MULTIPLIER[row.task_complexity] ?? 1.0);
    u.tools.add(row.tool);
    u.complexityCounts[row.task_complexity] = (u.complexityCounts[row.task_complexity] ?? 0) + 1;
  }

  // Compute raw AAI scores for normalization
  const rawScores: number[] = [];
  for (const [, u] of userMap) {
    rawScores.push(u.totalCost > 0 ? u.weightedHours / u.totalCost : 0);
  }
  const minRaw = Math.min(...rawScores);
  const maxRaw = Math.max(...rawScores);
  const range = maxRaw - minRaw || 1;

  // Department-level averages for peer comparison
  const deptStats = new Map<string, { totalCost: number; totalSessions: number; count: number; totalHours: number }>();
  for (const [, u] of userMap) {
    if (!deptStats.has(u.dept)) deptStats.set(u.dept, { totalCost: 0, totalSessions: 0, count: 0, totalHours: 0 });
    const d = deptStats.get(u.dept)!;
    d.totalCost += u.totalCost;
    d.totalSessions += u.totalSessions;
    d.count += 1;
    d.totalHours += u.totalHours;
  }

  const result: UserMetrics[] = [];
  let rawIdx = 0;

  for (const [empId, u] of userMap) {
    const rawScore = rawScores[rawIdx++];
    const aai = Math.round(((rawScore - minRaw) / range) * 100);

    const avgCostPerSession = u.totalSessions > 0 ? u.totalCost / u.totalSessions : 0;
    const avgHoursPerSession = u.totalSessions > 0 ? u.totalHours / u.totalSessions : 0;
    const cphs = u.totalHours > 0 ? u.totalCost / u.totalHours : 0;

    const dept = deptStats.get(u.dept)!;
    const avgDeptCostPerSession = dept.count > 0 ? dept.totalCost / dept.totalSessions : 0;
    const avgDeptHoursPerSession = dept.count > 0 ? dept.totalHours / dept.totalSessions : 0;

    // ─── Anomaly Detection Logic ─────────────────────────────────────────
    const flags: string[] = [];
    let anomalyScore = 0;

    // Flag 1: Cost per session far above dept average (>2.5x)
    if (avgDeptCostPerSession > 0 && avgCostPerSession > avgDeptCostPerSession * 2.5) {
      flags.push('Cost/session is 2.5× above dept average');
      anomalyScore += 35;
    }

    // Flag 2: Hours per session far below dept average (<30%)
    if (avgDeptHoursPerSession > 0 && avgHoursPerSession < avgDeptHoursPerSession * 0.3) {
      flags.push('Hours saved/session far below dept peers');
      anomalyScore += 30;
    }

    // Flag 3: Low complexity dominates (>80% Low complexity)
    const totalEntries = Object.values(u.complexityCounts).reduce((s, c) => s + c, 0);
    const lowPct = totalEntries > 0 ? u.complexityCounts.Low / totalEntries : 0;
    if (lowPct > 0.8 && u.totalCost > 500) {
      flags.push('80%+ usage is Low-complexity tasks');
      anomalyScore += 20;
    }

    // Flag 4: Extremely high session count relative to cost (churning sessions)
    if (u.totalSessions > 800 && avgHoursPerSession < 1.5) {
      flags.push('Unusually high session count with low productivity');
      anomalyScore += 25;
    }

    // Flag 5: AAI below 15 with significant spend (>$1k)
    if (aai < 15 && u.totalCost > 1000) {
      flags.push('Low AAI score despite significant spend');
      anomalyScore += 15;
    }

    // Cap at 100
    anomalyScore = Math.min(100, anomalyScore);

    result.push({
      employee_id: empId,
      employee_name: u.name,
      department: u.dept,
      totalCost: Math.round(u.totalCost),
      totalHours: Math.round(u.totalHours),
      totalSessions: u.totalSessions,
      avgCostPerSession: Math.round(avgCostPerSession * 100) / 100,
      avgHoursPerSession: Math.round(avgHoursPerSession * 100) / 100,
      cphs: Math.round(cphs * 100) / 100,
      aai,
      tools: Array.from(u.tools),
      anomalyScore,
      anomalyFlags: flags,
    });
  }

  return result.sort((a, b) => b.anomalyScore - a.anomalyScore);
}

// ─── Data summary for AI prompts ────────────────────────────────────────────
export interface DataSummary {
  totalSpend: number;
  totalHoursSaved: number;
  cphs: number;
  avgAAI: number;
  topTools: Array<{ tool: string; cost: number; hours: number; aai: number; dept: string }>;
  bottomTools: Array<{ tool: string; cost: number; hours: number; aai: number; dept: string }>;
  departmentSpend: Record<string, number>;
  months: string[];
  flaggedUsers: Array<{ name: string; dept: string; flags: string[]; anomalyScore: number }>;
}

export function computeDataSummary(rows: UsageRow[]): DataSummary {
  const kpis = computeKPIs(rows);
  const toolAAI = computeToolAAI(rows);
  const userMetrics = computeUserMetrics(rows);

  const deptSpend: Record<string, number> = {};
  for (const row of rows) {
    deptSpend[row.department] = (deptSpend[row.department] ?? 0) + row.cost_usd;
  }

  const months = [...new Set(rows.map((r) => r.date.slice(0, 7)))].sort();
  const flaggedUsers = userMetrics
    .filter((u) => u.anomalyScore >= 30)
    .slice(0, 5)
    .map((u) => ({
      name: u.employee_name,
      dept: u.department,
      flags: u.anomalyFlags,
      anomalyScore: u.anomalyScore,
    }));

  return {
    totalSpend: Math.round(kpis.totalSpend),
    totalHoursSaved: Math.round(kpis.totalHoursSaved),
    cphs: Math.round(kpis.costPerHourSaved * 100) / 100,
    avgAAI: Math.round(kpis.avgAAI),
    topTools: toolAAI.slice(0, 4).map((t) => ({
      tool: t.tool,
      cost: Math.round(t.totalCost),
      hours: Math.round(t.totalHours),
      aai: t.aai,
      dept: t.department,
    })),
    bottomTools: toolAAI.slice(-4).map((t) => ({
      tool: t.tool,
      cost: Math.round(t.totalCost),
      hours: Math.round(t.totalHours),
      aai: t.aai,
      dept: t.department,
    })),
    departmentSpend: Object.fromEntries(
      Object.entries(deptSpend).map(([k, v]) => [k, Math.round(v)])
    ),
    months,
    flaggedUsers,
  };
}
