import React from 'react';
import { motion } from 'motion/react';
import { Sun, Heart, Play } from 'lucide-react';
import { Batch } from '../lib/api';

interface BatchCardProps {
  batch: Batch;
  onClick: () => void;
  index: number;
}

export const BatchCard: React.FC<BatchCardProps> = ({ batch, onClick, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="app-card"
    >
      {/* Header */}
      <div className="px-4 py-4 flex items-start justify-between bg-card-header/50">
        <div className="flex gap-3">
          <div className="mt-1 text-app-green">
            <Sun className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold uppercase leading-tight tracking-wide max-w-[200px]">
            {batch.title}
          </h3>
        </div>
        <button className="text-white/40 hover:text-red-500 transition-colors">
          <Heart className="w-5 h-5" />
        </button>
      </div>

      {/* Image Area */}
      <div className="relative aspect-video bg-black/40 flex items-center justify-center p-8">
        <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl group">
          <img
            src={batch.banner || 'https://picsum.photos/seed/vip/300/300'}
            alt={batch.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center">
            <span className="text-yellow-500 font-black text-2xl tracking-tighter italic">VIP</span>
            <span className="text-[8px] font-bold uppercase text-white/80 -mt-1">Study</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-6">
        <button
          onClick={onClick}
          className="app-button-green w-full flex items-center justify-center gap-2"
        >
          LET'S STUDY
        </button>
      </div>
    </motion.div>
  );
};

export const BatchSkeleton = () => (
  <div className="app-card animate-pulse">
    <div className="h-16 bg-white/5" />
    <div className="aspect-video bg-white/10 flex items-center justify-center">
      <div className="w-24 h-24 rounded-full bg-white/5" />
    </div>
    <div className="p-4">
      <div className="h-12 bg-white/5 rounded-xl" />
    </div>
  </div>
);
