import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useStore } from '../store/useStore';
import { webRTCService } from '../services/webrtc/webRTCService';
import { nfcService } from '../services/nfc/nfcService';
import { motion } from 'framer-motion';

export const Connecting: React.FC = () => {
  const navigate = useNavigate();
  const { session, setConnectionStatus } = useStore();

  useEffect(() => {
    if (!session) {
      navigate('/');
      return;
    }

    let isMounted = true;

    const setupConnection = async () => {
      setConnectionStatus('connecting');

      // If sender, we first share session via NFC, then wait for WebRTC
      if (session.role === 'sender') {
        try {
          await nfcService.shareSession(session.sessionId);
        } catch (e) {
          console.error(e);
          // Proceed anyway for prototyping
        }
      }

      webRTCService.setCallbacks(
        () => {}, // progress handled in Transfer
        (status) => {
          if (!isMounted) return;
          setConnectionStatus(status);
          if (status === 'connected') {
            navigate('/transfer');
          }
        }
      );

      webRTCService.createPeer(session.role, session.sessionId);
    };

    setupConnection();

    return () => {
      isMounted = false;
    };
  }, [session, navigate, setConnectionStatus]);

  const getStatusText = () => {
    if (session?.role === 'sender') return 'Sharing session via NFC...';
    return 'Exchanging connection...';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-screen bg-background items-center justify-center p-6 text-center"
    >
      <LoadingSpinner className="mb-8" />
      <h2 className="text-2xl font-bold text-white mb-2">Connecting Peer</h2>
      <p className="text-textMuted">{getStatusText()}</p>
    </motion.div>
  );
};
