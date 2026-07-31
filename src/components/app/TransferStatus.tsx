import React from 'react';
import { type TransferProgress as TransferProgressType, type FileMetadata } from '../../types';
import { formatBytes, formatTime } from '../../utils/formatters';
import { ProgressBar } from '../ui/ProgressBar';

interface TransferStatusProps {
  file: FileMetadata;
  progress: TransferProgressType;
}

export const TransferStatus: React.FC<TransferStatusProps> = ({ file, progress }) => {
  const percent = progress.totalBytes > 0 
    ? Math.round((progress.bytesSent / progress.totalBytes) * 100)
    : 0;

  return (
    <div className="py-2">
      <div className="flex justify-between text-sm mb-2">
        <span className="font-medium text-white truncate max-w-[60%]">{file.name}</span>
        <span className="text-primary font-semibold">{percent}%</span>
      </div>
      <ProgressBar progress={percent} />
      <div className="flex justify-between text-xs text-textMuted mt-2">
        <span>{formatBytes(progress.speed)}/s</span>
        <span>{formatTime(progress.eta)} left</span>
      </div>
    </div>
  );
};
