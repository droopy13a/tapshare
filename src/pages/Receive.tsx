import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Header } from '../components/ui/Header';
import { useStore } from '../store/useStore';
import { nfcService } from '../services/nfc/nfcService';
import { motion } from 'framer-motion';

export const Receive: React.FC = () => {
  const navigate = useNavigate();
  const setSession = useStore(s => s.setSession);

  React.useEffect(() => {
    // Start listening for NFC tags
    nfcService.readSession((sessionId) => {
      setSession({ sessionId, role: 'receiver' });
      navigate('/connecting');
    });

    return () => {
      nfcService.stopListening();
    };
  }, [navigate, setSession]);

  // For prototype testing: Allow manually advancing since NFC might be mocked
  const handleSimulateTap = () => {
    setSession({ sessionId: 'mock-session-123', role: 'receiver' });
    navigate('/connecting');
  };

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      exit={{ x: 100, opacity: 0 }}
      className="flex flex-col min-h-screen bg-background"
    >
      <Header />
      
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="relative w-40 h-40 flex items-center justify-center mb-8"
        >
          <div className="absolute inset-0 border-4 border-primary/30 rounded-full animate-ping" />
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center backdrop-blur-md border border-primary/50 shadow-[0_0_30px_rgba(187,134,252,0.3)]">
            <Smartphone className="w-10 h-10 text-primary" />
          </div>
        </motion.div>

        <h2 className="text-3xl font-bold text-white mb-2">Waiting for NFC...</h2>
        <p className="text-textMuted max-w-xs mb-8">Tap your phone against the sender's phone to connect and receive files.</p>
        
        {!nfcService.isSupported() && (
          <Button variant="outline" onClick={handleSimulateTap}>
            Simulate NFC Tap
          </Button>
        )}
      </main>
    </motion.div>
  );
};
