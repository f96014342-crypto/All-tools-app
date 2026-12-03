import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Check, Share2, Wifi, Link2, Type, Mail } from 'lucide-react';

type QRMode = 'text' | 'wifi' | 'email';

export const QRGeneratorTool: React.FC = () => {
  const [mode, setMode] = useState<QRMode>('text');
  const [textValue, setTextValue] = useState('https://example.com');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [emailAddr, setEmailAddr] = useState('');
  const [emailSubj, setEmailSubj] = useState('');

  const [size, setSize] = useState(320);
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');

  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedImg, setCopiedImg] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const payload = (() => {
    if (mode === 'wifi') {
      if (!wifiSsid.trim()) return '';
      return `WIFI:T:${wifiAuth};S:${wifiSsid};P:${wifiPass};;`;
    }
    if (mode === 'email') {
      if (!emailAddr.trim()) return '';
      return `mailto:${emailAddr}?subject=${encodeURIComponent(emailSubj)}`;
    }
    return textValue;
  })();

  useEffect(() => {
    let active = true;
    if (!payload.trim()) {
      setPngUrl('');
      setSvgMarkup('');
      setErrorMsg(null);
      return;
    }
    Promise.all([
      QRCode.toDataURL(payload, {
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }),
      QRCode.toString(payload, {
        type: 'svg',
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }),
    ])
      .then(([dataUrl, svg]) => {
        if (!active) return;
        setPngUrl(dataUrl);
        setSvgMarkup(svg);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to generate QR code');
      });
    return () => {
      active = false;
    };
  }, [payload, size, fgColor, bgColor]);

  const downloadPNG = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `qr-code-${Date.now()}.png`;
    a.click();
  };

  const downloadSVG = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-code-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyQR = async () => {
    if (!pngUrl) return;
    try {
      const res = await fetch(pngUrl);
      const blob = await res.blob();
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedImg(true);
        window.setTimeout(() => setCopiedImg(false), 1800);
        return;
      }
    } catch {
      // Fallback to copying payload text
    }
    await navigator.clipboard.writeText(payload);
    setCopiedImg(true);
    window.setTimeout(() => setCopiedImg(false), 1800);
  };

  const shareQR = async () => {
    if (!pngUrl) return;
    try {
      const res = await fetch(pngUrl);
      const blob = await res.blob();
      const file = new File([blob], 'qrcode.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'QR Code from ALL TOOLS',
          text: payload,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: 'QR Code', text: payload });
        return;
      }
      await copyQR();
      setShareFeedback('Copied to clipboard (Web Share unavailable in this browser)');
      window.setTimeout(() => setShareFeedback(null), 2500);
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-panel-enter max-w-5xl mx-auto">
      {/* Builder Panel */}
      <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'text' as QRMode, label: 'URL / Text', icon: <Type className="w-4 h-4" /> },
            { id: 'wifi' as QRMode, label: 'Wi-Fi', icon: <Wifi className="w-4 h-4" /> },
            { id: 'email' as QRMode, label: 'Email', icon: <Mail className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                mode === item.id
                  ? 'bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {mode === 'text' && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              URL or Text Content
            </label>
            <textarea
              rows={4}
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="Paste a website link, phone number, or plain text..."
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
            />
          </div>
        )}

        {mode === 'wifi' && (
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Network Name (SSID)
              </span>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="MyHomeWiFi"
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Security
                </span>
                <select
                  value={wifiAuth}
                  onChange={(e) => setWifiAuth(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Password
                </span>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  disabled={wifiAuth === 'nopass'}
                  placeholder="Wi-Fi password"
                  className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50"
                />
              </label>
            </div>
          </div>
        )}

        {mode === 'email' && (
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Recipient Email
              </span>
              <input
                type="email"
                value={emailAddr}
                onChange={(e) => setEmailAddr(e.target.value)}
                placeholder="hello@example.com"
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Subject (optional)
              </span>
              <input
                type="text"
                value={emailSubj}
                onChange={(e) => setEmailSubj(e.target.value)}
                placeholder="Quick message"
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
        )}

        {/* Style Controls */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Size ({size}px)
            </span>
            <input
              type="range"
              min={160}
              max={640}
              step={40}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-2 w-full accent-teal-600"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Foreground
            </span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-10 w-12 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                {fgColor}
              </span>
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Background
            </span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-12 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                {bgColor}
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Preview & Actions */}
      <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col items-center justify-between gap-5">
        <div className="w-full flex-1 flex flex-col items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-6 min-h-[260px]">
          {errorMsg ? (
            <p className="text-sm text-rose-600 dark:text-rose-400 text-center">{errorMsg}</p>
          ) : pngUrl ? (
            <img
              src={pngUrl}
              alt="Generated QR code"
              className="w-52 h-52 sm:w-60 sm:h-60 rounded-xl shadow-sm object-contain bg-white"
            />
          ) : (
            <div className="text-center text-slate-400 text-sm">
              <Link2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
              Enter content to generate your QR code
            </div>
          )}
        </div>

        <div className="w-full grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!pngUrl}
            onClick={copyQR}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            {copiedImg ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedImg ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            disabled={!pngUrl}
            onClick={shareQR}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
          <button
            type="button"
            disabled={!pngUrl}
            onClick={downloadPNG}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={downloadSVG}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:opacity-90 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>SVG</span>
          </button>
        </div>

        {shareFeedback && (
          <p className="text-xs text-teal-700 dark:text-teal-400 text-center">{shareFeedback}</p>
        )}
      </div>
    </div>
  );
};
