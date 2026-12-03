import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Flashlight,
  Sun,
  X,
  Copy,
  Check,
  RefreshCw,
  KeyRound,
  Cake,
  CalendarDays,
} from 'lucide-react';

/* -------------------- FLASHLIGHT -------------------- */
export const FlashlightTool: React.FC = () => {
  const [torchOn, setTorchOn] = useState(false);
  const [screenLightOn, setScreenLightOn] = useState(false);
  const [screenBrightness, setScreenBrightness] = useState(100);
  const [warmTint, setWarmTint] = useState(false);
  const [torchNotice, setTorchNotice] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTorch = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setTorchOn(false);
  }, []);

  useEffect(() => {
    return () => stopTorch();
  }, [stopTorch]);

  const toggleHardwareTorch = async () => {
    if (torchOn) {
      stopTorch();
      return;
    }
    setTorchNotice(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setTorchNotice('Hardware LED torch API is unavailable in this browser. Use Screen Light mode below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities?.() as MediaTrackCapabilities & {
        torch?: boolean;
      };
      if (!capabilities?.torch) {
        stream.getTracks().forEach((t) => t.stop());
        setTorchNotice(
          'This device/browser does not expose the rear LED torch to web apps. Screen Light mode works everywhere!'
        );
        return;
      }
      await track.applyConstraints({
        advanced: [{ torch: true } as MediaTrackConstraintSet],
      });
      streamRef.current = stream;
      setTorchOn(true);
    } catch {
      setTorchNotice(
        'Camera permission was denied or hardware torch is unavailable. Use Screen Light mode instead.'
      );
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
        <div
          className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
            torchOn
              ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Flashlight className="w-9 h-9" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {torchOn ? 'Camera LED Torch On' : 'Flashlight Ready'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Hardware torch works on supported Android Chrome devices. Screen Light works on every device.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={toggleHardwareTorch}
            className={`min-h-[48px] px-4 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
              torchOn
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-teal-600 hover:bg-teal-700 text-white'
            }`}
          >
            <Flashlight className="w-4 h-4" />
            <span>{torchOn ? 'Turn Off Torch' : 'Hardware Torch'}</span>
          </button>

          <button
            type="button"
            onClick={() => setScreenLightOn(true)}
            className="min-h-[48px] px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-800 hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sun className="w-4 h-4" />
            <span>Screen Light</span>
          </button>
        </div>

        {torchNotice && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200 text-left">
            {torchNotice}
          </div>
        )}
      </div>

      {screenLightOn && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between p-6"
          style={{
            backgroundColor: warmTint ? '#fef3c7' : '#ffffff',
            opacity: Math.max(0.2, screenBrightness / 100),
          }}
        >
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setScreenLightOn(false)}
              className="min-h-[48px] px-5 rounded-2xl bg-slate-900 text-white text-sm font-semibold flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close Light</span>
            </button>
          </div>

          <div className="mx-auto w-full max-w-sm rounded-3xl bg-slate-900/90 text-white p-5 space-y-4">
            <label className="block">
              <div className="flex justify-between text-xs mb-1.5">
                <span>Intensity</span>
                <span className="font-mono">{screenBrightness}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={100}
                value={screenBrightness}
                onChange={(e) => setScreenBrightness(Number(e.target.value))}
                className="w-full accent-teal-400"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWarmTint(false)}
                className={`flex-1 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                  !warmTint ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-300'
                }`}
              >
                Cool White
              </button>
              <button
                type="button"
                onClick={() => setWarmTint(true)}
                className={`flex-1 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                  warmTint ? 'bg-amber-200 text-slate-900' : 'bg-slate-800 text-slate-300'
                }`}
              >
                Warm Lamp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- PASSWORD GENERATOR -------------------- */
function generateSecurePassword(opts: {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}): string {
  let upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let lowerChars = 'abcdefghijklmnopqrstuvwxyz';
  let numChars = '0123456789';
  const symChars = '!@#$%^&*()-_=+[]{}|;:,.<>?';

  if (opts.avoidAmbiguous) {
    upperChars = upperChars.replace(/[IO]/g, '');
    lowerChars = lowerChars.replace(/[lo]/g, '');
    numChars = numChars.replace(/[01]/g, '');
  }

  const pools: string[] = [];
  if (opts.upper) pools.push(upperChars);
  if (opts.lower) pools.push(lowerChars);
  if (opts.numbers) pools.push(numChars);
  if (opts.symbols) pools.push(symChars);
  if (pools.length === 0) pools.push(lowerChars);

  const combined = pools.join('');
  const arr = new Uint32Array(opts.length);
  window.crypto.getRandomValues(arr);

  const chars: string[] = [];
  for (let i = 0; i < opts.length; i++) {
    chars.push(combined[arr[i] % combined.length]);
  }
  return chars.join('');
}

export const PasswordGeneratorTool: React.FC = () => {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(false);
  const [password, setPassword] = useState(() =>
    generateSecurePassword({
      length: 16,
      upper: true,
      lower: true,
      numbers: true,
      symbols: true,
      avoidAmbiguous: false,
    })
  );
  const [copied, setCopied] = useState(false);

  const regenerate = (
    nextOpts = { length, upper, lower, numbers, symbols, avoidAmbiguous }
  ) => {
    setPassword(generateSecurePassword(nextOpts));
  };

  const poolSize =
    (upper ? 26 : 0) + (lower ? 26 : 0) + (numbers ? 10 : 0) + (symbols ? 26 : 0) || 26;
  const entropyBits = Math.round(length * Math.log2(poolSize));
  const strengthLabel =
    entropyBits >= 80 ? 'Strong' : entropyBits >= 50 ? 'Good' : 'Weak';

  const copyPw = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Cryptographic Password Generator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generated offline via Web Crypto API · ~{entropyBits} bits entropy ({strengthLabel})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <span className="flex-1 font-mono text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 break-all">
            {password}
          </span>
          <button
            type="button"
            onClick={copyPw}
            aria-label="Copy password"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => regenerate()}
            aria-label="Generate new password"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <label className="block">
          <div className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span>Length</span>
            <span className="font-mono font-bold">{length} characters</span>
          </div>
          <input
            type="range"
            min={6}
            max={64}
            value={length}
            onChange={(e) => {
              const nextLen = Number(e.target.value);
              setLength(nextLen);
              regenerate({ length: nextLen, upper, lower, numbers, symbols, avoidAmbiguous });
            }}
            className="w-full accent-teal-600"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: 'Uppercase (A-Z)', checked: upper, key: 'upper' as const },
            { label: 'Lowercase (a-z)', checked: lower, key: 'lower' as const },
            { label: 'Numbers (0-9)', checked: numbers, key: 'numbers' as const },
            { label: 'Symbols (!@#$%)', checked: symbols, key: 'symbols' as const },
            { label: 'Avoid ambiguous (0, O, 1, l)', checked: avoidAmbiguous, key: 'avoidAmbiguous' as const },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 cursor-pointer"
            >
              <span className="text-sm text-slate-800 dark:text-slate-200">{opt.label}</span>
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => {
                  const val = e.target.checked;
                  const next = {
                    length,
                    upper,
                    lower,
                    numbers,
                    symbols,
                    avoidAmbiguous,
                    [opt.key]: val,
                  };
                  if (opt.key === 'upper') setUpper(val);
                  if (opt.key === 'lower') setLower(val);
                  if (opt.key === 'numbers') setNumbers(val);
                  if (opt.key === 'symbols') setSymbols(val);
                  if (opt.key === 'avoidAmbiguous') setAvoidAmbiguous(val);
                  regenerate(next);
                }}
                className="w-4 h-4 accent-teal-600"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------- AGE CALCULATOR -------------------- */
