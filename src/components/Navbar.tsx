import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Search, Send, Bell, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 w-full px-4 py-3 flex items-center justify-between bg-app-bg/95 backdrop-blur-md border-b border-white/5">
      <div className="flex items-center">
        <div 
          onClick={() => navigate('/')}
          className="icon-box icon-box-green cursor-pointer"
        >
          <GraduationCap className="w-6 h-6" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-app-green">
          <Search className="w-5 h-5" />
        </div>
        <a 
          href="https://t.me/+l9ZVxmAF-TU3OTc1"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-all"
        >
          <Send className="w-5 h-5" />
        </a>
        <button 
          onClick={() => navigate('/profile')}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all ml-1"
        >
          <User className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};
