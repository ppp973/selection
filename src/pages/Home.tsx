import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { getBatches, Batch } from '../lib/api';
import { BatchCard, BatchSkeleton } from '../components/BatchCard';
import { Home as HomeIcon, Heart } from 'lucide-react';
import { cn } from '../lib/utils';
import { WhatsAppModal } from '../components/WhatsAppModal';

export const Home: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'my-batch' | 'favourites'>('my-batch');
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const data = await getBatches();
        setBatches(data);
      } catch (error) {
        console.error('Error fetching batches:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, []);

  const handleBatchClick = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsModalOpen(true);
  };

  const handleContinue = () => {
    if (selectedBatch) {
      navigate(`/batches/${selectedBatch.id}`, { state: { batch: selectedBatch } });
    }
  };

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <BatchSkeleton key={i} />)
        ) : (
          batches.map((batch, index) => (
            <BatchCard
              key={batch.id}
              batch={batch}
              index={index}
              onClick={() => handleBatchClick(batch)}
            />
          ))
        )}

        {!loading && batches.length === 0 && (
          <div className="text-center py-20 text-white/40">
            <p>No batches found.</p>
          </div>
        )}
      </div>

      <WhatsAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onContinue={handleContinue}
        title="Continue to Batch"
        continueText="Continue to Batch"
      />

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 inset-x-0 bg-app-bg/95 backdrop-blur-xl border-t border-white/5 px-6 py-3 z-50">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button 
            onClick={() => setActiveTab('my-batch')}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={cn(
              "icon-box transition-all duration-300",
              activeTab === 'my-batch' ? "icon-box-green" : "text-white/40 group-hover:text-white/60"
            )}>
              <HomeIcon className="w-6 h-6" />
            </div>
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-widest transition-colors",
              activeTab === 'my-batch' ? "text-app-green" : "text-white/40"
            )}>
              My Batch
            </span>
          </button>

          <button 
            onClick={() => setActiveTab('favourites')}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={cn(
              "icon-box transition-all duration-300",
              activeTab === 'favourites' ? "icon-box-green" : "text-white/40 group-hover:text-white/60"
            )}>
              <Heart className="w-6 h-6" />
            </div>
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-widest transition-colors",
              activeTab === 'favourites' ? "text-app-green" : "text-white/40"
            )}>
              Favourites
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
