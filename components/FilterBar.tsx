'use client';

import { useState, useRef, useEffect } from 'react';
import { Filter, X, ChevronDown, Calendar, Users, Wrench, Zap, RotateCcw } from 'lucide-react';
import { DashboardFilters } from '@/lib/parseCSV';

interface FilterOption {
  id: string;
  name: string;
  dept?: string;
}

interface FilterOptions {
  departments: string[];
  tools: string[];
  employees: FilterOption[];
  complexities: string[];
  dateMin: string;
  dateMax: string;
}

interface FilterBarProps {
  options: FilterOptions;
  filters: DashboardFilters;
  onChange: (filters: DashboardFilters) => void;
  rowCount: number;
  totalRows: number;
}

const DEPT_COLORS: Record<string, string> = {
  'R&D': '#39FF14',
  'Marketing': '#f59e0b',
  'Customer Support': '#60a5fa',
  'Ops': '#a78bfa',
};
const COMPLEXITY_COLORS: Record<string, string> = {
  Low: '#ef4444',
  Medium: '#f59e0b',
  High: '#39FF14',
};

// ── Reusable multi-select dropdown ──────────────────────────────────────────
function MultiSelect({
  label,
  icon: Icon,
  options,
  selected,
  onToggle,
  colorMap,
  renderOption,
}: {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  colorMap?: Record<string, string>;
  renderOption?: (opt: string) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = selected.length > 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200
          ${isActive
            ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
            : 'bg-white/4 border-bg-border text-text-secondary hover:border-neon-green/20 hover:text-text-primary'
          }`}
      >
        <Icon size={13} />
        {label}
        {isActive && (
          <span className="bg-neon-green text-bg-primary text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {selected.length}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 glass-card border border-bg-border shadow-card z-50 py-1 max-h-64 overflow-y-auto">
          {options.map((opt) => {
            const checked = selected.includes(opt);
            const color = colorMap?.[opt];
            return (
              <button
                key={opt}
                onClick={() => onToggle(opt)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-white/4 transition-colors text-left"
              >
                <div
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    checked ? 'border-neon-green bg-neon-green/20' : 'border-bg-border'
                  }`}
                >
                  {checked && <div className="w-2 h-2 rounded-sm bg-neon-green" />}
                </div>
                {color && (
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                )}
                <span className={checked ? 'text-text-primary' : 'text-text-secondary'}>
                  {renderOption ? renderOption(opt) : opt}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Employee search dropdown ─────────────────────────────────────────────────
function EmployeeSelect({
  employees,
  selected,
  onToggle,
}: {
  employees: FilterOption[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.dept?.toLowerCase().includes(search.toLowerCase())
  );
  const isActive = selected.length > 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200
          ${isActive
            ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
            : 'bg-white/4 border-bg-border text-text-secondary hover:border-neon-green/20 hover:text-text-primary'
          }`}
      >
        <Users size={13} />
        Employee
        {isActive && (
          <span className="bg-neon-green text-bg-primary text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {selected.length}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-60 glass-card border border-bg-border shadow-card z-50 py-1">
          <div className="px-2 py-1.5 border-b border-bg-border">
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-text-primary outline-none placeholder-text-muted"
              autoFocus
            />
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.map((emp) => {
              const checked = selected.includes(emp.id);
              const deptColor = DEPT_COLORS[emp.dept ?? ''] ?? '#94a3b8';
              return (
                <button
                  key={emp.id}
                  onClick={() => onToggle(emp.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-white/4 transition-colors text-left"
                >
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                      checked ? 'border-neon-green bg-neon-green/20' : 'border-bg-border'
                    }`}
                  >
                    {checked && <div className="w-2 h-2 rounded-sm bg-neon-green" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`truncate ${checked ? 'text-text-primary' : 'text-text-secondary'}`}>
                      {emp.name}
                    </div>
                    <div className="text-text-muted" style={{ fontSize: 10 }}>
                      <span style={{ color: deptColor }}>{emp.dept}</span>
                    </div>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-3 py-3 text-xs text-text-muted">No results</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main FilterBar ────────────────────────────────────────────────────────────
export default function FilterBar({ options, filters, onChange, rowCount, totalRows }: FilterBarProps) {
  const hasActiveFilters =
    filters.dateFrom ||
    filters.dateTo ||
    filters.departments.length ||
    filters.tools.length ||
    filters.employees.length ||
    filters.complexities.length;

  const reset = () =>
    onChange({
      dateFrom: '',
      dateTo: '',
      departments: [],
      tools: [],
      employees: [],
      complexities: [],
    });

  const toggleList = (
    key: 'departments' | 'tools' | 'employees' | 'complexities',
    val: string
  ) => {
    const current = filters[key] as string[];
    const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
    onChange({ ...filters, [key]: next });
  };

  return (
    <div className="glass-card px-4 py-3">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Label */}
        <div className="flex items-center gap-2 text-xs text-text-muted shrink-0">
          <Filter size={13} />
          <span className="font-mono font-medium">Filters</span>
        </div>

        <div className="w-px h-4 bg-bg-border shrink-0" />

        {/* Date range */}
        <div className="flex items-center gap-1.5">
          <Calendar size={12} className="text-text-muted" />
          <input
            type="date"
            value={filters.dateFrom}
            min={options.dateMin}
            max={options.dateMax}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
            className="bg-white/4 border border-bg-border rounded-lg px-2 py-1.5 text-xs text-text-secondary font-mono outline-none focus:border-neon-green/30 transition-colors"
          />
          <span className="text-text-muted text-xs">→</span>
          <input
            type="date"
            value={filters.dateTo}
            min={options.dateMin}
            max={options.dateMax}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
            className="bg-white/4 border border-bg-border rounded-lg px-2 py-1.5 text-xs text-text-secondary font-mono outline-none focus:border-neon-green/30 transition-colors"
          />
        </div>

        <div className="w-px h-4 bg-bg-border shrink-0" />

        {/* Multi-selects */}
        <MultiSelect
          label="Department"
          icon={Zap}
          options={options.departments}
          selected={filters.departments}
          onToggle={(v) => toggleList('departments', v)}
          colorMap={DEPT_COLORS}
        />

        <MultiSelect
          label="Tool"
          icon={Wrench}
          options={options.tools}
          selected={filters.tools}
          onToggle={(v) => toggleList('tools', v)}
        />

        <EmployeeSelect
          employees={options.employees}
          selected={filters.employees}
          onToggle={(v) => toggleList('employees', v)}
        />

        <MultiSelect
          label="Complexity"
          icon={Filter}
          options={options.complexities}
          selected={filters.complexities}
          onToggle={(v) => toggleList('complexities', v)}
          colorMap={COMPLEXITY_COLORS}
        />

        {/* Reset */}
        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-alert-red border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-all"
          >
            <RotateCcw size={11} />
            Clear
          </button>
        )}

        {/* Row count */}
        <div className="ml-auto text-xs text-text-muted font-mono">
          {hasActiveFilters ? (
            <span>
              <span className="text-neon-green-dim">{rowCount.toLocaleString()}</span>
              <span> / {totalRows.toLocaleString()} rows</span>
            </span>
          ) : (
            <span>{rowCount.toLocaleString()} rows</span>
          )}
        </div>
      </div>

      {/* Active filter pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2.5 border-t border-bg-border">
          {filters.dateFrom && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-white/5 rounded-full text-xs text-text-secondary border border-bg-border">
              From {filters.dateFrom}
              <button onClick={() => onChange({ ...filters, dateFrom: '' })}>
                <X size={10} className="text-text-muted hover:text-text-primary" />
              </button>
            </span>
          )}
          {filters.dateTo && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-white/5 rounded-full text-xs text-text-secondary border border-bg-border">
              To {filters.dateTo}
              <button onClick={() => onChange({ ...filters, dateTo: '' })}>
                <X size={10} className="text-text-muted hover:text-text-primary" />
              </button>
            </span>
          )}
          {filters.departments.map((d) => (
            <span
              key={d}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border"
              style={{ backgroundColor: `${DEPT_COLORS[d] ?? '#94a3b8'}15`, color: DEPT_COLORS[d] ?? '#94a3b8', borderColor: `${DEPT_COLORS[d] ?? '#94a3b8'}30` }}
            >
              {d}
              <button onClick={() => toggleList('departments', d)}>
                <X size={10} />
              </button>
            </span>
          ))}
          {filters.tools.map((t) => (
            <span key={t} className="flex items-center gap-1 px-2 py-0.5 bg-white/5 rounded-full text-xs text-text-secondary border border-bg-border">
              {t}
              <button onClick={() => toggleList('tools', t)}>
                <X size={10} className="text-text-muted hover:text-text-primary" />
              </button>
            </span>
          ))}
          {filters.employees.map((id) => {
            const emp = options.employees.find((e) => e.id === id);
            return (
              <span key={id} className="flex items-center gap-1 px-2 py-0.5 bg-neon-green/5 rounded-full text-xs text-neon-green-dim border border-neon-green/15">
                👤 {emp?.name ?? id}
                <button onClick={() => toggleList('employees', id)}>
                  <X size={10} />
                </button>
              </span>
            );
          })}
          {filters.complexities.map((c) => (
            <span
              key={c}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border"
              style={{ backgroundColor: `${COMPLEXITY_COLORS[c]}15`, color: COMPLEXITY_COLORS[c], borderColor: `${COMPLEXITY_COLORS[c]}30` }}
            >
              {c}
              <button onClick={() => toggleList('complexities', c)}>
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
