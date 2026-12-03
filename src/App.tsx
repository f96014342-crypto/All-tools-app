import { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Star,
  Smartphone,
  Sun,
  Moon,
  ArrowLeft,
  WifiOff,
  Compass,
} from 'lucide-react';
import {
  TOOLS_REGISTRY,
  CATEGORIES,
  type ToolCategoryId,
  type ToolId,
} from './types/tools';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AppLogoMark, CategoryIcon, ToolIcon } from './components/ToolIcon';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SplashScreen } from './components/SplashScreen';
import { Dashboard } from './components/Dashboard';
import { AndroidGuideView } from './components/AndroidGuideView';
import { CalculatorTool } from './components/tools/CalculatorTool';
import { UnitConverterTool } from './components/tools/UnitConverterTool';
import { NotesTool } from './components/tools/NotesTool';
import { QRGeneratorTool } from './components/tools/QRGeneratorTool';
import { QRScannerTool } from './components/tools/QRScannerTool';
import { PDFTools } from './components/tools/PDFTools';
import {
  TodoListTool,
  StopwatchTool,
  CountdownTool,
  DigitalClockTool,
} from './components/tools/ProductivityTools';
import { SpeedTestTool, PublicIPTool } from './components/tools/InternetTools';
import {
  FlashlightTool,
  PasswordGeneratorTool,
  AgeCalculatorTool,
  DateCalculatorTool,
} from './components/tools/OtherTools';

