import React from 'react';
import { FileIcon, ImageIcon, FileTextIcon, VideoIcon, X } from 'lucide-react';
import { type FileMetadata } from '../../types';
import { formatBytes } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { motion } from 'framer-motion';

interface FileCardProps {
  file: FileMetadata;
  onRemove?: (id: string) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ file, onRemove }) => {
  const getIcon = () => {
    if (file.type.startsWith('image/')) return <ImageIcon className="w-8 h-8 text-primary" />;
    if (file.type.startsWith('video/')) return <VideoIcon className="w-8 h-8 text-primary" />;
    if (file.type === 'application/pdf') return <FileTextIcon className="w-8 h-8 text-error" />;
    return <FileIcon className="w-8 h-8 text-secondary" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      layout
    >
      <Card className="flex items-center p-3 gap-4" glass>
        <div className="p-2 bg-background/50 rounded-xl">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{file.name}</p>
          <p className="text-xs text-textMuted">{formatBytes(file.size)}</p>
        </div>
        {onRemove && (
          <button
            onClick={() => onRemove(file.id)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-textMuted hover:text-error"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </Card>
    </motion.div>
  );
};
