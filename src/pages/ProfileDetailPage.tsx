import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { StatChart } from "@/components/StatChart";
import type { Platform, FullUserProfile, ProfileDetailResponse } from "@/types";
import { formatEngagementRate, formatFollowers } from "@/utils/formatters";
import { loadProfileByUsername } from "@/utils/profileLoader";
import { useStore } from "@/store/useStore";
import { 
  ArrowLeft, 
  ExternalLink, 
  Check, 
  Plus, 
  Heart, 
  MessageCircle, 
  Tv, 
  Eye, 
  TrendingUp
} from "lucide-react";
import { getPlatformLabel } from "@/utils/dataHelpers";

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  
  const platformParam = searchParams.get("platform");
  const platform: Platform = 
    platformParam === "youtube" || platformParam === "tiktok" || platformParam === "instagram" 
      ? platformParam 
      : "instagram";
  
  const { lists, activeListId, addProfileToList, removeProfileFromList } = useStore();
  
  const [profileData, setProfileData] = useState<ProfileDetailResponse | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!username) return;

    let active = true;
    loadProfileByUsername(username).then((data) => {
      if (active) {
        setProfileData(data);
        setLoaded(true);
      }
    });

    return () => {
      active = false;
      setProfileData(null);
      setLoaded(false);
    };
  }, [username]);

  const activeList = lists[activeListId];
  const user: FullUserProfile | undefined = profileData?.data?.user_profile;
  const isInList = user ? activeList?.profiles.some((p) => p.user_id === user.user_id) : false;

  const handleListToggle = () => {
    if (!user) return;
    
    // Create a UserProfileSummary from FullUserProfile
    const summaryProfile = {
      user_id: user.user_id,
      username: user.username,
      url: user.url,
      picture: user.picture,
      fullname: user.fullname,
      is_verified: user.is_verified,
      followers: user.followers,
      engagement_rate: user.engagement_rate,
      engagements: user.engagements,
      avg_views: user.avg_views
    };

    if (isInList) {
      removeProfileFromList(activeListId, user.user_id);
    } else {
      addProfileToList(activeListId, summaryProfile);
    }
  };

  const getPlatformColors = () => {
    switch (platform) {
      case "instagram":
        return {
          banner: "from-purple-600 via-pink-500 to-orange-400",
          bg: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20",
          text: "text-pink-500"
        };
      case "youtube":
        return {
          banner: "from-red-600 to-rose-500",
          bg: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
          text: "text-red-500"
        };
      case "tiktok":
        return {
          banner: "from-slate-950 via-slate-800 to-slate-950",
          bg: "bg-slate-900/10 dark:bg-white/10 text-slate-900 dark:text-slate-200 border-slate-500/20",
          text: "text-slate-400"
        };
      default:
        return {
          banner: "from-indigo-600 to-purple-600",
          bg: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
          text: "text-indigo-500"
        };
    }
  };

  const platformInfo = getPlatformColors();

  if (!username) {
    return (
      <Layout>
        <div className="text-center py-12 space-y-4">
          <p className="text-red-500 font-bold">Invalid username parameter.</p>
          <Link to="/" className="btn-secondary px-4 py-2 rounded-xl inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Search
          </Link>
        </div>
      </Layout>
    );
  }

  if (!loaded) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-12 h-12 border-4 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
          <p className="text-sm font-semibold text-[var(--text)] opacity-75">Loading profile report...</p>
        </div>
      </Layout>
    );
  }

  if (!profileData || !user) {
    return (
      <Layout>
        <div className="text-center py-16 max-w-md mx-auto space-y-4">
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500">
            <h3 className="font-bold text-lg">Error Loading Profile</h3>
            <p className="text-sm mt-1">
              Could not fetch detailed data records for @{username}. The profile data might be unavailable.
            </p>
          </div>
          <Link to="/" className="btn-secondary px-4 py-2 rounded-xl inline-flex items-center gap-2 cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Back to search
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 text-left animate-[fadeIn_0.3s_ease-out]">
        
        {/* Back Link */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors group mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to directory</span>
        </Link>

        {/* Profile Card Container */}
        <div className="glass-card overflow-hidden shadow-xl rounded-3xl border border-[var(--border)]">
          {/* Platform Banner */}
          <div className={`h-40 sm:h-48 w-full bg-gradient-to-r ${platformInfo.banner} relative`} />

          {/* User Profile Info Overlay */}
          <div className="px-6 pb-6 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
              {/* Profile Pic Overlap */}
              <div className="relative shrink-0">
                <img 
                  src={user.picture} 
                  alt={user.fullname} 
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border-4 border-[var(--bg)] shadow-md bg-[var(--bg)]"
                />
              </div>

              {/* Add to List Controls */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={handleListToggle}
                  className={`px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
                    isInList
                      ? "bg-emerald-500 text-white hover:bg-red-500 hover:shadow-red-500/20"
                      : "btn-primary"
                  }`}
                >
                  {isInList ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3px] group-hover:hidden" />
                      <span>Added to Campaign</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 stroke-[3px]" />
                      <span>Add to Campaign</span>
                    </>
                  )}
                </button>

                {user.url && (
                  <a
                    href={user.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent)] transition-all cursor-pointer"
                    title={`Open ${getPlatformLabel(platform)} Profile`}
                  >
                    <ExternalLink className="w-4.5 h-4.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Profile Identity Details */}
            <div className="space-y-2 mt-4 text-left">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-h)] leading-tight">
                  @{user.username}
                </h2>
                <VerifiedBadge verified={user.is_verified} />
                
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${platformInfo.bg}`}>
                  {getPlatformLabel(platform)}
                </span>
              </div>
              
              <p className="text-base text-[var(--text)] font-medium opacity-90">{user.fullname}</p>
              
              {user.description && (
                <p className="text-sm text-[var(--text)] leading-relaxed max-w-2xl bg-[var(--bg)]/50 p-4 rounded-2xl border border-[var(--border)] mt-4">
                  {user.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Followers Card */}
          <div className="glass-card p-4 text-left">
            <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider">Followers</div>
            <div className="text-xl font-black text-[var(--text-h)] mt-1">
              {formatFollowers(user.followers)}
            </div>
            <p className="text-[10px] text-[var(--text)] opacity-50 mt-1">Gross audience reach</p>
          </div>

          {/* Engagement Rate Card (Fixed calculation bug: previously rate * 10000) */}
          <div className="glass-card p-4 text-left">
            <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[var(--accent-light)]" />
              <span>Engagement Rate</span>
            </div>
            <div className="text-xl font-black text-[var(--text-h)] mt-1">
              {formatEngagementRate(user.engagement_rate)}
            </div>
            <p className="text-[10px] text-[var(--text)] opacity-50 mt-1">Interaction density pct</p>
          </div>

          {/* Engagements Card (Fixed field bug: previously rendered user.engagement_rate here) */}
          <div className="glass-card p-4 text-left">
            <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider flex items-center gap-1">
              <Heart className="w-3 h-3 text-red-500" />
              <span>Engagements</span>
            </div>
            <div className="text-xl font-black text-[var(--text-h)] mt-1">
              {user.engagements !== undefined ? formatFollowers(user.engagements) : "N/A"}
            </div>
            <p className="text-[10px] text-[var(--text)] opacity-50 mt-1">Average actions per post</p>
          </div>

          {/* Posts Count Card */}
          <div className="glass-card p-4 text-left">
            <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider flex items-center gap-1">
              <Tv className="w-3 h-3 text-[var(--accent)]" />
              <span>Total Posts</span>
            </div>
            <div className="text-xl font-black text-[var(--text-h)] mt-1">
              {user.posts_count !== undefined ? formatFollowers(user.posts_count) : "N/A"}
            </div>
            <p className="text-[10px] text-[var(--text)] opacity-50 mt-1">Total upload volume</p>
          </div>

        </div>

        {/* Secondary metrics grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Stats details bullet points */}
          <div className="glass-card p-5 text-left md:col-span-1 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-h)] border-b border-[var(--border)] pb-2">
              Performance Statistics
            </h3>
            
            <div className="space-y-3.5 text-sm">
              {user.avg_likes !== undefined && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text)] opacity-80 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500" /> Avg Likes
                  </span>
                  <span className="font-bold text-[var(--text-h)]">{formatFollowers(user.avg_likes)}</span>
                </div>
              )}
              {user.avg_comments !== undefined && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text)] opacity-80 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-indigo-500" /> Avg Comments
                  </span>
                  <span className="font-bold text-[var(--text-h)]">{formatFollowers(user.avg_comments)}</span>
                </div>
              )}
              {user.avg_views !== undefined && user.avg_views > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text)] opacity-80 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-sky-500" /> Avg Views
                  </span>
                  <span className="font-bold text-[var(--text-h)]">{formatFollowers(user.avg_views)}</span>
                </div>
              )}
              {user.age_group && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text)] opacity-80">Creator Age Group</span>
                  <span className="font-bold text-[var(--text-h)] bg-[var(--border)] px-2 py-0.5 rounded-lg text-xs">
                    {user.age_group}
                  </span>
                </div>
              )}
              {user.gender && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text)] opacity-80">Gender Code</span>
                  <span className="font-bold text-[var(--text-h)] capitalize">{user.gender.toLowerCase()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Growth Trends Chart */}
          <div className="md:col-span-2">
            {user.stat_history && (
              <StatChart history={user.stat_history} />
            )}
          </div>

        </div>

      </div>
    </Layout>
  );
}
