import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { getChapters, getPdfs, TopicVideos, TopicPdfs } from '../lib/api';
import { 
  FolderOpen, ChevronRight, ArrowLeft, FileText, 
  Video, BookOpen
} from 'lucide-react';
import { cn } from '../lib/utils';
import { WhatsAppModal } from '../components/WhatsAppModal';

export const BatchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const batch = location.state?.batch;

  const [topics, setTopics] = useState<TopicVideos[]>([]);
  const [pdfs, setPdfs] = useState<TopicPdfs[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'lectures' | 'notes'>('lectures');
  const [selectedTopic, setSelectedTopic] = useState<TopicVideos | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const [videoData, pdfData] = await Promise.all([
          getChapters(id),
          getPdfs(id)
        ]);
        setTopics(videoData);
        setPdfs(pdfData);
      } catch (error) {
        console.error('Error fetching batch details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleTopicClick = (topic: TopicVideos) => {
    setSelectedTopic(topic);
    setIsModalOpen(true);
  };

  const handleContinue = () => {
    if (selectedTopic && id) {
      navigate(`/batches/${id}/topics/${encodeURIComponent(selectedTopic.topicName)}`, { state: { topic: selectedTopic, batch } });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black px-4 py-4 flex items-center gap-4">
        <button 
          onClick={() => navigate('/')}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold uppercase tracking-tight">{batch?.title || 'Batch Details'}</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 px-4 mb-6">
        <button
          onClick={() => setActiveTab('lectures')}
          className={cn(
            "flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeTab === 'lectures' ? "text-white" : "text-white/40 hover:text-white/60"
          )}
        >
          Lectures
          {activeTab === 'lectures' && (
            <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={cn(
            "flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeTab === 'notes' ? "text-white" : "text-white/40 hover:text-white/60"
          )}
        >
          Notes
          {activeTab === 'notes' && (
            <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-white/5 rounded-xl animate-pulse" />
          ))
        ) : activeTab === 'lectures' ? (
          topics.map((topic, index) => (
            <motion.div
              key={topic.topicName}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleTopicClick(topic)}
              className="flex items-center justify-between p-4 bg-[#0F0F0F] rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-white transition-all">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold uppercase">{topic.topicName}</h3>
                  <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">{topic.classes.length} Items</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-all" />
            </motion.div>
          ))
        ) : (
          pdfs.map((topic, index) => (
            <motion.div
              key={topic.topicName}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="space-y-2"
            >
              <div className="flex items-center gap-2 px-2 py-4">
                <BookOpen className="w-4 h-4 text-app-green" />
                <h4 className="text-xs font-bold uppercase tracking-widest text-white/40">{topic.topicName}</h4>
              </div>
              {topic.pdfs.map((pdf, pIdx) => (
                <div
                  key={pIdx}
                  onClick={() => navigate(`/pdf/${encodeURIComponent(pdf.uploadPdf)}`, { state: { pdf } })}
                  className="flex items-center justify-between p-4 bg-[#0F0F0F] rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-white/80 group-hover:text-white">{pdf.title}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-all" />
                </div>
              ))}
            </motion.div>
          ))
        )}

        {!loading && activeTab === 'lectures' && topics.length === 0 && (
          <div className="text-center py-20 text-white/20">No lectures available.</div>
        )}
        {!loading && activeTab === 'notes' && pdfs.length === 0 && (
          <div className="text-center py-20 text-white/20">No notes available.</div>
        )}
      </div>

      <WhatsAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onContinue={handleContinue}
        title="Continue to Lectures"
        continueText="Continue to Lectures"
      />
    </div>
  );
};