export const AgeCalculatorTool: React.FC = () => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState('1998-06-15');
  const [asOf, setAsOf] = useState(todayStr);

  const birthDate = new Date(`${dob}T00:00:00`);
  const targetDate = new Date(`${asOf}T00:00:00`);
  const isValid =
    !Number.isNaN(birthDate.getTime()) &&
    !Number.isNaN(targetDate.getTime()) &&
    targetDate >= birthDate;

  let years = 0;
  let months = 0;
  let days = 0;
  let totalDays = 0;
  let nextBirthdayDays = 0;

  if (isValid) {
    years = targetDate.getFullYear() - birthDate.getFullYear();
    months = targetDate.getMonth() - birthDate.getMonth();
    days = targetDate.getDate() - birthDate.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        0
      ).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    totalDays = Math.floor(
      (targetDate.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    const nextBday = new Date(
      targetDate.getFullYear(),
      birthDate.getMonth(),
      birthDate.getDate()
    );
    if (nextBday < targetDate) {
      nextBday.setFullYear(nextBday.getFullYear() + 1);
    }
    nextBirthdayDays = Math.ceil(
      (nextBday.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Cake className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Exact Age &amp; Birthday Countdown
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Date of Birth
            </span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Age at Date
            </span>
            <input
              type="date"
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        {!isValid ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            Please ensure the target date is on or after the date of birth.
          </p>
        ) : (
          <>
            <div className="rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/60 p-5 text-center">
              <div className="text-xs font-medium text-teal-700 dark:text-teal-300">Exact Age</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-teal-900 dark:text-teal-100">
                {years} yrs · {months} mos · {days} days
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Months', val: (years * 12 + months).toLocaleString() },
                { label: 'Total Weeks', val: Math.floor(totalDays / 7).toLocaleString() },
                { label: 'Total Days', val: totalDays.toLocaleString() },
                {
                  label: 'Next Birthday',
                  val: nextBirthdayDays === 0 ? 'Today!' : `${nextBirthdayDays} days`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* -------------------- DATE CALCULATOR -------------------- */
export const DateCalculatorTool: React.FC = () => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });

  const [baseDate, setBaseDate] = useState(todayStr);
  const [offsetDays, setOffsetDays] = useState(14);
  const [offsetOp, setOffsetOp] = useState<'add' | 'sub'>('add');

  const d1 = new Date(`${startDate}T00:00:00`);
  const d2 = new Date(`${endDate}T00:00:00`);
  const validDiff = !Number.isNaN(d1.getTime()) && !Number.isNaN(d2.getTime());

  const diffDays = validDiff
    ? Math.round(Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  let weekdays = 0;
  if (validDiff) {
    const minD = d1 <= d2 ? new Date(d1) : new Date(d2);
    const maxD = d1 <= d2 ? d2 : d1;
    const cursor = new Date(minD);
    // Cap loop safely for huge multi-century spans
    if (diffDays <= 50000) {
      while (cursor < maxD) {
        const day = cursor.getDay();
        if (day !== 0 && day !== 6) weekdays++;
        cursor.setDate(cursor.getDate() + 1);
      }
    } else {
      weekdays = Math.round((diffDays * 5) / 7);
    }
  }

  const baseD = new Date(`${baseDate}T00:00:00`);
  const validBase = !Number.isNaN(baseD.getTime());
  const shiftedDate = new Date(baseD);
  if (validBase) {
    shiftedDate.setDate(
      shiftedDate.getDate() + (offsetOp === 'add' ? offsetDays : -offsetDays)
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-panel-enter">
      {/* Date Difference */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <CalendarDays className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Days Between Two Dates
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Start Date
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              End Date
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Days</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {diffDays.toLocaleString()}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Weeks</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {(diffDays / 7).toFixed(1)}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Weekdays</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {weekdays.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Subtract Days */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Add or Subtract Days
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Reference Date
            </span>
            <input
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Operation
            </span>
            <select
              value={offsetOp}
              onChange={(e) => setOffsetOp(e.target.value as 'add' | 'sub')}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="add">Add (+)</option>
              <option value="sub">Subtract (−)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Days
            </span>
            <input
              type="number"
              min={0}
              max={100000}
              value={offsetDays}
              onChange={(e) => setOffsetDays(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        {validBase && (
          <div className="rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/60 p-4 flex items-center justify-between">
            <span className="text-xs font-medium text-teal-800 dark:text-teal-200">
              Result Date
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-teal-900 dark:text-teal-100">
              {shiftedDate.toLocaleDateString([], {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
