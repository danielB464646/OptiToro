/**
 * OptiToro — Rich Dataset Generator
 * Generates ~700 rows spanning Jan 2025 – May 2026
 * Includes employee tracking, seats_purchased column, and hidden anomalies
 */

const fs = require('fs');
const path = require('path');

// ─── Employees ────────────────────────────────────────────────────────────────
const employees = [
  // R&D (8 people)
  { id: 'emp_001', name: 'Lior Ben-David',    dept: 'R&D',              tools: ['GitHub Copilot', 'Cursor', 'ChatGPT Plus'] },
  { id: 'emp_002', name: 'Maya Shapiro',       dept: 'R&D',              tools: ['GitHub Copilot', 'Claude API', 'Gemini API'] },
  { id: 'emp_003', name: 'Ariel Cohen',        dept: 'R&D',              tools: ['Gemini API', 'Cursor', 'Claude API'] }, // power user — exceptional ROI
  { id: 'emp_004', name: 'Noa Friedman',       dept: 'R&D',              tools: ['GitHub Copilot', 'ChatGPT Plus'] },
  { id: 'emp_005', name: 'Eitan Levy',         dept: 'R&D',              tools: ['Cursor', 'Gemini API', 'ChatGPT Plus'] },
  { id: 'emp_006', name: 'Dana Katz',          dept: 'R&D',              tools: ['ChatGPT Plus', 'Claude API'] },
  { id: 'emp_007', name: 'Yoav Mizrahi',       dept: 'R&D',              tools: ['GitHub Copilot', 'Claude API'] },
  { id: 'emp_008', name: 'Tal Rosen',          dept: 'R&D',              tools: ['GitHub Copilot', 'ChatGPT Plus'] }, // ANOMALY: account sharing / overuse

  // Marketing (5 people)
  { id: 'emp_009', name: 'Shira Goldberg',     dept: 'Marketing',        tools: ['Midjourney', 'Jasper', 'ChatGPT Plus'] },
  { id: 'emp_010', name: 'Omer Peretz',        dept: 'Marketing',        tools: ['Jasper', 'Copy.ai', 'Canva Magic Studio'] },
  { id: 'emp_011', name: 'Rachel Stern',       dept: 'Marketing',        tools: ['Midjourney', 'Canva Magic Studio'] }, // ANOMALY: personal use (low complexity, low hours, high sessions)
  { id: 'emp_012', name: 'Ben Avraham',        dept: 'Marketing',        tools: ['Copy.ai', 'ChatGPT Plus', 'Jasper'] },
  { id: 'emp_013', name: 'Michal Dayan',       dept: 'Marketing',        tools: ['Canva Magic Studio', 'Midjourney', 'Jasper'] },

  // Customer Support (6 people)
  { id: 'emp_014', name: 'Amir Cohen',         dept: 'Customer Support', tools: ['Intercom Fin', 'ChatGPT Plus'] },
  { id: 'emp_015', name: 'Tamar Levi',         dept: 'Customer Support', tools: ['Intercom Fin', 'Zendesk AI'] },
  { id: 'emp_016', name: 'Yael Barak',         dept: 'Customer Support', tools: ['Zendesk AI', 'ChatGPT Plus'] },
  { id: 'emp_017', name: 'Ron Israeli',        dept: 'Customer Support', tools: ['Intercom Fin', 'Zendesk AI'] },
  { id: 'emp_018', name: 'Hila Friedman',      dept: 'Customer Support', tools: ['ChatGPT Plus', 'Zendesk AI'] },
  { id: 'emp_019', name: 'Gal Schwartz',       dept: 'Customer Support', tools: ['Claude API', 'ChatGPT Plus'] }, // ANOMALY: using Claude API for personal use (should only use Intercom Fin)

  // Ops (4 people)
  { id: 'emp_020', name: 'Itay Berkowitz',     dept: 'Ops',              tools: ['Notion AI', 'Zapier AI', 'Otter.ai'] },
  { id: 'emp_021', name: 'Nir Hazan',          dept: 'Ops',              tools: ['Zapier AI', 'Claude API'] },
  { id: 'emp_022', name: 'Limor Ashkenazi',    dept: 'Ops',              tools: ['Notion AI', 'Otter.ai'] },
  { id: 'emp_023', name: 'Dor Kagan',          dept: 'Ops',              tools: ['Zapier AI', 'Notion AI', 'Claude API'] },
];