type NavTab = 'home' | 'favorites' | 'categories' | 'android';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('alltools_theme', 'dark');
  const [favorites, setFavorites] = useLocalStorage<ToolId[]>('alltools_favorites', [
    'calculator',
    'unit-converter',
    'notes',
  ]);
  const [recentIds, setRecentIds] = useLocalStorage<ToolId[]>('alltools_recent', []);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId>('all');

  const isOnline = useOnlineStatus();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0f172a' : '#f8fafc');
    }
  }, [theme]);

  const handleOpenTool = useCallback(
    (id: ToolId) => {
      setActiveTool(id);
      setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setRecentIds]
  );

  const handleToggleFavorite = useCallback(
    (id: ToolId) => {
      setFavorites((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
      );
    },
    [setFavorites]
  );

  const handleNavChange = (tab: NavTab) => {
    setActiveTool(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeToolMeta = activeTool
    ? TOOLS_REGISTRY.find((t) => t.id === activeTool) ?? null
    : null;

  const renderActiveTool = (id: ToolId) => {
    switch (id) {
      case 'calculator':
        return <CalculatorTool />;
      case 'unit-converter':
        return <UnitConverterTool />;
      case 'notes':
        return <NotesTool />;
      case 'qr-generator':
        return <QRGeneratorTool />;
      case 'qr-scanner':
        return <QRScannerTool />;
      case 'pdf-tools':
        return <PDFTools />;
      case 'todo-list':
        return <TodoListTool />;
      case 'stopwatch':
        return <StopwatchTool />;
      case 'countdown':
        return <CountdownTool />;
      case 'digital-clock':
        return <DigitalClockTool />;
      case 'speed-test':
        return <SpeedTestTool />;
      case 'ip-lookup':
        return <PublicIPTool />;
      case 'flashlight':
        return <FlashlightTool />;
      case 'password-generator':
        return <PasswordGeneratorTool />;
      case 'age-calculator':
        return <AgeCalculatorTool />;
      case 'date-calculator':
        return <DateCalculatorTool />;
    }
  };

  const favoriteToolsList = favorites
    .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between z-30">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => handleNavChange('home')}
            className="flex items-center gap-3 px-2 py-1.5 text-left cursor-pointer"
          >
            <AppLogoMark className="w-9 h-9 shrink-0" />
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                ALL TOOLS
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Utility Suite
              </div>
            </div>
          </button>

          <nav className="space-y-1" aria-label="Main navigation">
            {[
              { id: 'home' as NavTab, label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
              {
                id: 'favorites' as NavTab,
                label: `Favorites (${favorites.length})`,
                icon: <Star className="w-4 h-4" />,
              },
              {
                id: 'categories' as NavTab,
                label: 'Categories',
                icon: <Compass className="w-4 h-4" />,
              },
              {
                id: 'android' as NavTab,
                label: 'Android & APK',
                icon: <Smartphone className="w-4 h-4" />,
              },
            ].map((item) => {
              const isCurrent = !activeTool && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavChange(item.id)}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Category Shortcuts */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <div className="px-3 pb-1 text-xs font-semibold text-slate-400">
              Quick Filter
            </div>
            {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveTool(null);
                  setActiveTab('home');
                  setSelectedCategory(cat.id);
                }}
                className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  !activeTool && activeTab === 'home' && selectedCategory === cat.id
                    ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer"
          >
            <span>{theme === 'dark' ? 'Dark Theme' : 'Light Theme'}</span>
            {theme === 'dark' ? <Moon className="w-4 h-4 text-teal-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Sticky Top Bar */}
        <header className="sticky top-0 z-30 h-13 sm:h-14 px-4 sm:px-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4 pt-safe">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeToolMeta ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTool(null)}
                  aria-label="Back to dashboard"
                  className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2.5 min-w-0">
                  <ToolIcon
                    toolId={activeToolMeta.id}
                    className={`w-5 h-5 shrink-0 ${activeToolMeta.accentColor}`}
                  />
                  <span className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {activeToolMeta.name}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2.5 lg:hidden">
                <AppLogoMark className="w-8 h-8 shrink-0" />
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  ALL TOOLS
                </span>
              </div>
            )}

            {!activeToolMeta && (
              <span className="hidden lg:inline text-sm font-semibold text-slate-700 dark:text-slate-200">
                {activeTab === 'home'
                  ? 'Home Dashboard'
                  : activeTab === 'favorites'
                    ? 'Favorite Tools'
                    : activeTab === 'categories'
                      ? 'Browse Categories'
                      : 'Android & APK Guide'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeToolMeta && (
              <button
                type="button"
                onClick={() => handleToggleFavorite(activeToolMeta.id)}
                aria-label="Toggle favorite"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-amber-500 cursor-pointer"
              >
                <Star
                  className={`w-5 h-5 ${
                    favorites.includes(activeToolMeta.id)
                      ? 'fill-amber-400 text-amber-400'
                      : ''
                  }`}
                />
              </button>
            )}
            <div className="lg:hidden flex items-center gap-1.5">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-amber-400" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Offline Banner */}
        {!isOnline && (
          <div className="px-4 sm:px-6 pt-3">
            <div className="max-w-7xl mx-auto rounded-xl bg-amber-500/15 border border-amber-500/30 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>
                Offline Mode — All calculator, converter, QR, PDF, notes, and timer tools continue working locally.
              </span>
            </div>
          </div>
        )}

        {/* Viewport Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {activeTool ? (
            renderActiveTool(activeTool)
          ) : activeTab === 'home' ? (
            <Dashboard
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              recentIds={recentIds}
              onOpenTool={handleOpenTool}
            />
          ) : activeTab === 'favorites' ? (
            <div className="space-y-5 animate-panel-enter">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Favorite Tools
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Star any tool on the dashboard for instant one-tap access here.
                </p>
              </div>
              {favoriteToolsList.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
                  <Star className="w-9 h-9 mx-auto text-slate-400 opacity-50" />
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    You have no favorite tools yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavChange('home')}
                    className="min-h-[44px] px-5 rounded-xl bg-teal-600 text-white text-sm font-semibold cursor-pointer"
                  >
                    Browse All Tools
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {favoriteToolsList.map((tool) => (
                    <div
                      key={tool.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenTool(tool.id)}
                        className="flex-1 flex items-center gap-3 text-left cursor-pointer"
                      >
                        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <ToolIcon toolId={tool.id} className={`w-5 h-5 ${tool.accentColor}`} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {tool.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {tool.shortDesc}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(tool.id)}
                        aria-label={`Unfavorite ${tool.name}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                      >
                        <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'categories' ? (
            <div className="space-y-6 animate-panel-enter">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Tool Categories
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Explore every utility grouped by workflow.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                  const catTools = TOOLS_REGISTRY.filter((t) => t.category === cat.id);
                  return (
                    <div
                      key={cat.id}
                      className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                            <CategoryIcon categoryId={cat.id} className="w-4 h-4" />
                          </div>
                          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            {cat.label}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {catTools.length} {catTools.length === 1 ? 'tool' : 'tools'}
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {catTools.map((tool) => (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => handleOpenTool(tool.id)}
                            className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer min-h-[44px]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <ToolIcon toolId={tool.id} className={`w-4 h-4 shrink-0 ${tool.accentColor}`} />
                              <span className="text-sm font-medium truncate">{tool.name}</span>
                            </div>
                            <span className="text-xs text-slate-400 shrink-0">Open</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <AndroidGuideView />
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          {[
            { id: 'home' as NavTab, label: 'Home', icon: Home },
            { id: 'categories' as NavTab, label: 'Categories', icon: Compass },
            { id: 'favorites' as NavTab, label: 'Favorites', icon: Star },
            { id: 'android' as NavTab, label: 'Android', icon: Smartphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = !activeTool && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavChange(tab.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : ''}`} />
                <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
