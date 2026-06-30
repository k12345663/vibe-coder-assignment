import { useState } from "react";
import { useStore } from "@/store/useStore";
import { 
  X, 
  Trash2, 
  Plus, 
  Copy, 
  Check, 
  Users, 
  Info, 
  ChevronDown
} from "lucide-react";
import { formatFollowers } from "@/utils/formatters";

interface ShortlistPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShortlistPanel({ isOpen, onClose }: ShortlistPanelProps) {
  const { 
    lists, 
    activeListId, 
    setActiveListId, 
    createList, 
    deleteList, 
    removeProfileFromList 
  } = useStore();

  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListDesc, setNewListDesc] = useState("");
  const [copied, setCopied] = useState(false);

  const activeList = lists[activeListId] || Object.values(lists)[0];
  const allLists = Object.values(lists);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createList(newListName.trim(), newListDesc.trim());
    setNewListName("");
    setNewListDesc("");
    setIsCreating(false);
  };

  const handleCopyUsernames = () => {
    if (!activeList || activeList.profiles.length === 0) return;
    const usernames = activeList.profiles.map((p) => `@${p.username}`).join(", ");
    navigator.clipboard.writeText(usernames);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteActiveList = () => {
    if (activeListId === "default-list") {
      alert("The default list cannot be deleted.");
      return;
    }
    if (confirm(`Are you sure you want to delete the list "${activeList.name}"?`)) {
      deleteList(activeListId);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[450px] bg-[var(--bg-sidebar)] border-l border-[var(--border)] shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out glass">
        
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-lg font-bold text-[var(--text-h)]">Shortlist Manager</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-full hover:bg-[var(--accent-bg)] text-[var(--text)] hover:text-[var(--accent)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* List Selector & Creator */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text)] opacity-70">
                Select Campaign List
              </label>
              <button 
                onClick={() => setIsCreating(!isCreating)}
                className="text-xs flex items-center gap-1 text-[var(--accent-light)] hover:text-[var(--accent)] font-semibold transition-colors"
              >
                {isCreating ? "Cancel" : <><Plus className="w-3.5 h-3.5" /> New List</>}
              </button>
            </div>

            {isCreating ? (
              <form onSubmit={handleCreateList} className="p-3 border border-[var(--border)] rounded-xl bg-[var(--bg-card)] space-y-2">
                <input
                  type="text"
                  placeholder="List Name (e.g. Summer Campaign)"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="w-full text-sm border border-[var(--border)] px-3 py-1.5 rounded-lg bg-[var(--bg)] text-[var(--text-h)]"
                  required
                  autoFocus
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newListDesc}
                  onChange={(e) => setNewListDesc(e.target.value)}
                  className="w-full text-xs border border-[var(--border)] px-3 py-1.5 rounded-lg bg-[var(--bg)] text-[var(--text-h)]"
                />
                <button
                  type="submit"
                  className="w-full btn-primary text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Create List
                </button>
              </form>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    value={activeListId}
                    onChange={(e) => setActiveListId(e.target.value)}
                    className="w-full text-sm border border-[var(--border)] px-3 py-2 rounded-xl bg-[var(--bg-card)] text-[var(--text-h)] appearance-none cursor-pointer pr-8 font-medium"
                  >
                    {allLists.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.name} ({list.profiles.length})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[var(--text)] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
                {activeListId !== "default-list" && (
                  <button
                    onClick={handleDeleteActiveList}
                    title="Delete current list"
                    className="p-2 border border-red-500/20 hover:bg-red-500/10 text-red-500 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {activeList?.description && !isCreating && (
            <p className="text-xs text-[var(--text)] italic bg-[var(--accent-bg)] p-2.5 rounded-lg flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--accent-light)] shrink-0 mt-0.5" />
              <span>{activeList.description}</span>
            </p>
          )}

          {/* List Items */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)] opacity-70 mb-2">
              Shortlisted Creators ({activeList?.profiles.length || 0})
            </h3>

            {!activeList || activeList.profiles.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-[var(--border)] rounded-2xl flex flex-col items-center justify-center p-6 space-y-3">
                <Users className="w-10 h-10 text-[var(--text)] opacity-30" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--text-h)]">No influencers added</p>
                  <p className="text-xs text-[var(--text)] max-w-[250px]">
                    Browse creators and click "Add to List" to build your shortlist.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {activeList.profiles.map((profile) => (
                  <div 
                    key={profile.user_id}
                    className="flex items-center gap-3 p-3 border border-[var(--border)] bg-[var(--bg-card)] rounded-xl hover:border-[var(--accent-border)] transition-all group"
                  >
                    <img 
                      src={profile.picture} 
                      alt={profile.fullname} 
                      className="w-10 h-10 rounded-full object-cover border border-[var(--border)]"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <div className="font-semibold text-sm text-[var(--text-h)] truncate flex items-center gap-1">
                        @{profile.username}
                      </div>
                      <div className="text-xs text-[var(--text)] truncate">{profile.fullname}</div>
                      <div className="text-xs font-medium text-[var(--accent-light)] mt-0.5">
                        {formatFollowers(profile.followers)} followers
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => removeProfileFromList(activeListId, profile.user_id)}
                        title="Remove from list"
                        className="p-1.5 hover:bg-red-500/10 text-[var(--text)] hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {activeList && activeList.profiles.length > 0 && (
          <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-card)] space-y-2">
            <button
              onClick={handleCopyUsernames}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                copied 
                  ? "bg-emerald-600 text-white shadow-emerald-600/20" 
                  : "btn-primary"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" /> Usernames Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy All Usernames (@...)
                </>
              )}
            </button>
            <p className="text-[10px] text-[var(--text)] text-center opacity-70">
              Copied list can be directly pasted into campaign emails or spreadsheets.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
