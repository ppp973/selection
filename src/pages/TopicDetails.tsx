import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Play, ArrowLeft, FileText, ChevronRight } from 'lucide-react';
import { TopicVideos, Video, Batch } from '../lib/api';
import { WhatsAppModal } from '../components/WhatsAppModal';

export const TopicDetails: React.FC = () => {
  const { id, topicName } = useParams<{ id: string; topicName: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  
  const decodedTopicName = decodeURIComponent(topicName || '');
  const topicData = location.state?.topic as TopicVideos;
  const batch = location.state?.batch as Batch;

  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!topicData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <button onClick={() => navigate(-1)} className="text-app-green font-bold">Go Back</button>
      </div>
    );
  }

  const handleVideoClick = (video: Video) => {
    setSelectedVideo(video);
    setIsModalOpen(true);
  };

  const handleContinue = () => {
    if (selectedVideo) {
      navigate(`/video/${encodeURIComponent(selectedVideo.class_link)}`, { state: { video: selectedVideo, batch } });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-10">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black px-4 py-4 flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold uppercase tracking-tight">{decodedTopicName}</h1>
      </div>

      {/* Classes List */}
      <div className="max-w-7xl mx-auto px-4 py-2 space-y-2">
        {topicData.classes.map((video, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            onClick={() => handleVideoClick(video)}
            className="flex items-center justify-between p-4 bg-[#0F0F0F] rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-app-green transition-all">
                <Play className="w-4 h-4 text-white group-hover:text-app-green group-hover:fill-current" />
              </div>
              <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">
                {video.title}
              </span>
            </div>
            <button className="text-white/20 hover:text-white transition-colors">
              <FileText className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>

      <WhatsAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onContinue={handleContinue}
        title="Continue to Video"
        continueText="Continue to Video"
      />
    </div>
  );
};
