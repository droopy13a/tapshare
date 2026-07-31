import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Share2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../store/useStore';
import { webRTCService } from '../services/webrtc/webRTCService';
import { motion } from 'framer-motion';

export const Success: React.FC = () => {
  const navigate = useNavigate();
  const reset = useStore(s => s.reset);

  const handleShareMore = () => {
    webRTCService.disconnect();
    reset();
    navigate('/');
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }} 
      animate={{ scale: 1, opacity: 1 }} 
      className="flex flex-col min-h-screen bg-background items-center justify-center p-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
      >
        <CheckCircle className="w-32 h-32 text-secondary mb-6 shadow-[0_0_50px_rgba(3,218,198,0.3)] rounded-full" />
      </motion.div>
      
      <h2 className="text-3xl font-bold text-white mb-2">Transfer Complete</h2>
      <p className="text-textMuted mb-12">Your files were successfully shared!</p>
      
      <Button 
        size="xl" 
        onClick={handleShareMore}
        className="flex items-center gap-2"
      >
        <Share2 className="w-6 h-6" />
        Share More
      </Button>
    </motion.div>
  );
};
