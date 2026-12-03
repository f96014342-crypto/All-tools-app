export type ToolCategoryId =
  | 'all'
  | 'calculator'
  | 'qr'
  | 'pdf'
  | 'converter'
  | 'productivity'
  | 'internet'
  | 'other';

export type ToolId =
  | 'calculator'
  | 'unit-converter'
  | 'notes'
  | 'qr-generator'
  | 'qr-scanner'
  | 'pdf-tools'
  | 'todo-list'
  | 'stopwatch'
  | 'countdown'
  | 'digital-clock'
  | 'speed-test'
  | 'ip-lookup'
  | 'flashlight'
  | 'password-generator'
  | 'age-calculator'
  | 'date-calculator';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortDesc: string;
  category: Exclude<ToolCategoryId, 'all'>;
  keywords: string[];
  popular?: boolean;
  offlineReady: boolean;
  accentColor: string;
}

export interface CategoryDefinition {
  id: ToolCategoryId;
  label: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'converter', label: 'Converters' },
  { id: 'qr', label: 'QR Tools' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'pdf', label: 'PDF Tools' },
  { id: 'internet', label: 'Internet' },
  { id: 'other', label: 'Utilities' },
];

export const TOOLS_REGISTRY: ToolDefinition[] = [
  {
    id: 'calculator',
    name: 'Calculator',
    shortDesc: 'Basic, scientific functions, and percentage solver',
    category: 'calculator',
    keywords: ['math', 'scientific', 'percentage', 'arithmetic', 'sin', 'cos', 'calc'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-teal-600 dark:text-teal-400',
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    shortDesc: 'Length, weight, temperature, speed, and data storage',
    category: 'converter',
    keywords: ['units', 'length', 'weight', 'mass', 'celsius', 'fahrenheit', 'km', 'mb', 'gb'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'notes',
    name: 'Notes',
    shortDesc: 'Private offline notepad with pinning and export',
    category: 'productivity',
    keywords: ['memo', 'text', 'write', 'notepad', 'local'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'qr-generator',
    name: 'QR Generator',
    shortDesc: 'Create, copy, share, and download custom QR codes',
    category: 'qr',
    keywords: ['qrcode', 'barcode', 'wifi', 'link', 'share', 'png', 'svg'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'qr-scanner',
    name: 'QR Scanner',
    shortDesc: 'Scan QR codes via camera or image file upload',
    category: 'qr',
    keywords: ['camera', 'scan', 'decode', 'reader', 'qr'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Studio',
    shortDesc: 'View PDF files and convert multiple images into PDF',
    category: 'pdf',
    keywords: ['pdf', 'viewer', 'image to pdf', 'convert', 'document', 'export'],
    popular: true,
    offlineReady: true,
    accentColor: 'text-rose-600 dark:text-rose-400',
  },
  {
    id: 'todo-list',
    name: 'To-Do List',
    shortDesc: 'Task checklist with priorities and offline persistence',
    category: 'productivity',
    keywords: ['tasks', 'checklist', 'todo', 'reminder', 'planner'],
    offlineReady: true,
    accentColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'stopwatch',
    name: 'Stopwatch',
    shortDesc: 'High-precision timer with lap splits and best lap tracking',
    category: 'productivity',
    keywords: ['timer', 'laps', 'sport', 'chronograph', 'ms'],
    offlineReady: true,
    accentColor: 'text-cyan-600 dark:text-cyan-400',
  },
  {
    id: 'countdown',
    name: 'Countdown Timer',
    shortDesc: 'Custom duration timer with presets and audio alert',
    category: 'productivity',
    keywords: ['alarm', 'pomodoro', 'kitchen', 'countdown', 'beep'],
    offlineReady: true,
    accentColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    id: 'digital-clock',
    name: 'Digital Clock',
    shortDesc: 'Live clock, 12/24h format, and world time zones',
    category: 'productivity',
    keywords: ['time', 'timezone', 'world clock', 'utc'],
    offlineReady: true,
    accentColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'speed-test',
    name: 'Speed Test',
    shortDesc: 'Measure live download throughput and network latency',
    category: 'internet',
    keywords: ['internet', 'bandwidth', 'ping', 'mbps', 'network', 'wifi'],
    offlineReady: false,
    accentColor: 'text-teal-600 dark:text-teal-400',
  },
  {
    id: 'ip-lookup',
    name: 'Public IP Lookup',
    shortDesc: 'Check public IP address, ISP, and network location',
    category: 'internet',
    keywords: ['ip', 'ipv4', 'isp', 'location', 'network'],
    offlineReady: false,
    accentColor: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'flashlight',
    name: 'Flashlight',
    shortDesc: 'Device camera torch and adjustable full-screen light',
    category: 'other',
    keywords: ['torch', 'light', 'lamp', 'screen light', 'brightness'],
    offlineReady: true,
    accentColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    shortDesc: 'Cryptographic random passwords with strength meter',
    category: 'other',
    keywords: ['security', 'crypto', 'passphrase', 'random', 'key'],
    offlineReady: true,
    accentColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    shortDesc: 'Exact age breakdown and next birthday countdown',
    category: 'other',
    keywords: ['birthday', 'dob', 'years', 'days lived'],
    offlineReady: true,
    accentColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'date-calculator',
    name: 'Date Calculator',
    shortDesc: 'Days between dates and add or subtract calendar spans',
    category: 'other',
    keywords: ['calendar', 'days', 'duration', 'difference', 'business days'],
    offlineReady: true,
    accentColor: 'text-violet-600 dark:text-violet-400',
  },
];
