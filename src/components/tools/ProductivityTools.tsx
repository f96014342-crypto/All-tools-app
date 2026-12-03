import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Flag,
  Volume2,
} from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

/* -------------------- TO-DO LIST -------------------- */
interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority: 'normal' | 'high';
  createdAt: number;
}

export const TodoListTool: React.FC = () => {
  const [todos, setTodos] = useLocalStorage<TodoItem[]>('alltools_todos_v1', []);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<'normal' | 'high'>('normal');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos((prev) => [
      {
        id: `todo-${Date.now()}`,
        text: input.trim(),
        done: false,
        priority,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput('');
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );

  const completedCount = todos.filter((t) => t.done).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-panel-enter">
      <form
        onSubmit={addTodo}
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a task..."
          className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
        />
        <div className="flex gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'normal' | 'high')}
            aria-label="Task priority"
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-800 dark:text-slate-200"
          >
            <option value="normal">Normal</option>
            <option value="high">High Priority</option>
          </select>
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(['all', 'active', 'done'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  filter === f
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {completedCount}/{todos.length} done
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
                className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                Clear completed
              </button>
            )}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {todos.length === 0 ? 'Your to-do list is empty.' : 'No tasks in this view.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {visible.map((task) => (
              <li key={task.id} className="py-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleTodo(task.id)}
                  aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-teal-600 dark:text-teal-400 cursor-pointer"
                >
                  {task.done ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium break-words ${
                      task.done
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {task.text}
                  </p>
                  {task.priority === 'high' && !task.done && (
                    <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      High priority
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteTodo(task.id)}
                  aria-label="Delete task"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

/* -------------------- STOPWATCH -------------------- */
function formatMs(ms: number): string {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60) % 60;
  const hrs = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0
    ? `${pad(hrs)}:${pad(min)}:${pad(sec)}.${pad(cs)}`
    : `${pad(min)}:${pad(sec)}.${pad(cs)}`;
}

export const StopwatchTool: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const startTimeRef = useRef<number>(0);
  const baseElapsedRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    startTimeRef.current = performance.now();
    let rafId = 0;
    const tick = () => {
      setElapsedMs(baseElapsedRef.current + (performance.now() - startTimeRef.current));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  const toggle = () => {
    if (running) {
      baseElapsedRef.current += performance.now() - startTimeRef.current;
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const reset = () => {
    setRunning(false);
    baseElapsedRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  };

  const recordLap = () => {
    setLaps((prev) => [elapsedMs, ...prev]);
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-6">
        <div className="font-mono text-5xl sm:text-6xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
          {formatMs(elapsedMs)}
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggle}
            className={`min-h-[48px] px-7 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 text-white cursor-pointer ${
              running ? 'bg-amber-600 hover:bg-amber-700' : 'bg-teal-600 hover:bg-teal-700'
            }`}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start'}</span>
          </button>
          <button
            type="button"
            disabled={!running && elapsedMs === 0}
            onClick={recordLap}
            className="min-h-[48px] px-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>Lap</span>
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset stopwatch"
            className="min-h-[48px] min-w-[48px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Recorded Laps ({laps.length})
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {laps.map((lapTime, i) => {
              const lapNum = laps.length - i;
              const prevTime = laps[i + 1] ?? 0;
              const split = lapTime - prevTime;
              return (
                <div
                  key={lapNum}
                  className="py-2.5 flex items-center justify-between text-sm font-mono tabular-nums"
                >
                  <span className="text-slate-500 dark:text-slate-400">Lap {lapNum}</span>
                  <span className="text-slate-600 dark:text-slate-300">+{formatMs(split)}</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatMs(lapTime)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- COUNTDOWN TIMER -------------------- */
function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

export const CountdownTool: React.FC = () => {
  const [minutesInput, setMinutesInput] = useState(5);
  const [secondsInput, setSecondsInput] = useState(0);
  const [totalMs, setTotalMs] = useState(5 * 60 * 1000);
  const [remainingMs, setRemainingMs] = useState(5 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const endTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    endTimeRef.current = Date.now() + remainingMs;
    const id = window.setInterval(() => {
      const left = Math.max(0, endTimeRef.current - Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        setRunning(false);
        setFinished(true);
        playGentleChime();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const applyDuration = (mins: number, secs: number) => {
    const clampedM = Math.max(0, Math.min(999, mins));
    const clampedS = Math.max(0, Math.min(59, secs));
    const ms = (clampedM * 60 + clampedS) * 1000;
    setRunning(false);
    setFinished(false);
    setMinutesInput(clampedM);
    setSecondsInput(clampedS);
    setTotalMs(ms);
    setRemainingMs(ms);
  };

  const secsTotal = Math.ceil(remainingMs / 1000);
  const hrs = Math.floor(secsTotal / 3600);
  const mins = Math.floor((secsTotal % 3600) / 60);
  const secs = secsTotal % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
        <div className="flex flex-wrap justify-center gap-2">
          {[1, 3, 5, 10, 25].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => applyDuration(m, 0)}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div className="font-mono text-5xl sm:text-6xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {hrs > 0 ? `${pad(hrs)}:` : ''}
            {pad(mins)}:{pad(secs)}
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-150"
              style={{ width: `${pct}%` }}
            />
          </div>
          {finished && (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400">
              <Volume2 className="w-4 h-4" />
              <span>Time is up!</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto text-left">
          <label className="block">
            <span className="text-xs text-slate-500 dark:text-slate-400">Minutes</span>
            <input
              type="number"
              min={0}
              max={999}
              value={minutesInput}
              onChange={(e) => applyDuration(Number(e.target.value), secondsInput)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-500 dark:text-slate-400">Seconds</span>
            <input
              type="number"
              min={0}
              max={59}
              value={secondsInput}
              onChange={(e) => applyDuration(minutesInput, Number(e.target.value))}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={remainingMs <= 0}
            onClick={() => {
              setFinished(false);
              setRunning((r) => !r);
            }}
            className={`min-h-[48px] px-7 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 text-white disabled:opacity-40 cursor-pointer ${
              running ? 'bg-amber-600 hover:bg-amber-700' : 'bg-teal-600 hover:bg-teal-700'
            }`}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={() => applyDuration(minutesInput, secondsInput)}
            aria-label="Reset timer"
            className="min-h-[48px] min-w-[48px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------- DIGITAL CLOCK -------------------- */
const WORLD_ZONES = [
  { label: 'UTC', zone: 'UTC' },
  { label: 'New York', zone: 'America/New_York' },
  { label: 'London', zone: 'Europe/London' },
  { label: 'Dubai', zone: 'Asia/Dubai' },
  { label: 'Mumbai', zone: 'Asia/Kolkata' },
  { label: 'Tokyo', zone: 'Asia/Tokyo' },
];

export const DigitalClockTool: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const localTimeStr = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  });

  const localDateStr = now.toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setUse24Hour((v) => !v)}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {use24Hour ? '24-Hour Format' : '12-Hour Format'}
          </button>
        </div>
        <div className="font-mono text-4xl sm:text-6xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
          {localTimeStr}
        </div>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">{localDateStr}</p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          World Time Zones
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORLD_ZONES.map((z) => {
            const zTime = new Intl.DateTimeFormat([], {
              timeZone: z.zone,
              hour: '2-digit',
              minute: '2-digit',
              hour12: !use24Hour,
            }).format(now);
            const zDate = new Intl.DateTimeFormat([], {
              timeZone: z.zone,
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            }).format(now);
            return (
              <div
                key={z.zone}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {z.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{zDate}</div>
                </div>
                <div className="font-mono text-lg font-bold tabular-nums text-teal-700 dark:text-teal-400">
                  {zTime}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
