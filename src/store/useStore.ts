import { create } from 'zustand';
import { type ConnectionStatus, type FileMetadata, type TransferProgress, type PeerSession } from '../types';

interface AppState {
  selectedFiles: FileMetadata[];
  connectionStatus: ConnectionStatus;
  transferProgress: Record<string, TransferProgress>;
  session: PeerSession | null;
  error: string | null;

  // Actions
  setSelectedFiles: (files: FileMetadata[]) => void;
  addSelectedFiles: (files: FileMetadata[]) => void;
  removeSelectedFile: (id: string) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  updateTransferProgress: (id: string, progress: TransferProgress) => void;
  setSession: (session: PeerSession | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  selectedFiles: [],
  connectionStatus: 'idle',
  transferProgress: {},
  session: null,
  error: null,

  setSelectedFiles: (files) => set({ selectedFiles: files }),
  addSelectedFiles: (files) => set((state) => ({ selectedFiles: [...state.selectedFiles, ...files] })),
  removeSelectedFile: (id) => set((state) => ({
    selectedFiles: state.selectedFiles.filter(f => f.id !== id)
  })),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  updateTransferProgress: (id, progress) => set((state) => ({
    transferProgress: {
      ...state.transferProgress,
      [id]: progress
    }
  })),
  setSession: (session) => set({ session }),
  setError: (error) => set({ error }),
  reset: () => set({
    selectedFiles: [],
    connectionStatus: 'idle',
    transferProgress: {},
    session: null,
    error: null
  })
}));
