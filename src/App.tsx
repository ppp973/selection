import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { SplashScreen } from './components/SplashScreen';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { BatchDetails } from './pages/BatchDetails';
import { TopicDetails } from './pages/TopicDetails';
import { VideoPlayerPage } from './pages/VideoPlayerPage';
import { PdfViewerPage } from './pages/PdfViewerPage';
import { ProfilePage } from './pages/ProfilePage';

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <Router>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onComplete={() => setShowSplash(false)} />
        )}
      </AnimatePresence>

      {!showSplash && (
        <div className="min-h-screen bg-app-bg">
          <Navbar />
          <main>
            <PageWrapper>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/batches/:id" element={<BatchDetails />} />
                <Route path="/batches/:id/topics/:topicName" element={<TopicDetails />} />
                <Route path="/video/:url" element={<VideoPlayerPage />} />
                <Route path="/pdf/:url" element={<PdfViewerPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </PageWrapper>
          </main>
        </div>
      )}
    </Router>
  );
}
