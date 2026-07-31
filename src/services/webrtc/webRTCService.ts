import { type FileMetadata, type TransferProgress } from '../../types';
import { signalingService } from '../signaling/signalingService';

type ProgressCallback = (progress: TransferProgress) => void;
type StatusCallback = (status: 'connected' | 'disconnected' | 'error') => void;

const CHUNK_SIZE = 64 * 1024; // 64 KB

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private sessionId: string = '';
  private role: 'sender' | 'receiver' | null = null;
  
  private onProgress?: ProgressCallback;
  private onStatus?: StatusCallback;
  private onFileReceived?: (file: FileMetadata) => void;
  private onFileComplete?: (file: FileMetadata) => void;

  // Receiving state
  private receiveBuffer: Uint8Array[] = [];
  private receivedBytes = 0;
  private currentReceivingFile: FileMetadata | null = null;
  
  constructor() {
    signalingService.onMessage((msg) => this.handleSignal(msg));
  }

  setCallbacks(
    onProgress: ProgressCallback, 
    onStatus: StatusCallback,
    onFileReceived?: (file: FileMetadata) => void,
    onFileComplete?: (file: FileMetadata) => void
  ) {
    this.onProgress = onProgress;
    this.onStatus = onStatus;
    this.onFileReceived = onFileReceived;
    this.onFileComplete = onFileComplete;
  }

  private initializePeerConnection() {
    this.peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        signalingService.sendMessage({
          sessionId: this.sessionId,
          type: 'candidate',
          data: event.candidate
        });
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      console.log('Connection state:', this.peerConnection?.connectionState);
      if (this.peerConnection?.connectionState === 'connected') {
        if (this.onStatus) this.onStatus('connected');
      } else if (this.peerConnection?.connectionState === 'disconnected' || this.peerConnection?.connectionState === 'failed') {
        if (this.onStatus) this.onStatus('disconnected');
      }
    };

    if (this.role === 'receiver') {
      this.peerConnection.ondatachannel = (event) => {
        this.dataChannel = event.channel;
        this.setupDataChannel();
      };
    }
  }

  private setupDataChannel() {
    if (!this.dataChannel) return;
    
    this.dataChannel.binaryType = 'arraybuffer';
    
    this.dataChannel.onopen = () => {
      console.log('Data channel open');
    };

    this.dataChannel.onmessage = (event) => {
      if (typeof event.data === 'string') {
        // Metadata message
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'file-start') {
            this.currentReceivingFile = msg.file;
            this.receiveBuffer = [];
            this.receivedBytes = 0;
            if (this.onFileReceived) {
              this.onFileReceived(msg.file);
            }
          } else if (msg.type === 'file-end') {
            this.processCompletedFile();
          }
        } catch (e) {
          console.error('Failed to parse data channel message', e);
        }
      } else if (event.data instanceof ArrayBuffer) {
        // Binary chunk
        const chunk = new Uint8Array(event.data);
        this.receiveBuffer.push(chunk);
        this.receivedBytes += chunk.length;

        if (this.currentReceivingFile && this.onProgress) {
          this.onProgress({
            fileId: this.currentReceivingFile.id,
            bytesSent: this.receivedBytes,
            totalBytes: this.currentReceivingFile.size,
            speed: 0, // Simplified for receiving
            eta: 0
          });
        }
      }
    };
  }

  private async processCompletedFile() {
    if (!this.currentReceivingFile) return;

    // Assemble file
    const fileBlob = new Blob(this.receiveBuffer as any[], { type: this.currentReceivingFile.type });
    console.log(`Received file fully: ${this.currentReceivingFile.name} (${fileBlob.size} bytes)`);
    
    // Convert Blob to Base64 to save via Capacitor (done in UI layer via event or another service)
    // We will emit a custom event or callback with the blob.
    // For simplicity, we attach the blob to the file metadata and trigger onProgress to 100%
    this.currentReceivingFile.file = new File([fileBlob], this.currentReceivingFile.name, { type: this.currentReceivingFile.type });
    
    if (this.onFileComplete) {
      this.onFileComplete(this.currentReceivingFile);
    }
    
    if (this.onProgress) {
      this.onProgress({
        fileId: this.currentReceivingFile.id,
        bytesSent: this.currentReceivingFile.size,
        totalBytes: this.currentReceivingFile.size,
        speed: 0,
        eta: 0
      });
    }

    this.currentReceivingFile = null;
    this.receiveBuffer = [];
    this.receivedBytes = 0;
  }

  async createPeer(role: 'sender' | 'receiver', sessionId: string) {
    console.log(`[WebRTC] Creating peer as ${role} for session ${sessionId}`);
    this.role = role;
    this.sessionId = sessionId;
    
    signalingService.joinSession(sessionId);
    this.initializePeerConnection();

    if (role === 'sender') {
      this.dataChannel = this.peerConnection!.createDataChannel('fileTransfer', {
        ordered: true
      });
      this.setupDataChannel();

      const offer = await this.peerConnection!.createOffer();
      await this.peerConnection!.setLocalDescription(offer);
      
      signalingService.sendMessage({
        sessionId,
        type: 'offer',
        data: offer
      });
    }
  }

  private async handleSignal(msg: any) {
    if (!this.peerConnection) return;
    if (msg.sessionId !== this.sessionId) return;

    try {
      if (msg.type === 'offer' && this.role === 'receiver') {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(msg.data));
        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);
        
        signalingService.sendMessage({
          sessionId: this.sessionId,
          type: 'answer',
          data: answer
        });
      } else if (msg.type === 'answer' && this.role === 'sender') {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(msg.data));
      } else if (msg.type === 'candidate') {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(msg.data));
      }
    } catch (e) {
      console.error('Error handling signal:', e);
    }
  }

  async sendFiles(files: FileMetadata[]) {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      throw new Error('Data channel not open');
    }

    for (const fileMeta of files) {
      if (!fileMeta.file) continue;

      // Send metadata
      this.dataChannel.send(JSON.stringify({
        type: 'file-start',
        file: {
          id: fileMeta.id,
          name: fileMeta.name,
          size: fileMeta.size,
          type: fileMeta.type
        }
      }));

      // Send chunks
      const arrayBuffer = await fileMeta.file.arrayBuffer();
      let offset = 0;
      const total = arrayBuffer.byteLength;
      
      while (offset < total) {
        // Wait if buffer is full
        if (this.dataChannel.bufferedAmount > this.dataChannel.bufferedAmountLowThreshold) {
          await new Promise(r => {
            this.dataChannel!.addEventListener('bufferedamountlow', r, { once: true });
          });
        }

        const slice = arrayBuffer.slice(offset, offset + CHUNK_SIZE);
        this.dataChannel.send(slice);
        offset += slice.byteLength;

        if (this.onProgress) {
          this.onProgress({
            fileId: fileMeta.id,
            bytesSent: offset,
            totalBytes: total,
            speed: 0,
            eta: 0
          });
        }
      }

      // Send end signal
      this.dataChannel.send(JSON.stringify({ type: 'file-end', fileId: fileMeta.id }));
    }
  }

  disconnect() {
    console.log('[WebRTC] Disconnected');
    this.dataChannel?.close();
    this.peerConnection?.close();
    this.peerConnection = null;
    this.dataChannel = null;
    if (this.onStatus) this.onStatus('disconnected');
  }
}

export const webRTCService = new WebRTCService();
