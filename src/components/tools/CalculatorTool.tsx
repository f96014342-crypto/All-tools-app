import React, { useState, useCallback, useEffect } from 'react';
import { Delete, History, RotateCcw, Percent } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

type CalcTab = 'basic' | 'scientific' | 'percentage';

interface HistoryEntry {
  expr: string;
  result: string;
}

// Safe recursive-descent math expression evaluator (no eval/Function)
function evaluateMathExpression(rawExpr: string, angleUnit: 'DEG' | 'RAD'): number {
  const expr = rawExpr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`);

  let pos = 0;

  const skipWhitespace = () => {
    while (pos < expr.length && /\s/.test(expr[pos])) pos++;
  };

  const peek = () => {
    skipWhitespace();
    return expr[pos] ?? '';
  };

  const toRad = (v: number) => (angleUnit === 'DEG' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleUnit === 'DEG' ? (v * 180) / Math.PI : v);

  const factorial = (n: number): number => {
    if (n < 0 || !Number.isInteger(n) || n > 170) throw new Error('Invalid factorial');
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  function parseExpression(): number {
    let left = parseTerm();
    while (true) {
      const ch = peek();
      if (ch === '+') {
        pos++;
        left += parseTerm();
      } else if (ch === '-') {
        pos++;
        left -= parseTerm();
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (true) {
      const ch = peek();
      if (ch === '*') {
        pos++;
        left *= parsePower();
      } else if (ch === '/') {
        pos++;
        const right = parsePower();
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else if (ch === '%') {
        pos++;
        const right = parsePower();
        left = left % right;
      } else {
        break;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek() === '^') {
      pos++;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    const ch = peek();
    if (ch === '+') {
      pos++;
      return parseUnary();
    }
    if (ch === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek() === '!') {
      pos++;
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const ch = peek();
    if (ch === '(') {
      pos++;
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      pos++;
      return val;
    }

    // Function identifier
    if (/[a-zA-Z]/.test(ch)) {
      let name = '';
      while (pos < expr.length && /[a-zA-Z0-9]/.test(expr[pos])) {
        name += expr[pos++];
      }
      if (peek() !== '(') throw new Error(`Expected '(' after ${name}`);
      pos++;
      const arg = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      pos++;

      switch (name) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          if (arg < 0) throw new Error('Invalid square root');
          return Math.sqrt(arg);
        case 'log':
          if (arg <= 0) throw new Error('Invalid logarithm');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Invalid natural log');
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function: ${name}`);
      }
    }

    // Number literal
    let numStr = '';
    while (pos < expr.length && /[0-9.]/.test(expr[pos])) {
      numStr += expr[pos++];
    }
    if (!numStr || numStr === '.') throw new Error('Unexpected token');
    const parsed = Number(numStr);
    if (!Number.isFinite(parsed)) throw new Error('Invalid number');
    return parsed;
  }

  const result = parseExpression();
  skipWhitespace();
  if (pos < expr.length) throw new Error('Unexpected input');
  if (!Number.isFinite(result)) throw new Error('Math overflow');
  return result;
}

