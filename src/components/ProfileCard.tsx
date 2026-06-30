import { useNavigate } from "react-router-dom";
import type { Platform, UserProfileSummary } from "@/types";
import { VerifiedBadge } from "./VerifiedBadge";
import { useStore } from "@/store/useStore";
import { Plus, Check, TrendingUp } from "lucide-react";
import { formatFollowers } from "@/utils/formatters";
import { InstagramIcon, YoutubeIcon, TiktokIcon } from "./SocialIcons";

interface ProfileCardProps {
  profile: UserProfileSummary;
  platform: Platform;
  onProfileClick?: (username: string) => void;
}

export function ProfileCard({
  profile,
  platform,
  onProfileClick,
}: ProfileCardProps) {
  const navigate = useNavigate();
  const { lists, activeListId, addProfileToList, removeProfileFromList, incrementClickCount } = useStore();

  const activeList = lists[activeListId];
  const isInList = activeList?.profiles.some((p) => p.user_id === profile.user_id) || false;

  const handleClick = () => {
    incrementClickCount();
    if (onProfileClick) onProfileClick(profile.username);
    navigate(`/profile/${profile.username}?platform=${platform}`);
  };

  const handleListToggle = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent navigation
    if (isInList) {
      removeProfileFromList(activeListId, profile.user_id);
    } else {
      addProfileToList(activeListId, profile);
    }
  };

  const getPlatformColors = () => {
    switch (platform) {
      case "instagram":
        return {
          bg: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
          icon: <InstagramIcon className="w-3 h-3" />,
          label: "Instagram",
          border: "hover:border-pink-500/40"
        };
      case "youtube":
        return {
          bg: "bg-red-500/10 text-red-600 dark:text-red-400",
          icon: <YoutubeIcon className="w-3 h-3" fill="currentColor" />,
          label: "YouTube",
          border: "hover:border-red-500/40"
        };
      case "tiktok":
        return {
          bg: "bg-slate-900/10 dark:bg-white/10 text-slate-900 dark:text-slate-200",
          icon: <TiktokIcon className="w-3 h-3" />,
          label: "TikTok",
          border: "hover:border-slate-500/40"
        };
    }
  };

  const platformInfo = getPlatformColors();

  // Engagement rate helper
  const engagementRatePct = profile.engagement_rate 
    ? (profile.engagement_rate * 100).toFixed(2) + "%" 
    : null;

  return (
    <div
      onClick={handleClick}
      className={`glass-card p-5 flex flex-col justify-between cursor-pointer w-full text-left select-none relative group h-full ${platformInfo.border}`}
    >
      {/* Top section: Avatar and Platform */}
      <div className="flex justify-between items-start gap-3">
        <div className="relative">
          <img 
            src={profile.picture} 
            alt={profile.fullname} 
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--border)] group-hover:border-[var(--accent-light)] transition-all duration-300 shadow-sm"
          />
          {/* Miniature platform icon overlay on avatar */}
          <div className={`absolute -bottom-1 -right-1 p-1 rounded-lg border border-[var(--bg)] shadow-md ${platformInfo.bg}`}>
            {platformInfo.icon}
          </div>
        </div>

        {/* Platform badge */}
        <div className={`px-2.5 py-1 rounded-xl text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 ${platformInfo.bg}`}>
          {platformInfo.icon}
          <span>{platformInfo.label}</span>
        </div>
      </div>

      {/* Middle section: Profile details */}
      <div className="mt-4 flex-1 space-y-1">
        <h3 className="font-extrabold text-base text-[var(--text-h)] flex items-center flex-wrap leading-snug group-hover:text-[var(--accent)] transition-colors">
          @{profile.username}
          <VerifiedBadge verified={profile.is_verified} />
        </h3>
        <p className="text-xs text-[var(--text)] opacity-85 truncate max-w-[220px]">
          {profile.fullname}
        </p>
      </div>

      {/* Stats Divider */}
      <div className="my-4 border-t border-[var(--border)] opacity-60" />

      {/* Bottom section: Key metrics & Add to List */}
      <div className="flex items-center justify-between gap-2 mt-auto">
        <div className="space-y-0.5">
          <div className="text-[10px] uppercase font-semibold tracking-wider text-[var(--text)] opacity-60">Followers</div>
          <div className="font-extrabold text-sm text-[var(--text-h)]">
            {formatFollowers(profile.followers)}
          </div>
        </div>

        {engagementRatePct && (
          <div className="space-y-0.5 text-right hidden sm:block">
            <div className="text-[10px] uppercase font-semibold tracking-wider text-[var(--text)] opacity-60 flex items-center gap-0.5 justify-end">
              <TrendingUp className="w-3 h-3 text-[var(--accent-light)]" />
              <span>ER</span>
            </div>
            <div className="font-extrabold text-sm text-[var(--text-h)]">
              {engagementRatePct}
            </div>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={handleListToggle}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-200 cursor-pointer ${
            isInList
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20"
              : "btn-secondary"
          }`}
        >
          {isInList ? (
            <>
              <Check className="w-3.5 h-3.5 group-hover:hidden stroke-[3px]" />
              <span className="group-hover:hidden">Added</span>
              <X className="w-3.5 h-3.5 hidden group-hover:inline stroke-[3px]" />
              <span className="hidden group-hover:inline">Remove</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 stroke-[3px]" />
              <span>Shortlist</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// Inline custom X icon component for clarity in removal hovering state
function X(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
