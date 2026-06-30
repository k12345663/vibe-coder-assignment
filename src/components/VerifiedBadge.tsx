import { Check } from "lucide-react";

interface VerifiedBadgeProps {
  verified: boolean;
}

export function VerifiedBadge({ verified }: VerifiedBadgeProps) {
  if (!verified) return null;
  return (
    <span 
      title="Verified Creator"
      className="inline-flex items-center justify-center bg-blue-500 text-white rounded-full w-3.5 h-3.5 ml-1.5 shrink-0 align-middle shadow-sm shadow-blue-500/20"
    >
      <Check className="w-2.5 h-2.5 stroke-[4px]" />
    </span>
  );
}
