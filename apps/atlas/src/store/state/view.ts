import { Order } from '@repo/types';
import { create } from 'zustand';

export type ViewSortValue = { value: string | null; order: Order | null };
export type ViewGroupValue = ViewSortValue['value'];

export type View = {
  stride: {
    sortBy: ViewSortValue;
    groupBy: ViewGroupValue;
  };
};

export type ViewValue = View | null | undefined;

interface ViewState {
  view: ViewValue;
  setView: (data: ViewValue) => void;
  clearView: () => void;

  setSortStride: (v: ViewSortValue) => void;
  clearSortStride: () => void;

  setGroupStride: (v: ViewGroupValue) => void;
  clearGroupStride: () => void;
}

/**
 * add sync to client storage for toogles
 *
 */

export const useStoreView = create<ViewState>((set) => ({
  view: {
    stride: {
      sortBy: { value: null, order: null },
      groupBy: null,
    },
  },

  setView: (data) => {
    set((state) => {
      return { view: data };
    });
  },

  clearView: () => {
    set(() => {
      return { view: null };
    });
  },

  setSortStride: (v: ViewSortValue) => {
    set((state) => {
      if (!state.view) return state;

      return {
        view: {
          ...state.view,
          stride: {
            ...state.view.stride,
            groupBy: state.view.stride.groupBy,
            sortBy: v,
          },
        },
      };
    });
  },

  clearSortStride: () => {
    set((state) => {
      if (!state.view) return state;

      return {
        view: {
          ...state.view,
          stride: {
            ...state.view.stride,
            groupBy: state.view.stride.groupBy,
            sortBy: { value: null, order: null },
          },
        },
      };
    });
  },

  setGroupStride: (v: ViewGroupValue) => {
    set((state) => {
      if (!state.view) return state;

      return {
        view: {
          ...state.view,
          stride: {
            ...state.view.stride,
            sortBy: state.view.stride.sortBy,
            groupBy: v,
          },
        },
      };
    });
  },

  clearGroupStride: () => {
    set((state) => {
      if (!state.view) return state;

      return {
        view: {
          ...state.view,
          stride: {
            ...state.view.stride,
            sortBy: state.view.stride.sortBy,
            groupBy: null,
          },
        },
      };
    });
  },
}));
