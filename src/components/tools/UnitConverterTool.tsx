import React, { useState, useMemo } from 'react';
import { ArrowLeftRight, Copy, Check } from 'lucide-react';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'speed' | 'storage';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  // Factor relative to base unit (meters, grams, m/s, bytes)
  factor?: number;
}

const UNIT_GROUPS: Record<
  UnitCategory,
  { label: string; units: UnitDef[] }
> = {
  length: {
    label: 'Length',
    units: [
      { id: 'mm', label: 'Millimeter', symbol: 'mm', factor: 0.001 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', factor: 0.01 },
      { id: 'm', label: 'Meter', symbol: 'm', factor: 1 },
      { id: 'km', label: 'Kilometer', symbol: 'km', factor: 1000 },
      { id: 'in', label: 'Inch', symbol: 'in', factor: 0.0254 },
      { id: 'ft', label: 'Foot', symbol: 'ft', factor: 0.3048 },
      { id: 'yd', label: 'Yard', symbol: 'yd', factor: 0.9144 },
      { id: 'mi', label: 'Mile', symbol: 'mi', factor: 1609.344 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'mg', label: 'Milligram', symbol: 'mg', factor: 0.001 },
      { id: 'g', label: 'Gram', symbol: 'g', factor: 1 },
      { id: 'kg', label: 'Kilogram', symbol: 'kg', factor: 1000 },
      { id: 't', label: 'Metric Ton', symbol: 't', factor: 1_000_000 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', factor: 28.349523125 },
      { id: 'lb', label: 'Pound', symbol: 'lb', factor: 453.59237 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C' },
      { id: 'f', label: 'Fahrenheit', symbol: '°F' },
      { id: 'k', label: 'Kelvin', symbol: 'K' },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'mps', label: 'Meters / second', symbol: 'm/s', factor: 1 },
      { id: 'kmh', label: 'Kilometers / hour', symbol: 'km/h', factor: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hour', symbol: 'mph', factor: 0.44704 },
      { id: 'kn', label: 'Knot', symbol: 'kn', factor: 0.514444 },
      { id: 'fts', label: 'Feet / second', symbol: 'ft/s', factor: 0.3048 },
    ],
  },
  storage: {
    label: 'Data Storage',
    units: [
      { id: 'b', label: 'Byte', symbol: 'B', factor: 1 },
      { id: 'kb', label: 'Kilobyte (1000 B)', symbol: 'KB', factor: 1e3 },
      { id: 'kib', label: 'Kibibyte (1024 B)', symbol: 'KiB', factor: 1024 },
      { id: 'mb', label: 'Megabyte', symbol: 'MB', factor: 1e6 },
      { id: 'mib', label: 'Mebibyte', symbol: 'MiB', factor: 1024 ** 2 },
      { id: 'gb', label: 'Gigabyte', symbol: 'GB', factor: 1e9 },
      { id: 'gib', label: 'Gibibyte', symbol: 'GiB', factor: 1024 ** 3 },
      { id: 'tb', label: 'Terabyte', symbol: 'TB', factor: 1e12 },
    ],
  },
};

function convertValue(
  val: number,
  category: UnitCategory,
  fromId: string,
  toId: string
): number {
  if (!Number.isFinite(val)) return 0;
  if (fromId === toId) return val;

  if (category === 'temperature') {
    let celsius = val;
    if (fromId === 'f') celsius = ((val - 32) * 5) / 9;
    else if (fromId === 'k') celsius = val - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return (celsius * 9) / 5 + 32;
    return celsius + 273.15;
  }

  const group = UNIT_GROUPS[category].units;
  const fromUnit = group.find((u) => u.id === fromId);
  const toUnit = group.find((u) => u.id === toId);
  if (!fromUnit?.factor || !toUnit?.factor) return 0;

  return (val * fromUnit.factor) / toUnit.factor;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) < 1e-12) return '0';
  if (Math.abs(n) >= 1e11 || (Math.abs(n) > 0 && Math.abs(n) < 1e-6)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(n.toPrecision(10)).toString();
}

export const UnitConverterTool: React.FC = () => {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [inputValue, setInputValue] = useState('10');
  const [copied, setCopied] = useState(false);

  const handleCategoryChange = (cat: UnitCategory) => {
    setCategory(cat);
    const units = UNIT_GROUPS[cat].units;
    setFromUnit(units[0].id);
    setToUnit(units[Math.min(2, units.length - 1)].id);
  };

  const numericInput = parseFloat(inputValue);
  const converted = useMemo(() => {
    if (Number.isNaN(numericInput)) return 0;
    return convertValue(numericInput, category, fromUnit, toUnit);
  }, [numericInput, category, fromUnit, toUnit]);

  const allEquivalents = useMemo(() => {
    const val = Number.isNaN(numericInput) ? 0 : numericInput;
    return UNIT_GROUPS[category].units.map((u) => ({
      ...u,
      value: convertValue(val, category, fromUnit, u.id),
    }));
  }, [numericInput, category, fromUnit]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const copyResult = async () => {
    const target = UNIT_GROUPS[category].units.find((u) => u.id === toUnit);
    await navigator.clipboard.writeText(`${formatNum(converted)} ${target?.symbol ?? ''}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6 animate-panel-enter max-w-4xl mx-auto">
      {/* Category Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(Object.keys(UNIT_GROUPS) as UnitCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            {UNIT_GROUPS[cat].label}
          </button>
        ))}
      </div>

      {/* Converter Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          {/* From */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              From
            </label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {UNIT_GROUPS[category].units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter value"
              className="w-full min-h-[52px] px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Swap Button */}
          <div className="flex justify-center md:pb-1">
            <button
              type="button"
              onClick={swapUnits}
              aria-label="Swap units"
              className="min-h-[48px] min-w-[48px] rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          {/* To */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              To
            </label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {UNIT_GROUPS[category].units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
            <div className="flex items-center justify-between min-h-[52px] px-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/60">
              <span className="font-mono text-2xl font-bold tabular-nums text-teal-800 dark:text-teal-200 truncate">
                {Number.isNaN(numericInput) ? '0' : formatNum(converted)}
              </span>
              <button
                type="button"
                onClick={copyResult}
                aria-label="Copy converted result"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/50 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          All {UNIT_GROUPS[category].label} Equivalents
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {allEquivalents.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setToUnit(item.id)}
              className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                item.id === toUnit
                  ? 'border-teal-500/60 bg-teal-50/40 dark:bg-teal-950/20'
                  : 'border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.label} ({item.symbol})
              </div>
              <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100 truncate">
                {formatNum(item.value)}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
