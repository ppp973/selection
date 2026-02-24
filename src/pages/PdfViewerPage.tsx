import React from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Download, ExternalLink, FileText } from 'lucide-react';

export const PdfViewerPage: React.FC = () => {
  const { url } = useParams<{ url: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const pdf = location.state?.pdf;
  const pdfUrl = decodeURIComponent(url || '');

  return (
    <div className="fixed inset-0 bg-premium-bg z-[100] flex flex-col">
      {/* Header */}
      <div className="p-6 bg-premium-bg border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-display font-bold line-clamp-1">{pdf?.title || 'Study PDF'}</h1>
            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Selection Way Material</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl glass-card text-xs font-bold flex items-center gap-2 hover:bg-white/10 transition-all"
          >
            <ExternalLink className="w-4 h-4" /> Open Original
          </a>
          <a
            href={pdfUrl}
            download
            className="px-4 py-2 rounded-xl gradient-bg text-xs font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-accent-primary/20"
          >
            <Download className="w-4 h-4" /> Download
          </a>
        </div>
      </div>

      {/* Viewer */}
      <div className="flex-1 bg-white/5 p-4 sm:p-8 overflow-auto flex justify-center">
        <div className="w-full max-w-4xl h-full glass-card rounded-2xl overflow-hidden relative shadow-2xl">
          <iframe
            src={`https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
            className="w-full h-full border-none"
            title="PDF Viewer"
          />
          
          {/* Fallback / Overlay */}
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-[2px]">
             <div className="p-6 rounded-3xl glass-card flex flex-col items-center gap-4">
                <FileText className="w-12 h-12 text-accent-primary" />
                <p className="text-sm font-medium">Viewing {pdf?.title}</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
