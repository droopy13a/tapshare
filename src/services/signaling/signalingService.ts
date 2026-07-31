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
    // In production, this should point to your hosted signaling server URL.
    // For local dev, assuming server is running on localhost:3000
    // But since this is a mobile app connecting across network, it needs the actual IP of the server.
    // For prototyping, we can default to localhost, but it will need to be configured.
    const serverUrl = 'http://localhost:3000'; 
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

