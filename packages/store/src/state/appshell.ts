import { create } from 'zustand';

export type AppShellChild = {
  navbar: boolean;
  aside: string;
};

export type AppShell = AppShellChild & {
  child: AppShellChild;
};

export type AppShellValue = AppShell | null | undefined;

interface AppShellState {
  appshell: AppShellValue;
  setAppShell: (data: AppShellValue) => void;
  clearAppShell: () => void;

  toggleNavbar: () => void;
  toggleNavbarChild: () => void;

  openAside: (v: string) => void;
  closeAside: () => void;
  openAsideChild: (v: string) => void;
  closeAsideChild: () => void;
}

/**
 * add sync to client storage for toogles
 *
 */

export const useStoreAppshell = create<AppShellState>((set) => ({
  appshell: undefined,

  setAppShell: (data) => {
    set((state) => {
      return { appshell: data };
    });
  },

  clearAppShell: () => {
    set(() => {
      return { appshell: null };
    });
  },

  toggleNavbar: () => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          navbar: !state.appshell?.navbar,
        },
      };
    });
  },

  openAside: (v) => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          aside: v,
        },
      };
    });
  },

  closeAside: () => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          aside: '',
        },
      };
    });
  },

  toggleNavbarChild: () => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          child: {
            ...state.appshell.child,
            navbar: !state.appshell?.child?.navbar,
          },
        },
      };
    });
  },

  openAsideChild: (v) => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          child: {
            ...state.appshell.child,
            aside: v,
          },
        },
      };
    });
  },

  closeAsideChild: () => {
    set((state) => {
      if (!state.appshell) return state;

      return {
        appshell: {
          ...state.appshell,
          child: {
            ...state.appshell.child,
            aside: '',
          },
        },
      };
    });
  },
}));
