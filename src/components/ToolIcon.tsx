import React from 'react';
import {
  Calculator,
  ArrowLeftRight,
  StickyNote,
  QrCode,
  ScanLine,
  FileText,
  CheckSquare,
  Timer,
  Hourglass,
  Clock,
  Gauge,
  Globe,
  Flashlight,
  KeyRound,
  Cake,
  CalendarDays,
  LayoutGrid,
  Wrench,
} from 'lucide-react';
import type { ToolCategoryId, ToolId } from '../types/tools';

export const ToolIcon: React.FC<{ toolId: ToolId; className?: string }> = ({
  toolId,
  className = 'w-5 h-5',
}) => {
  switch (toolId) {
    case 'calculator':
      return <Calculator className={className} />;
    case 'unit-converter':
      return <ArrowLeftRight className={className} />;
    case 'notes':
      return <StickyNote className={className} />;
    case 'qr-generator':
      return <QrCode className={className} />;
    case 'qr-scanner':
      return <ScanLine className={className} />;
    case 'pdf-tools':
      return <FileText className={className} />;
    case 'todo-list':
      return <CheckSquare className={className} />;
    case 'stopwatch':
      return <Timer className={className} />;
    case 'countdown':
      return <Hourglass className={className} />;
    case 'digital-clock':
      return <Clock className={className} />;
    case 'speed-test':
      return <Gauge className={className} />;
    case 'ip-lookup':
      return <Globe className={className} />;
    case 'flashlight':
      return <Flashlight className={className} />;
    case 'password-generator':
      return <KeyRound className={className} />;
    case 'age-calculator':
      return <Cake className={className} />;
    case 'date-calculator':
      return <CalendarDays className={className} />;
    default:
      return <Wrench className={className} />;
  }
};

export const CategoryIcon: React.FC<{ categoryId: ToolCategoryId; className?: string }> = ({
  categoryId,
  className = 'w-4 h-4',
}) => {
  switch (categoryId) {
    case 'all':
      return <LayoutGrid className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'converter':
      return <ArrowLeftRight className={className} />;
    case 'qr':
      return <QrCode className={className} />;
    case 'pdf':
      return <FileText className={className} />;
    case 'productivity':
      return <CheckSquare className={className} />;
    case 'internet':
      return <Globe className={className} />;
    case 'other':
      return <Wrench className={className} />;
  }
};

export const AppLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="logoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="60%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F766E" />
      </linearGradient>
      <linearGradient id="logoTeal" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2DD4BF" />
        <stop offset="100%" stopColor="#38BDF8" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#logoBg)" />
    <rect x="12" y="12" width="18" height="18" rx="4.5" fill="url(#logoTeal)" />
    <rect x="34" y="12" width="18" height="18" rx="4.5" fill="#F8FAFC" fillOpacity="0.92" />
    <rect x="12" y="34" width="18" height="18" rx="4.5" fill="#F8FAFC" fillOpacity="0.92" />
    <rect
      x="34"
      y="34"
      width="18"
      height="18"
      rx="9"
      fill="url(#logoTeal)"
      fillOpacity="0.25"
      stroke="url(#logoTeal)"
      strokeWidth="2.5"
    />
    <path d="M43 39V47M39 43H47" stroke="#2DD4BF" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
