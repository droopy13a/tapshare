import { io, Socket } from 'socket.io-client';

type SignalMessage = {
  sessionId: string;
  type: 'offer' | 'answer' | 'candidate';
  data: any;
};

export class SignalingService {
  private socket: Socket;
  private handlers: ((msg: SignalMessage) => void)[] = [];

  constructor() {
    // Signaling server hosted on Render. Override via VITE_SIGNALING_SERVER_URL env variable if needed.
    const serverUrl = import.meta.env.VITE_SIGNALING_SERVER_URL || 'https://tapshare-f986.onrender.com';
    this.socket = io(serverUrl);

    this.socket.on('signal', (data: SignalMessage) => {
      this.handlers.forEach(h => h(data));
    });
  }

  joinSession(sessionId: string) {
    this.socket.emit('join-session', sessionId);
  }

  onMessage(handler: (msg: SignalMessage) => void) {
    this.handlers.push(handler);
  }

  sendMessage(msg: SignalMessage) {
    console.log('[Signaling] Sending:', msg.type);
    this.socket.emit('signal', msg);
  }
}

export const signalingService = new SignalingService();

