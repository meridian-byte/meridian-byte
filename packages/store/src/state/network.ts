import { create } from 'zustand';

export type Network = {
  online: boolean;
};

export type NetworkValue = Network | undefined;

interface NetworkState {
  network: NetworkValue;
  setNetwork: (data: NetworkValue) => void;
  clearNetwork: () => void;

  setOnlineStatus: (data: Network['online']) => void;
}

export const useStoreNetwork = create<NetworkState>((set) => ({
  network: undefined,

  setNetwork: (data) => {
    set({ network: data });
  },

  clearNetwork: () => {
    set({ network: undefined });
  },

  setOnlineStatus: (data) => {
    set((state) => ({
      network: { ...(state.network ?? {}), online: data },
    }));
  },
}));