// ─── Tool Configuration ────────────────────────────────────────────────────────
// seats_purchased: per-seat tools have a seat count, others 0
const toolConfig = {
  'GitHub Copilot':      { pricing: 'per-seat',       seats: 15, baseCostPerEntry: 400,  baseHours: 28,  complexities: ['High', 'High', 'Medium'] },
  'Cursor':              { pricing: 'per-seat',       seats: 10, baseCostPerEntry: 300,  baseHours: 32,  complexities: ['High', 'High', 'High'] },
  'Claude API':          { pricing: 'per-token',      seats: 0,  baseCostPerEntry: 45,   baseHours: 25,  complexities: ['High', 'High', 'Medium'] },
  'Gemini API':          { pricing: 'per-token',      seats: 0,  baseCostPerEntry: 12,   baseHours: 22,  complexities: ['High', 'High', 'Medium'] },
  'ChatGPT Plus':        { pricing: 'per-seat',       seats: 12, baseCostPerEntry: 20,   baseHours: 6,   complexities: ['Low', 'Low', 'Medium'] },
  'Midjourney':          { pricing: 'per-seat',       seats: 20, baseCostPerEntry: 30,   baseHours: 5,   complexities: ['Low', 'Low', 'Low'] },
  'Jasper':              { pricing: 'per-seat',       seats: 6,  baseCostPerEntry: 49,   baseHours: 9,   complexities: ['Medium', 'Medium', 'Low'] },
  'Copy.ai':             { pricing: 'per-seat',       seats: 5,  baseCostPerEntry: 36,   baseHours: 6,   complexities: ['Low', 'Low', 'Medium'] },
  'Canva Magic Studio':  { pricing: 'per-seat',       seats: 8,  baseCostPerEntry: 17,   baseHours: 4,   complexities: ['Low', 'Low', 'Low'] },
  'Intercom Fin':        { pricing: 'per-resolution', seats: 0,  baseCostPerEntry: 1050, baseHours: 340, complexities: ['Medium', 'Medium', 'High'] },
  'Zendesk AI':          { pricing: 'per-resolution', seats: 0,  baseCostPerEntry: 820,  baseHours: 200, complexities: ['Medium', 'Medium', 'Medium'] },
  'Notion AI':           { pricing: 'per-seat',       seats: 25, baseCostPerEntry: 8,    baseHours: 12,  complexities: ['Low', 'Medium', 'Low'] },
  'Zapier AI':           { pricing: 'per-operation',  seats: 0,  baseCostPerEntry: 290,  baseHours: 160, complexities: ['Medium', 'Medium', 'High'] },
  'Otter.ai':            { pricing: 'per-seat',       seats: 10, baseCostPerEntry: 8,    baseHours: 6,   complexities: ['Low', 'Low', 'Low'] },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
function rnd(min, max) {
  return Math.random() * (max - min) + min;
}
function rndInt(min, max) {
  return Math.round(rnd(min, max));
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function fmt2(n) {
  return n.toFixed(2);
}
function dateStr(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// ─── Row Generator ────────────────────────────────────────────────────────────
const rows = [];

function addRow({ date, emp, tool, costMult = 1, hoursMult = 1, complexityOverride = null, sessionsMult = 1 }) {
  const cfg = toolConfig[tool];
  const complexity = complexityOverride || pick(cfg.complexities);
  const cost = Math.max(1, cfg.baseCostPerEntry * costMult * rnd(0.85, 1.2));
  const hours = Math.max(0.5, cfg.baseHours * hoursMult * rnd(0.8, 1.25));
  const sessions = Math.max(1, rndInt(3, 15) * sessionsMult);

  rows.push({
    date,
    department: emp.dept,
    employee_id: emp.id,
    employee_name: emp.name,
    tool,
    pricing_model: cfg.pricing,
    seats_purchased: cfg.seats,
    cost_usd: fmt2(cost),
    estimated_hours_saved: fmt2(hours),
    task_complexity: complexity,
    sessions: sessions,
  });
}

// ─── Data Generation ──────────────────────────────────────────────────────────
// Span: Jan 2025 – May 2026
// Each month, each employee uses each of their tools 1-2 times

const months = [];
// 2025: all 12 months
for (let m = 1; m <= 12; m++) months.push({ year: 2025, month: m });
// 2026: Jan–May
for (let m = 1; m <= 5; m++) months.push({ year: 2026, month: m });

for (const { year, month } of months) {
  for (const emp of employees) {
    for (const tool of emp.tools) {
      // Main entry - every employee uses each tool once per month
      const day1 = rndInt(1, 14);
      addRow({ date: dateStr(year, month, day1), emp, tool });

      // Some tools get a second entry (high-usage employees)
      if (['emp_001','emp_002','emp_003','emp_005','emp_009','emp_015'].includes(emp.id) && Math.random() > 0.4) {
        const day2 = rndInt(15, 28);
        addRow({ date: dateStr(year, month, day2), emp, tool });
      }
    }
  }
}

// ─── ANOMALY 1: Tal Rosen (emp_008) — Account Sharing / Overuse ────────────
// From Apr 2025 onwards, GitHub Copilot sessions explode (3-4x) suggesting
// he is sharing his seat or running automated jobs
const anomaly1Months = months.filter(m => m.year === 2025 && m.month >= 4 || m.year === 2026);
for (const { year, month } of anomaly1Months) {
  for (let i = 0; i < 3; i++) {
    const day = rndInt(1, 28);
    addRow({
      date: dateStr(year, month, day),
      emp: employees.find(e => e.id === 'emp_008'),
      tool: 'GitHub Copilot',
      costMult: 1.0,
      hoursMult: 0.4,        // low hours per session — automated/shallow use
      complexityOverride: 'Low',
      sessionsMult: 4,       // huge session count
    });
  }
  // Also add ChatGPT Plus anomaly entries
  const day = rndInt(1, 28);
  addRow({
    date: dateStr(year, month, day),
    emp: employees.find(e => e.id === 'emp_008'),
    tool: 'ChatGPT Plus',
    costMult: 1.0,
    hoursMult: 0.3,
    complexityOverride: 'Low',
    sessionsMult: 3,
  });
}

// ─── ANOMALY 2: Rachel Stern (emp_011) — Personal Use of Midjourney ────────
// High sessions, very low hours saved, always Low complexity → personal art projects
const anomaly2Months = months.filter(m => m.year === 2025 && m.month >= 3 || m.year === 2026);
for (const { year, month } of anomaly2Months) {
  for (let i = 0; i < 2; i++) {
    const day = rndInt(1, 28);
    addRow({
      date: dateStr(year, month, day),
      emp: employees.find(e => e.id === 'emp_011'),
      tool: 'Midjourney',
      costMult: 1.0,
      hoursMult: 0.15,       // almost no hours saved — personal use
      complexityOverride: 'Low',
      sessionsMult: 5,       // very high sessions for the hours
    });
  }
}

// ─── ANOMALY 3: Gal Schwartz (emp_019) — Unauthorized Claude API ───────────
// Customer Support agent using Claude API (not in their approved toolkit)
// High cost, Low complexity — possible personal coding assistant use
const anomaly3Months = months.filter(m => m.year === 2025 && m.month >= 6 || m.year === 2026);
for (const { year, month } of anomaly3Months) {
  const day = rndInt(1, 28);
  const costSpike = month === 8 && year === 2025 ? 3.5 : 1;  // Aug spike
  addRow({
    date: dateStr(year, month, day),
    emp: employees.find(e => e.id === 'emp_019'),
    tool: 'Claude API',
    costMult: 2.5 * costSpike,   // using API heavily, far above peers
    hoursMult: 0.25,              // poor return
    complexityOverride: 'Low',
    sessionsMult: 6,
  });
}

// ─── ANOMALY 4: Marketing ChatGPT Spend Spike — September 2025 ─────────────
// Team-wide marketing ChatGPT usage triples with no corresponding productivity gain
const mktgEmps = employees.filter(e => e.dept === 'Marketing' && e.tools.includes('ChatGPT Plus'));
for (const emp of mktgEmps) {
  for (let i = 0; i < 4; i++) {
    addRow({
      date: dateStr(2025, 9, rndInt(1, 28)),
      emp,
      tool: 'ChatGPT Plus',
      costMult: 3.0,
      hoursMult: 0.6,
      complexityOverride: 'Low',
      sessionsMult: 2,
    });
  }
}

// ─── ANOMALY 5: Ariel Cohen (emp_003) — Exceptional Gemini API ROI ──────────
// Top performer — consistently extracts much more value than peers
const anomaly5Months = months.filter(m => m.year === 2025 && m.month >= 1 || m.year === 2026);
for (const { year, month } of anomaly5Months) {
  addRow({
    date: dateStr(year, month, rndInt(5, 25)),
    emp: employees.find(e => e.id === 'emp_003'),
    tool: 'Gemini API',
    costMult: 0.5,             // very efficient (low token waste)
    hoursMult: 4.0,            // 4x hours saved vs peers
    complexityOverride: 'High',
    sessionsMult: 1,
  });
}

// ─── ANOMALY 6: R&D Cost Spike — October 2025 ───────────────────────────────
// Cross-team spike in Claude API usage in October — new project kicked off
const rndEmps = employees.filter(e => e.dept === 'R&D' && e.tools.includes('Claude API'));
for (const emp of rndEmps) {
  for (let i = 0; i < 3; i++) {
    addRow({
      date: dateStr(2025, 10, rndInt(1, 28)),
      emp,
      tool: 'Claude API',
      costMult: 2.8,
      hoursMult: 1.6,
      complexityOverride: 'High',
      sessionsMult: 2,
    });
  }
}

// ─── ANOMALY 7: Intercom Fin Cost Trend — Increasing Month over Month ────────
// Customer Support's Intercom Fin costs grow 8% each month (support volume growing)
// Already embedded in base data — just add a trend multiplier month-over-month
// (handled via extra entries in busy months)
const csEmps = employees.filter(e => e.dept === 'Customer Support' && e.tools.includes('Intercom Fin'));
const busyMonths = [7, 8, 9, 10, 11]; // summer-fall busy season
for (const m of busyMonths) {
  for (const emp of csEmps.slice(0, 3)) {
    addRow({
      date: dateStr(2025, m, rndInt(8, 22)),
      emp,
      tool: 'Intercom Fin',
      costMult: 1.3 + (m - 7) * 0.1,
      hoursMult: 1.2,
      complexityOverride: 'Medium',
      sessionsMult: 1,
    });
  }
}

// ─── Sort by date ─────────────────────────────────────────────────────────────
rows.sort((a, b) => a.date.localeCompare(b.date));

// ─── Write CSV ────────────────────────────────────────────────────────────────
const headers = [
  'date', 'department', 'employee_id', 'employee_name', 'tool',
  'pricing_model', 'seats_purchased', 'cost_usd', 'estimated_hours_saved',
  'task_complexity', 'sessions'
];

const csvLines = [headers.join(',')];
for (const row of rows) {
  csvLines.push(headers.map(h => row[h]).join(','));
}

const outPath = path.join(__dirname, '..', 'public', 'MockData.csv');
fs.writeFileSync(outPath, csvLines.join('\n'), 'utf-8');
console.log(`✅ Generated ${rows.length} rows → ${outPath}`);

// Print a summary of anomalies for verification
const emp008rows = rows.filter(r => r.employee_id === 'emp_008');
const emp011rows = rows.filter(r => r.employee_id === 'emp_011');
const emp019rows = rows.filter(r => r.employee_id === 'emp_019');
console.log(`\n📊 Anomaly summary:`);
console.log(`  emp_008 (Tal Rosen) — ${emp008rows.length} rows, total sessions: ${emp008rows.reduce((s,r)=>s+r.sessions,0)}`);
console.log(`  emp_011 (Rachel Stern) — ${emp011rows.length} rows, avg hours: ${(emp011rows.reduce((s,r)=>s+parseFloat(r.estimated_hours_saved),0)/emp011rows.length).toFixed(1)}`);
console.log(`  emp_019 (Gal Schwartz) — ${emp019rows.length} Claude API rows`);
console.log(`  Oct 2025 R&D spike: ${rows.filter(r=>r.date.startsWith('2025-10') && r.department==='R&D').length} rows`);
