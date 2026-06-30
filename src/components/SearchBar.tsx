import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = "Search influencers by name or @username..." }: SearchBarProps) {
  return (
    <div className="relative w-full max-w-2xl mx-auto group">
      {/* Search Icon */}
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text)] opacity-60 group-focus-within:text-[var(--accent)] group-focus-within:opacity-100 transition-colors">
        <Search className="w-5 h-5" />
      </div>

      {/* Input */}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-11 pr-10 py-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-h)] placeholder-[var(--text)] placeholder-opacity-50 shadow-sm focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-bg)] transition-all text-sm font-medium"
      />

      {/* Clear Button */}
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--text)] opacity-50 hover:opacity-100 hover:text-red-500 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
