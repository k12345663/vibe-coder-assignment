import { useMemo } from "react";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { extractProfiles } from "@/utils/dataHelpers";
import { useStore } from "@/store/useStore";
import { Sparkles, BarChart2 } from "lucide-react";
import { getPlatformLabel } from "@/utils/dataHelpers";

export function SearchPage() {
  const { 
    platform, 
    searchQuery, 
    minFollowers, 
    minEngagement,
    clickCount 
  } = useStore();

  // Get and filter profiles
  const allProfiles = useMemo(() => extractProfiles(platform), [platform]);

  const filtered = useMemo(() => {
    return allProfiles.filter((p) => {
      // 1. Text keyword search
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        const matchUsername = p.username.toLowerCase().includes(query);
        const matchFullname = p.fullname.toLowerCase().includes(query);
        if (!matchUsername && !matchFullname) return false;
      }

      // 2. Followers filter
      if (p.followers < minFollowers) return false;

      // 3. Engagement rate filter (e.g. 0.025 is 2.5%)
      if (minEngagement > 0) {
        if (p.engagement_rate === undefined) return false;
        const ratePct = p.engagement_rate * 100;
        if (ratePct < minEngagement) return false;
      }

      return true;
    });
  }, [allProfiles, searchQuery, minFollowers, minEngagement]);

  return (
    <Layout 
      title="Find Influencers" 
      subtitle="Discover, analyze, and shortlist creators for your campaigns across Instagram, YouTube, and TikTok."
    >
      {/* Platform & Filter Bar */}
      <PlatformFilter />

      {/* Showing counts summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 text-xs text-[var(--text)] font-semibold border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-1.5 opacity-80">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-light)]" />
          <span>
            Showing <strong className="text-[var(--text-h)]">{filtered.length}</strong> of{" "}
            <strong className="text-[var(--text-h)]">{allProfiles.length}</strong> creators on{" "}
            <span className="capitalize text-[var(--accent-light)] font-bold">
              {getPlatformLabel(platform)}
            </span>
          </span>
        </div>

        {/* Global Click Metrics (Debugging State showcase) */}
        {clickCount > 0 && (
          <div className="flex items-center gap-1 bg-[var(--accent-bg)] border border-[var(--accent-border)] text-[var(--accent-light)] px-2.5 py-1 rounded-xl text-[10px] uppercase font-bold shrink-0 self-start sm:self-auto">
            <BarChart2 className="w-3 h-3" />
            <span>Session Clicks: {clickCount}</span>
          </div>
        )}
      </div>

      {/* Grid of Results */}
      <ProfileList 
        profiles={filtered} 
        platform={platform} 
      />
    </Layout>
  );
}
