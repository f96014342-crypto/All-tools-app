import React, { useEffect, useState } from 'react';
import { AppLogoMark } from './ToolIcon';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 450);
    const t2 = window.setTimeout(() => onComplete(), 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white transition-opacity duration-200 cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="presentation"
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <AppLogoMark className="w-20 h-20 shadow-2xl" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">ALL TOOLS</h1>
          <p className="mt-1 text-sm text-slate-400">Everyday Utility Suite</p>
        </div>
      </div>
    </div>
  );
};
