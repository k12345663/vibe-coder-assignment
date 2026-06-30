import { useState } from "react";
import { useStore } from "@/store/useStore";
import { SearchBar } from "./SearchBar";
import { 
  SlidersHorizontal, 
  RotateCcw,
  Users,
  Percent
} from "lucide-react";
import { PLATFORMS, getPlatformLabel } from "@/utils/dataHelpers";
import { InstagramIcon, YoutubeIcon, TiktokIcon } from "./SocialIcons";

export function PlatformFilter() {
  const {
    platform,
    setPlatform,
    searchQuery,
    setSearchQuery,
    minFollowers,
    setMinFollowers,
    minEngagement,
    setMinEngagement,
    resetSearchFilters
  } = useStore();

  const [showAdvanced, setShowAdvanced] = useState(false);

  // Quick follower presets
  const followerPresets = [
    { label: "Any", value: 0 },
    { label: "10K+", value: 10000 },
    { label: "100K+", value: 100000 },
    { label: "1M+", value: 1000000 },
    { label: "10M+", value: 10000000 },
  ];

  // Helper for active button classes based on platform
  const getPlatformBtnClass = (p: typeof platform) => {
    const isSelected = platform === p;
    if (!isSelected) {
      return "bg-[var(--bg-card)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent)] hover:border-[var(--accent-border)]";
    }

    switch (p) {
      case "instagram":
        return "bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white border-transparent shadow-lg shadow-pink-500/25";
      case "youtube":
        return "bg-[#ff0000] text-white border-transparent shadow-lg shadow-red-500/25";
      case "tiktok":
        return "bg-[#010101] dark:bg-white dark:text-black text-white border-transparent shadow-lg shadow-black/20 dark:shadow-white/10";
      default:
        return "bg-[var(--accent)] text-white border-transparent";
    }
  };

  const getPlatformIcon = (p: typeof platform) => {
    switch (p) {
      case "instagram":
        return <InstagramIcon className="w-4 h-4" />;
      case "youtube":
        return <YoutubeIcon className="w-4 h-4" fill="currentColor" />;
      case "tiktok":
        return <TiktokIcon className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const hasActiveFilters = minFollowers > 0 || minEngagement > 0 || searchQuery !== "";

  return (
    <div className="w-full space-y-4 max-w-4xl mx-auto mb-8">
      {/* Platform Selectors */}
      <div className="flex gap-3 justify-center flex-wrap">
        {PLATFORMS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setPlatform(p);
              // Maintain search but reset advanced inputs for smooth transitions if preferred
            }}
            className={`px-5 py-2.5 rounded-2xl border text-sm font-semibold flex items-center gap-2 transition-all duration-300 transform active:scale-95 cursor-pointer ${getPlatformBtnClass(
              p
            )}`}
          >
            {getPlatformIcon(p)}
            {getPlatformLabel(p)}
          </button>
        ))}
      </div>

      {/* Search Input and Filter Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="flex-1 w-full">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              showAdvanced || minFollowers > 0 || minEngagement > 0
                ? "bg-[var(--accent-bg)] border-[var(--accent)] text-[var(--accent-light)] font-bold"
                : "bg-[var(--bg-card)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--accent-bg)]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {(minFollowers > 0 || minEngagement > 0) && (
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetSearchFilters}
              title="Reset all filters"
              className="p-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters Expandable Panel */}
      {showAdvanced && (
        <div className="p-5 border border-[var(--border)] bg-[var(--bg-card)] rounded-3xl shadow-sm text-left grid grid-cols-1 md:grid-cols-2 gap-6 animate-[fadeIn_0.2s_ease-out] glass">
          {/* Followers Filter */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-h)]">
              <Users className="w-4 h-4 text-[var(--accent-light)]" />
              <span>Minimum Followers</span>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {followerPresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setMinFollowers(preset.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    minFollowers === preset.value
                      ? "bg-[var(--accent)] text-white border-transparent"
                      : "bg-[var(--bg)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent-light)]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Engagement Rate Filter */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm font-semibold text-[var(--text-h)]">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-[var(--accent-light)]" />
                <span>Min Engagement Rate</span>
              </div>
              <span className="text-xs font-mono bg-[var(--accent-bg)] text-[var(--accent-light)] px-2 py-0.5 rounded-lg">
                {minEngagement > 0 ? `${minEngagement.toFixed(1)}%+` : "Any"}
              </span>
            </div>

            <div className="space-y-1">
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minEngagement}
                onChange={(e) => setMinEngagement(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-[var(--border)] rounded-lg appearance-none cursor-pointer accent-[var(--accent)]"
              />
              <div className="flex justify-between text-[10px] text-[var(--text)] opacity-60 font-mono">
                <span>0%</span>
                <span>2.5%</span>
                <span>5%</span>
                <span>7.5%</span>
                <span>10%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
