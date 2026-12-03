import React, { useState } from 'react';
import { Gauge, Globe, RefreshCw, Copy, Check, Info } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

/* -------------------- INTERNET SPEED TEST -------------------- */
export const SpeedTestTool: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [testing, setTesting] = useState(false);
  const [phase, setPhase] = useState<string>('Ready');
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [jitterMs, setJitterMs] = useState<number | null>(null);
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runSpeedTest = async () => {
    if (!navigator.onLine) {
      setErrorMsg('You are currently offline. Connect to Wi-Fi or mobile data to test internet speed.');
      return;
    }

    setTesting(true);
    setErrorMsg(null);
    setPingMs(null);
    setJitterMs(null);
    setDownloadMbps(null);

    try {
      // 1. Measure latency (3 lightweight requests)
      setPhase('Measuring latency...');
      const pings: number[] = [];
      for (let i = 0; i < 3; i++) {
        const t0 = performance.now();
        await fetch(`https://speed.cloudflare.com/__down?bytes=1024&r=${Date.now()}-${i}`, {
          cache: 'no-store',
        });
        pings.push(performance.now() - t0);
      }
      const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
      const jitter =
        pings.length > 1
          ? Math.abs(pings[1] - pings[0]) + Math.abs((pings[2] ?? pings[1]) - pings[1])
          : 0;
      setPingMs(Math.round(avgPing));
      setJitterMs(Math.round(jitter / 2));

      // 2. Measure download throughput (2.5 MB sample payload)
      setPhase('Testing download throughput...');
      const sampleBytes = 2_500_000;
      const start = performance.now();
      const res = await fetch(
        `https://speed.cloudflare.com/__down?bytes=${sampleBytes}&r=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      const durationSec = Math.max(0.05, (performance.now() - start) / 1000);
      const mbps = (buf.byteLength * 8) / (durationSec * 1_000_000);
      setDownloadMbps(Number(mbps.toFixed(2)));
      setPhase('Completed');
    } catch {
      setErrorMsg(
        'Could not reach the speed-test endpoint (offline or blocked by network firewall).'
      );
      setPhase('Failed');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-900 dark:text-sky-200">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
        <p>
          <strong>Internet required:</strong> Speed Test downloads a 2.5 MB test file over HTTPS to calculate real download throughput and latency.
        </p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center">
          <Gauge className="w-8 h-8" />
        </div>

        <div>
          <div className="font-mono text-4xl sm:text-5xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {downloadMbps !== null ? `${downloadMbps} Mbps` : testing ? '...' : '— Mbps'}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isOnline ? phase : 'Offline'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Latency (Ping)</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {pingMs !== null ? `${pingMs} ms` : '—'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Jitter</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {jitterMs !== null ? `${jitterMs} ms` : '—'}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={testing}
          onClick={runSpeedTest}
          className="min-h-[48px] px-7 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} />
          <span>{testing ? 'Running Test...' : 'Start Speed Test'}</span>
        </button>

        {errorMsg && (
          <p className="text-xs sm:text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>
        )}
      </div>
    </div>
  );
};

/* -------------------- PUBLIC IP LOOKUP -------------------- */
interface IpInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  isp?: string;
  timezone?: string;
}

export const PublicIPTool: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<IpInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const lookupIP = async () => {
    if (!navigator.onLine) {
      setErrorMsg('You are offline. Public IP lookup requires an active internet connection.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('https://ipwho.is/', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.ip) {
          setInfo({
            ip: data.ip,
            city: data.city,
            region: data.region,
            country: data.country,
            isp: data.connection?.isp || data.connection?.org,
            timezone: data.timezone?.id,
          });
          setLoading(false);
          return;
        }
      }
      // Fallback to ipify
      const fallback = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
      const fbData = await fallback.json();
      setInfo({ ip: fbData.ip });
    } catch {
      setErrorMsg('Unable to reach public IP lookup service. Check your connection or firewall.');
    } finally {
      setLoading(false);
    }
  };

  const copyIp = async () => {
    if (!info?.ip) return;
    await navigator.clipboard.writeText(info.ip);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-panel-enter">
      <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-900 dark:text-sky-200">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
        <p>
          <strong>Internet required:</strong> Queries public IP geolocation APIs (ipwho.is / ipify.org) only when you tap Check Public IP.
        </p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Public IP Address
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                External IPv4 / IPv6 visible on the internet
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={lookupIP}
            className="min-h-[44px] px-5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Looking up...' : 'Check Public IP'}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {info ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 break-all">
                {info.ip}
              </span>
              <button
                type="button"
                onClick={copyIp}
                aria-label="Copy IP address"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">ISP / Organization</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {info.isp || 'Not available'}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Location</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {[info.city, info.region, info.country].filter(Boolean).join(', ') || 'Not available'}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 sm:col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">Timezone</div>
                <div className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">
                  {info.timezone || 'Not available'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          !errorMsg && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tap &ldquo;Check Public IP&rdquo; to inspect your external IP address and network details.
            </p>
          )
        )}
      </div>
    </div>
  );
};
