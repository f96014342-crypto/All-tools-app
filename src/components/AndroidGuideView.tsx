import React from 'react';
import { Smartphone, Package, ShieldCheck, CheckCircle2, Terminal, Globe } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const AndroidGuideView: React.FC = () => {
  return (
    <div className="space-y-6 animate-panel-enter max-w-4xl">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Run on Android &amp; Package as APK
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              ALL TOOLS is built as a Progressive Web App (PWA) compatible with Android 9+ and ready for APK packaging.
            </p>
          </div>
          <PWAInstallButton />
        </div>
      </div>

      {/* Option 1: Instant Android PWA Install */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              1. Install Directly on Android (No APK Needed)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Android 9+ · Chrome 80+ · Offline Service Worker
            </p>
          </div>
        </div>
        <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-1">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>Open the hosted app URL in Google Chrome on your Android phone.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>Tap the &ldquo;Install App&rdquo; button in the top bar or Chrome menu (&vellip;) &rarr; &ldquo;Install app&rdquo; / &ldquo;Add to Home screen&rdquo;.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>ALL TOOLS installs as a standalone full-screen app icon and caches assets locally via the service worker for offline use.</span>
          </li>
        </ol>
      </div>

      {/* Option 2: Bubblewrap TWA APK */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              2. Convert to Android APK via Bubblewrap (TWA)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lightweight ~2 MB APK · Google Chrome Custom Tabs Engine
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-1.5 leading-relaxed">
          <div className="text-slate-400"># 1. Build production bundle and deploy over HTTPS</div>
          <div>npm run build</div>
          <div className="text-slate-400 pt-1"># 2. Install Google Bubblewrap CLI</div>
          <div>npm install -g @bubblewrap/cli</div>
          <div className="text-slate-400 pt-1"># 3. Initialize Android project from your manifest.json</div>
          <div>bubblewrap init --manifest https://your-domain.com/manifest.json</div>
          <div className="text-slate-400 pt-1"># 4. Build signed release APK &amp; AAB</div>
          <div>bubblewrap build</div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          For full-screen mode without a browser address bar, host your signing certificate&apos;s SHA-256 fingerprint at{' '}
          <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            /.well-known/assetlinks.json
          </code>{' '}
          (Bubblewrap generates this JSON file for you automatically).
        </p>
      </div>

      {/* Option 3: Capacitor Offline APK */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              3. Package Offline Native APK via Capacitor
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bundles dist/ inside Android Studio · Works 100% standalone
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-1.5 leading-relaxed">
          <div>npm run build</div>
          <div>npm install @capacitor/core @capacitor/cli @capacitor/android</div>
          <div>npx cap init &quot;ALL TOOLS&quot; com.alltools.utility --web-dir dist</div>
          <div>npx cap add android</div>
          <div>npx cap sync android</div>
          <div>npx cap open android</div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Inside <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">android/app/src/main/AndroidManifest.xml</code>, include{' '}
          <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">&lt;uses-permission android:name=&quot;android.permission.CAMERA&quot; /&gt;</code>{' '}
          for the QR Scanner and Flashlight Torch, then choose Build &rarr; Generate Signed Bundle / APK in Android Studio.
        </p>
      </div>

      {/* Privacy & Network Transparency */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Privacy, Permissions &amp; Offline Transparency
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Local-Only Storage</p>
            <p className="text-xs leading-relaxed">
              Your notes, to-dos, favorites, recent tools, and theme preference stay strictly inside your device&apos;s LocalStorage and are never uploaded.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">On-Demand Permissions</p>
            <p className="text-xs leading-relaxed">
              Camera permission is only requested when you explicitly press Start Camera in QR Scanner or toggle Hardware Torch in Flashlight.
            </p>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Internet-Dependent Tools</span>
            </p>
            <p className="text-xs leading-relaxed">
              14 of 16 tools run 100% offline. Only <strong>Internet Speed Test</strong> and <strong>Public IP Lookup</strong> make external network requests (to measure live throughput and fetch your public IP/ISP metadata).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
