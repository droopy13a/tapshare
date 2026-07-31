import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Wifi } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Header } from '../components/ui/Header';
import { FileCard } from '../components/app/FileCard';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

export const Send: React.FC = () => {
  const navigate = useNavigate();
  const { selectedFiles, addSelectedFiles, removeSelectedFile, setSession } = useStore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).map(f => ({
        id: Math.random().toString(36).substring(7),
        name: f.name,
        size: f.size,
        type: f.type,
        file: f
      }));
      addSelectedFiles(files);
    }
  };

  const handleReadyToTap = () => {
    setSession({ sessionId: Math.random().toString(36).substring(7), role: 'sender' });
    navigate('/connecting');
  };

  return (
    <motion.div 
      initial={{ x: 100, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      exit={{ x: -100, opacity: 0 }}
      className="flex flex-col min-h-screen bg-background"
    >
      <Header />
      
      <main className="flex-1 flex flex-col p-6 max-w-lg mx-auto w-full">
        <h2 className="text-2xl font-bold text-white mb-6">Select Files</h2>
        
        <div className="flex-1 overflow-y-auto mb-6 flex flex-col gap-3">
          <AnimatePresence>
            {selectedFiles.map(f => (
              <FileCard key={f.id} file={f} onRemove={removeSelectedFile} />
            ))}
          </AnimatePresence>
          
          <Button 
            variant="outline" 
            className="w-full py-6 mt-2 border-dashed border-white/20 text-textMuted hover:border-primary hover:text-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus className="w-6 h-6 mr-2" />
            Add Files
          </Button>
          <input 
            type="file" 
            multiple 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>

        <div className="pt-4 border-t border-white/10">
          <Button 
            size="xl" 
            disabled={selectedFiles.length === 0}
            onClick={handleReadyToTap}
            className="w-full flex items-center justify-center gap-2"
          >
            <Wifi className="w-6 h-6" />
            Ready to Tap
          </Button>
        </div>
      </main>
    </motion.div>
  );
};
