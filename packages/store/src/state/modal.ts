import { create } from 'zustand';

export type Modal = {
  taskList: string | null;
};

export type ModalValue = Modal | undefined;

interface ModalState {
  modal: ModalValue;
  setmodal: (data: ModalValue) => void;
  clearmodal: () => void;

  openModalTaskList: (data: Modal['taskList']) => void;
  closeModalTaskList: () => void;
}

export const useStoreModal = create<ModalState>((set) => ({
  modal: undefined,

  setmodal: (data) => {
    set({ modal: data });
  },

  clearmodal: () => {
    set({ modal: undefined });
  },

  openModalTaskList: (data) => {
    set((state) => ({
      modal: { ...(state.modal ?? {}), taskList: data },
    }));
  },

  closeModalTaskList: () => {
    set((state) => ({
      modal: { ...(state.modal ?? {}), taskList: null },
    }));
  },
}));
