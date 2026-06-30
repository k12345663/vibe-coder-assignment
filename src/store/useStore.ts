import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Platform, UserProfileSummary } from "../types";

export interface Shortlist {
  id: string;
  name: string;
  description?: string;
  profiles: UserProfileSummary[];
  createdAt: number;
}

interface AppState {
  // Search & Filter State
  platform: Platform;
  searchQuery: string;
  minFollowers: number;
  minEngagement: number; // percentage, e.g. 0 to 10
  
  // Lists State
  lists: Record<string, Shortlist>;
  activeListId: string;
  
  // Debug Click Count
  clickCount: number;

  // Actions
  setPlatform: (platform: Platform) => void;
  setSearchQuery: (query: string) => void;
  setMinFollowers: (minFollowers: number) => void;
  setMinEngagement: (minEngagement: number) => void;
  
  // List Actions
  createList: (name: string, description?: string) => string;
  deleteList: (id: string) => void;
  setActiveListId: (id: string) => void;
  addProfileToList: (listId: string, profile: UserProfileSummary) => void;
  removeProfileFromList: (listId: string, userId: string) => void;
  
  // Debug Counter
  incrementClickCount: () => void;
  resetSearchFilters: () => void;
}

const DEFAULT_LIST_ID = "default-list";

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // Search & Filter state
      platform: "instagram",
      searchQuery: "",
      minFollowers: 0,
      minEngagement: 0,

      // Lists state
      lists: {
        [DEFAULT_LIST_ID]: {
          id: DEFAULT_LIST_ID,
          name: "My Shortlist",
          description: "Default list for top influencers",
          profiles: [],
          createdAt: Date.now(),
        },
      },
      activeListId: DEFAULT_LIST_ID,

      // Debug metrics
      clickCount: 0,

      // Actions
      setPlatform: (platform) => set({ platform }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setMinFollowers: (minFollowers) => set({ minFollowers }),
      setMinEngagement: (minEngagement) => set({ minEngagement }),

      createList: (name, description) => {
        const id = `list-${Date.now()}`;
        const newList: Shortlist = {
          id,
          name,
          description,
          profiles: [],
          createdAt: Date.now(),
        };
        set((state) => ({
          lists: { ...state.lists, [id]: newList },
          activeListId: id, // automatically set new list as active
        }));
        return id;
      },

      deleteList: (id) => {
        if (id === DEFAULT_LIST_ID) return; // protect default list
        set((state) => {
          const newLists = { ...state.lists };
          delete newLists[id];
          
          // Fallback active list if we deleted the current active list
          const remainingIds = Object.keys(newLists);
          const newActiveId = state.activeListId === id 
            ? (remainingIds.includes(DEFAULT_LIST_ID) ? DEFAULT_LIST_ID : remainingIds[0]) 
            : state.activeListId;

          return {
            lists: newLists,
            activeListId: newActiveId,
          };
        });
      },

      setActiveListId: (activeListId) => set({ activeListId }),

      addProfileToList: (listId, profile) => {
        set((state) => {
          const targetList = state.lists[listId];
          if (!targetList) return {};

          // Prevent duplicates by checking if the profile is already in the list
          const exists = targetList.profiles.some((p) => p.user_id === profile.user_id);
          if (exists) return {};

          const updatedList = {
            ...targetList,
            profiles: [...targetList.profiles, profile],
          };

          return {
            lists: {
              ...state.lists,
              [listId]: updatedList,
            },
          };
        });
      },

      removeProfileFromList: (listId, userId) => {
        set((state) => {
          const targetList = state.lists[listId];
          if (!targetList) return {};

          const updatedList = {
            ...targetList,
            profiles: targetList.profiles.filter((p) => p.user_id !== userId),
          };

          return {
            lists: {
              ...state.lists,
              [listId]: updatedList,
            },
          };
        });
      },

      incrementClickCount: () => set((state) => ({ clickCount: state.clickCount + 1 })),
      
      resetSearchFilters: () => set({ searchQuery: "", minFollowers: 0, minEngagement: 0 }),
    }),
    {
      name: "vibe-seeker-store", // local storage key
    }
  )
);
