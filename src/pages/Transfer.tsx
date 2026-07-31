import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TransferStatus } from '../components/app/TransferStatus';
import { useStore } from '../store/useStore';
import { webRTCService } from '../services/webrtc/webRTCService';
import { fileService } from '../services/fileService';
import { motion } from 'framer-motion';

export const Transfer: React.FC = () => {
  const navigate = useNavigate();
  const { session, selectedFiles, transferProgress, updateTransferProgress, addSelectedFiles } = useStore();
  const [completedFiles, setCompletedFiles] = useState(0);

  useEffect(() => {
    if (!session) {
      navigate('/');
      return;
    }

    let isMounted = true;

    webRTCService.setCallbacks(
      (progress) => {
        if (!isMounted) return;
        updateTransferProgress(progress.fileId, progress);
      },
      (status) => {
        if (status === 'disconnected') {
          console.log('Peer disconnected');
        }
      },
      (file) => {
        if (session.role === 'receiver') {
          addSelectedFiles([file]);
        }
      },
      (file) => {
        if (session.role === 'receiver' && file.file) {
          // Save the file
          fileService.saveFile(file.file).then(() => {
            setCompletedFiles(prev => prev + 1);
          });
        } else if (session.role === 'sender') {
          setCompletedFiles(prev => prev + 1);
        }
      }
    );

    if (session.role === 'sender') {
      webRTCService.sendFiles(selectedFiles).then(() => {
        // Files are sent
      });
    }

    return () => {
      isMounted = false;
    };
  }, [session, selectedFiles, navigate, updateTransferProgress, addSelectedFiles]);

  const totalFiles = session?.role === 'sender' ? selectedFiles.length : Math.max(1, selectedFiles.length);

  useEffect(() => {
    if (totalFiles > 0 && completedFiles >= totalFiles) {
      setTimeout(() => navigate('/success'), 1000);
    }
  }, [completedFiles, totalFiles, navigate]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-screen bg-background p-6"
    >
      <div className="flex-1 max-w-lg mx-auto w-full flex flex-col">
        <h2 className="text-2xl font-bold text-white mb-2 mt-8">Transferring</h2>
        <p className="text-textMuted mb-8">
          {completedFiles} of {totalFiles} files completed
        </p>
        
        <div className="flex flex-col gap-6">
          {selectedFiles.map(file => {
            const progress = transferProgress[file.id] || {
              fileId: file.id,
              bytesSent: 0,
              totalBytes: file.size,
              speed: 0,
              eta: Infinity
            };
            
            return (
              <TransferStatus 
                key={file.id} 
                file={file} 
                progress={progress} 
              />
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
