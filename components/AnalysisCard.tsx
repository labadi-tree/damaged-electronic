
import React from 'react';
import { LoadingIcon } from './Icons';

interface AnalysisCardProps {
  title: string;
  icon: React.ReactNode;
  isLoading: boolean;
  children: React.ReactNode;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  title,
  icon,
  isLoading,
  children,
}) => {
  return (
    <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
      <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-3">
        {icon}
        <span>{title}</span>
      </h2>
      <div className="min-h-[10rem] relative">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col justify-center items-center bg-gray-800/50 rounded-md">
            <LoadingIcon />
            <p className="mt-2 text-gray-400">Analyzing...</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};
