export type ConnectionStatus = 'idle' | 'waiting_nfc' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File; // Only present on sender side
}

export interface TransferProgress {
  fileId: string;
  bytesSent: number;
  totalBytes: number;
  speed: number; // bytes per second
  eta: number; // seconds
}

export interface PeerSession {
  sessionId: string;
  role: 'sender' | 'receiver';
}