function formatResult(n: number): string {
  if (Math.abs(n) < 1e-12) return '0';
  if (Math.abs(n) >= 1e12 || (Math.abs(n) > 0 && Math.abs(n) < 1e-7)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(n.toPrecision(12)).toString();
}

export const CalculatorTool: React.FC = () => {
  const [tab, setTab] = useState<CalcTab>('basic');
  const [expression, setExpression] = useState('');
  const [displayResult, setDisplayResult] = useState('0');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [angleUnit, setAngleUnit] = useState<'DEG' | 'RAD'>('DEG');
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('alltools_calc_history', []);
  const [showHistory, setShowHistory] = useState(false);

  // Percentage Calculator state
  const [pctA, setPctA] = useState('15');
  const [pctB, setPctB] = useState('240');
  const [partVal, setPartVal] = useState('45');
  const [wholeVal, setWholeVal] = useState('180');
  const [fromVal, setFromVal] = useState('120');
  const [toVal, setToVal] = useState('150');

  const appendToken = useCallback((token: string) => {
    setErrorMsg(null);
    setExpression((prev) => prev + token);
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setDisplayResult('0');
    setErrorMsg(null);
  }, []);

  const handleBackspace = useCallback(() => {
    setErrorMsg(null);
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const handleCalculate = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const value = evaluateMathExpression(expression, angleUnit);
      const formatted = formatResult(value);
      setDisplayResult(formatted);
      setErrorMsg(null);
      setHistory((prev) => [{ expr: expression, result: formatted }, ...prev.slice(0, 14)]);
      setExpression(formatted);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid expression');
    }
  }, [expression, angleUnit, setHistory]);

  // Keyboard support for Basic & Scientific
  useEffect(() => {
    if (tab === 'percentage') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9.+\-*/^()%]$/.test(e.key)) {
        e.preventDefault();
        appendToken(e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleCalculate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, appendToken, handleCalculate, handleBackspace, handleClear]);

  // Live preview when expression is valid
  useEffect(() => {
    if (!expression.trim()) {
      setDisplayResult('0');
      return;
    }
    try {
      const val = evaluateMathExpression(expression, angleUnit);
      setDisplayResult(formatResult(val));
      setErrorMsg(null);
    } catch {
      // Wait for user to complete expression
    }
  }, [expression, angleUnit]);

  const basicButtons = [
    ['C', '(', ')', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['0', '.', 'DEL', '='],
  ];

  const scientificRows = [
    [
      { label: 'sin', token: 'sin(' },
      { label: 'cos', token: 'cos(' },
      { label: 'tan', token: 'tan(' },
      { label: '√', token: 'sqrt(' },
      { label: 'x²', token: '^2' },
    ],
    [
      { label: 'log', token: 'log(' },
      { label: 'ln', token: 'ln(' },
      { label: 'π', token: 'π' },
      { label: 'e', token: 'e' },
      { label: 'xʸ', token: '^' },
    ],
    [
      { label: 'asin', token: 'asin(' },
      { label: 'acos', token: 'acos(' },
      { label: 'atan', token: 'atan(' },
      { label: 'n!', token: '!' },
      { label: '|x|', token: 'abs(' },
    ],
  ];

  const handleButtonPress = (key: string) => {
    if (key === 'C') return handleClear();
    if (key === 'DEL') return handleBackspace();
    if (key === '=') return handleCalculate();
    appendToken(key);
  };

  // Percentage calculations
  const p1 = (parseFloat(pctA) || 0) * ((parseFloat(pctB) || 0) / 100);
  const p2 = parseFloat(wholeVal) ? ((parseFloat(partVal) || 0) / parseFloat(wholeVal)) * 100 : 0;
  const p3 = parseFloat(fromVal)
    ? (((parseFloat(toVal) || 0) - parseFloat(fromVal)) / Math.abs(parseFloat(fromVal))) * 100
    : 0;

  return (
    <div className="space-y-5 animate-panel-enter max-w-3xl mx-auto">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
          {(['basic', 'scientific', 'percentage'] as CalcTab[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTab(mode)}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap cursor-pointer ${
                tab === mode
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {tab !== 'percentage' && (
          <div className="flex items-center gap-2">
            {tab === 'scientific' && (
              <button
                type="button"
                onClick={() => setAngleUnit((u) => (u === 'DEG' ? 'RAD' : 'DEG'))}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 cursor-pointer"
              >
                {angleUnit}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowHistory((h) => !h)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <History className="w-4 h-4" />
              <span>History ({history.length})</span>
            </button>
          </div>
        )}
      </div>

      {tab === 'percentage' ? (
        <div className="grid grid-cols-1 gap-4">
          {/* Card 1: X% of Y */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Percent className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>What is X% of Y?</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">Percentage (%)</span>
                <input
                  type="number"
                  value={pctA}
                  onChange={(e) => setPctA(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">Of value</span>
                <input
                  type="number"
                  value={pctB}
                  onChange={(e) => setPctB(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/50 p-3">
                <span className="text-xs text-teal-700 dark:text-teal-300 block">Result</span>
                <span className="text-xl font-bold font-mono tabular-nums text-teal-800 dark:text-teal-200">
                  {formatResult(p1)}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: X is what % of Y */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              X is what percentage of Y?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">Part (X)</span>
                <input
                  type="number"
                  value={partVal}
                  onChange={(e) => setPartVal(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">Whole (Y)</span>
                <input
                  type="number"
                  value={wholeVal}
                  onChange={(e) => setWholeVal(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Share</span>
                <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {parseFloat(wholeVal) ? `${formatResult(p2)}%` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Percentage Change */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Percentage Increase / Decrease
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">From</span>
                <input
                  type="number"
                  value={fromVal}
                  onChange={(e) => setFromVal(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block">
                <span className="text-xs text-slate-500 dark:text-slate-400">To</span>
                <input
                  type="number"
                  value={toVal}
                  onChange={(e) => setToVal(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Change</span>
                <span
                  className={`text-xl font-bold font-mono tabular-nums ${
                    p3 > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : p3 < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {parseFloat(fromVal) ? `${p3 > 0 ? '+' : ''}${formatResult(p3)}%` : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className={`${showHistory ? 'lg:col-span-2' : 'lg:col-span-3'} rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4`}>
            {/* Display Screen */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 text-right">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="font-mono">{memory !== 0 ? `M = ${formatResult(memory)}` : ''}</span>
                <span className="font-mono">{tab === 'scientific' ? angleUnit : 'BASIC'}</span>
              </div>
              <input
                type="text"
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                placeholder="0"
                aria-label="Calculator expression"
                className="w-full bg-transparent text-right font-mono text-lg sm:text-xl text-slate-600 dark:text-slate-300 focus:outline-none"
              />
              <div className="mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-slate-100 truncate">
                {errorMsg ? (
                  <span className="text-base font-medium text-rose-600 dark:text-rose-400">
                    {errorMsg}
                  </span>
                ) : (
                  displayResult
                )}
              </div>
            </div>

            {/* Memory Bar */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: 'MC', fn: () => setMemory(0) },
                { label: 'MR', fn: () => appendToken(formatResult(memory)) },
                {
                  label: 'M+',
                  fn: () => setMemory((m) => m + (Number(displayResult) || 0)),
                },
                {
                  label: 'M-',
                  fn: () => setMemory((m) => m - (Number(displayResult) || 0)),
                },
                { label: '%', fn: () => appendToken('/100') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.fn}
                  className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Scientific Panel */}
            {tab === 'scientific' && (
              <div className="space-y-2">
                {scientificRows.map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-5 gap-2">
                    {row.map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => appendToken(btn.token)}
                        className="min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs sm:text-sm font-mono font-medium text-slate-800 dark:text-slate-200 active:scale-[0.97] transition-all cursor-pointer"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Main Keypad */}
            <div className="space-y-2">
              {basicButtons.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-4 gap-2">
                  {row.map((key) => {
                    const isOp = ['÷', '×', '−', '+'].includes(key);
                    const isEqual = key === '=';
                    const isClear = key === 'C';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleButtonPress(key)}
                        aria-label={key === 'DEL' ? 'Backspace' : key}
                        className={`min-h-[52px] sm:min-h-[56px] rounded-2xl text-lg font-semibold flex items-center justify-center active:scale-[0.97] transition-all cursor-pointer ${
                          isEqual
                            ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                            : isOp
                              ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60'
                              : isClear
                                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {key === 'DEL' ? <Delete className="w-5 h-5" /> : key}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* History Drawer */}
          {showHistory && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col max-h-[480px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Recent Calculations
                </h3>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
              <div className="mt-3 space-y-2 overflow-y-auto flex-1">
                {history.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                    No calculations yet
                  </p>
                ) : (
                  history.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setExpression(item.result)}
                      className="w-full text-right p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                        {item.expr}
                      </div>
                      <div className="text-base font-mono font-semibold text-slate-900 dark:text-slate-100">
                        = {item.result}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
