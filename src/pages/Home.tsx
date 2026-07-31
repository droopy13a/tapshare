import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Share, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Header } from '../components/ui/Header';
import { useStore } from '../store/useStore';
import { nfcService } from '../services/nfc/nfcService';
import { motion } from 'framer-motion';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const reset = useStore(s => s.reset);
  const nfcSupported = nfcService.isSupported();

  React.useEffect(() => {
    reset(); // Clear state on home
  }, [reset]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-screen bg-background"
    >
      <Header />
      
      <main className="flex-1 flex flex-col items-center justify-center p-6 gap-8">
        
        <div className="text-center mb-4">
          <h2 className="text-4xl font-bold text-white mb-2">Ready to Share?</h2>
          <p className="text-textMuted">Tap phones to instantly transfer files.</p>
        </div>

        <div className="flex flex-col w-full max-w-sm gap-4">
          <Button 
            size="xl" 
            className="flex items-center gap-3 bg-gradient-to-r from-primary to-purple-500"
            onClick={() => navigate('/send')}
          >
            <Share className="w-6 h-6" />
            Send Files
          </Button>

          <Button 
            size="xl" 
            variant="secondary"
            className="flex items-center gap-3 bg-gradient-to-r from-secondary to-teal-400"
            onClick={() => navigate('/receive')}
          >
            <Download className="w-6 h-6" />
            Receive Files
          </Button>
        </div>

        <div className="mt-8">
          <p className="text-sm text-textMuted flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${nfcSupported ? 'bg-secondary' : 'bg-error'}`}></span>
            {nfcSupported ? 'NFC is supported on this device' : 'Using Mocked NFC for testing'}
          </p>
        </div>

      </main>
    </motion.div>
  );
};
