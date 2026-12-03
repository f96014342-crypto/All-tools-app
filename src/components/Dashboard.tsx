import React, { useMemo } from 'react';
import { Search, Star, X, ChevronRight, Clock3, Flame, WifiOff } from 'lucide-react';
import {
  CATEGORIES,
  TOOLS_REGISTRY,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolId,
} from '../types/tools';
import { CategoryIcon, ToolIcon } from './ToolIcon';

interface DashboardProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: ToolCategoryId;
  onSelectCategory: (cat: ToolCategoryId) => void;
  favorites: ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  recentIds: ToolId[];
  onOpenTool: (id: ToolId) => void;
}

const CATEGORY_LABEL_MAP: Record<Exclude<ToolCategoryId, 'all'>, string> = {
  calculator: 'Calculator',
  converter: 'Converter',
  qr: 'QR Tools',
  pdf: 'PDF Tools',
  productivity: 'Productivity',
  internet: 'Internet',
  other: 'Utilities',
};

export const Dashboard: React.FC<DashboardProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  favorites,
  onToggleFavorite,
  recentIds,
  onOpenTool,
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return TOOLS_REGISTRY.filter((tool) => {
      const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.shortDesc.toLowerCase().includes(normalizedQuery) ||
        tool.keywords.some((kw) => kw.includes(normalizedQuery))
      );
    });
  }, [normalizedQuery, selectedCategory]);

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
        .filter((t): t is ToolDefinition => Boolean(t)),
    [favorites]
  );

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
        .filter((t): t is ToolDefinition => Boolean(t))
        .slice(0, 4),
    [recentIds]
  );

  const popularTools = useMemo(() => TOOLS_REGISTRY.filter((t) => t.popular), []);

  const isDefaultView = !normalizedQuery && selectedCategory === 'all';

  const renderToolCard = (tool: ToolDefinition) => {
    const isFav = favorites.includes(tool.id);

    return (
      <div
        key={tool.id}
        className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 transition-all duration-150 hover:border-teal-500/50 dark:hover:border-teal-500/40 hover:shadow-sm"
      >
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenTool(tool.id)}
            className="flex-1 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/90 transition-transform duration-150 group-hover:scale-[1.04]">
                <ToolIcon toolId={tool.id} className={`w-5 h-5 ${tool.accentColor}`} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {tool.name}
                </h3>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>{CATEGORY_LABEL_MAP[tool.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tool.offlineReady ? 'Offline ready' : 'Needs internet'}</span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {tool.shortDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            aria-label={isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            <Star
              className={`w-4.5 h-4.5 transition-colors ${
                isFav ? 'fill-amber-400 text-amber-400' : ''
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenTool(tool.id)}
          className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-teal-700 dark:text-teal-400 group-hover:text-teal-600 dark:group-hover:text-teal-300 transition-colors cursor-pointer min-h-[36px]"
        >
          <span>Open tool</span>
          <ChevronRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-panel-enter">
      {/* Search & Category Filter Header */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              All everyday utilities, ready offline.
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {TOOLS_REGISTRY.length} tools organized for quick one-handed access and local privacy.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search calculator, QR scanner, unit converter, notes, PDF..."
            aria-label="Search tools"
            className="w-full min-h-[48px] pl-11 pr-11 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-500 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Interactive Categories Strip */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          role="tablist"
          aria-label="Tool categories"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <CategoryIcon categoryId={cat.id} className="w-4 h-4 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Used & Favorites (only shown on default unfiltered dashboard) */}
      {isDefaultView && recentTools.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="recent-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
            >
              <Clock3 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Recently Used</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {recentTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="flex items-center gap-3 min-h-[56px] p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-teal-500/50 text-left transition-all cursor-pointer"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                  <ToolIcon toolId={tool.id} className={`w-4 h-4 ${tool.accentColor}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {tool.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {CATEGORY_LABEL_MAP[tool.category]}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {isDefaultView && favoriteTools.length > 0 && (
        <section aria-labelledby="favorites-heading" className="space-y-3">
          <h2
            id="favorites-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Favorite Tools</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {favoriteTools.map(renderToolCard)}
          </div>
        </section>
      )}

      {isDefaultView && (
        <section aria-labelledby="popular-heading" className="space-y-3">
          <h2
            id="popular-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
          >
            <Flame className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Popular Tools</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {popularTools.map(renderToolCard)}
          </div>
        </section>
      )}

      {/* All Tools or Filtered Results */}
      <section aria-labelledby="all-tools-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="all-tools-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {isDefaultView
              ? 'All Tools'
              : `${CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? 'Results'} (${filteredTools.length})`}
          </h2>
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
            <WifiOff className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-60" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No matching tools found
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Try searching &ldquo;calculator&rdquo;, &ldquo;qr&rdquo;, &ldquo;pdf&rdquo;, or reset your category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
              className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Show all tools
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTools.map(renderToolCard)}
          </div>
        )}
      </section>
    </div>
  );
};
