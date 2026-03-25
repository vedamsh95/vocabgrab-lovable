import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MobileViewMode = 'list' | 'grid';

interface UIState {
  mobileViewMode: MobileViewMode;
  setMobileViewMode: (mode: MobileViewMode) => void;
  toggleMobileViewMode: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      mobileViewMode: 'list',
      setMobileViewMode: (mode) => set({ mobileViewMode: mode }),
      toggleMobileViewMode: () => 
        set((state) => ({ 
          mobileViewMode: state.mobileViewMode === 'list' ? 'grid' : 'list' 
        })),
    }),
    {
      name: 'mobile-ui-prefs',
    }
  )
);
