import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MobileViewMode = 'list' | 'grid';
export type ReadingSelectionMode = 'sentence' | 'word';

interface UIState {
  mobileViewMode: MobileViewMode;
  readingSelectionMode: ReadingSelectionMode;
  setMobileViewMode: (mode: MobileViewMode) => void;
  toggleMobileViewMode: () => void;
  setReadingSelectionMode: (mode: ReadingSelectionMode) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      mobileViewMode: 'list',
      readingSelectionMode: 'sentence',
      setMobileViewMode: (mode) => set({ mobileViewMode: mode }),
      toggleMobileViewMode: () =>
        set((state) => ({
          mobileViewMode: state.mobileViewMode === 'list' ? 'grid' : 'list',
        })),
      setReadingSelectionMode: (mode) => set({ readingSelectionMode: mode }),
    }),
    {
      name: 'mobile-ui-prefs',
    },
  ),
);
