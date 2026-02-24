import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, Settings, 
  Maximize, Volume2, VolumeX, ChevronLeft,
  Check, Info, SkipForward, SkipBack,
  Loader2, AlertCircle, Smartphone
} from 'lucide-react';
import { cn } from '../lib/utils';
import Hls from 'hls.js';

const getYouTubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const VideoPlayerPage: React.FC = () => {
  const { url } = useParams<{ url: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const video = location.state?.video;
  const batch = location.state?.batch;
  const videoUrl = decodeURIComponent(url || '');
  const youtubeId = getYouTubeId(videoUrl);
  const isYouTube = !!youtubeId;

  const [playing, setPlaying] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [quality, setQuality] = useState('Auto');
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMounted, setIsMounted] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const playPromiseRef = useRef<Promise<void> | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    setIsMounted(true);
    return () => {
      setIsMounted(false);
      if (hlsRef.current) hlsRef.current.destroy();
      if (ytPlayerRef.current) ytPlayerRef.current.destroy();
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, []);

  // Handle Fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Initialize Native/HLS Player
  useEffect(() => {
    if (!videoUrl || isYouTube || !videoRef.current || !isMounted) return;

    const videoElement = videoRef.current;

    if (videoUrl.includes('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hlsRef.current = hls;
        hls.loadSource(videoUrl);
        hls.attachMedia(videoElement);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (playing) {
            videoElement.play().catch(() => setPlaying(false));
          }
        });
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR: hls.startLoad(); break;
              case Hls.ErrorTypes.MEDIA_ERROR: hls.recoverMediaError(); break;
              default:
                setError(`Fatal streaming error: ${data.details}`);
                hls.destroy();
                break;
            }
          }
        });
      } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
        videoElement.src = videoUrl;
      } else {
        setError('HLS playback is not supported in this browser.');
      }
    } else {
      videoElement.src = videoUrl;
    }
  }, [videoUrl, isYouTube, isMounted]);

  // YouTube API Integration
  useEffect(() => {
    if (!isYouTube || !isMounted) return;

    const initYT = () => {
      if (ytPlayerRef.current || !isMounted) return;
      
      try {
        ytPlayerRef.current = new (window as any).YT.Player('youtube-player', {
          videoId: youtubeId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            origin: window.location.origin
          },
          events: {
            onReady: (event: any) => {
              if (isMounted) {
                setDuration(event.target.getDuration());
                setIsReady(true);
                setIsLoading(false);
                event.target.setVolume(volume * 100);
                if (playing) event.target.playVideo();
                
                const savedTime = localStorage.getItem(`video-time-${videoUrl}`);
                if (savedTime) event.target.seekTo(parseFloat(savedTime), true);
              }
            },
            onStateChange: (event: any) => {
              if (isMounted) {
                const state = event.data;
                const YT_STATE = (window as any).YT.PlayerState;
                if (state === YT_STATE.PLAYING) setPlaying(true);
                if (state === YT_STATE.PAUSED) setPlaying(false);
                if (state === YT_STATE.BUFFERING) setIsLoading(true);
                else setIsLoading(false);
              }
            },
            onError: () => {
              if (isMounted) setError('YouTube player error');
            }
          }
        });
      } catch (err) {
        console.error("YT Init Error:", err);
      }
    };

    if (!(window as any).YT || !(window as any).YT.Player) {
      if (!document.getElementById('youtube-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'youtube-api-script';
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }
      (window as any).onYouTubeIframeAPIReady = initYT;
    } else {
      initYT();
    }
  }, [isYouTube, youtubeId, isMounted, videoUrl]);

  // Sync volume/playbackRate for YouTube
  useEffect(() => {
    if (isYouTube && ytPlayerRef.current && ytPlayerRef.current.setVolume) {
      ytPlayerRef.current.setVolume(muted ? 0 : volume * 100);
    }
  }, [isYouTube, volume, muted]);

  useEffect(() => {
    if (isYouTube && ytPlayerRef.current && ytPlayerRef.current.setPlaybackRate) {
      ytPlayerRef.current.setPlaybackRate(playbackRate);
    }
  }, [isYouTube, playbackRate]);

  // Progress update for YouTube
  useEffect(() => {
    if (!isYouTube || !playing || !isMounted) return;
    const interval = setInterval(() => {
      if (ytPlayerRef.current && ytPlayerRef.current.getCurrentTime) {
        const current = ytPlayerRef.current.getCurrentTime();
        const total = ytPlayerRef.current.getDuration();
        if (total > 0) {
          setPlayed(current / total);
          localStorage.setItem(`video-time-${videoUrl}`, current.toString());
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isYouTube, playing, isMounted, videoUrl]);

  // Native Video Events
  const handleTimeUpdate = () => {
    if (!videoRef.current || !isMounted || isYouTube) return;
    const current = videoRef.current.currentTime;
    const total = videoRef.current.duration;
    if (total > 0) {
      setPlayed(current / total);
      localStorage.setItem(`video-time-${videoUrl}`, current.toString());
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setPlayed(val);
    if (isYouTube) {
      if (ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(val * ytPlayerRef.current.getDuration(), true);
      }
    } else if (videoRef.current) {
      videoRef.current.currentTime = val * videoRef.current.duration;
    }
  };

  const skip = (seconds: number) => {
    if (isYouTube) {
      if (ytPlayerRef.current?.getCurrentTime) {
        ytPlayerRef.current.seekTo(ytPlayerRef.current.getCurrentTime() + seconds, true);
      }
    } else if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh) return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    return `${mm}:${ss}`;
  };

  const handleMouseMove = () => {
    if (!isMounted) return;
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (!showSettings && playing && isMounted) setShowControls(false);
    }, 3000);
  };

  const togglePlay = async () => {
    if (!isMounted) return;
    if (isYouTube) {
      if (ytPlayerRef.current) {
        if (playing) ytPlayerRef.current.pauseVideo();
        else ytPlayerRef.current.playVideo();
      }
      return;
    }
    if (!videoRef.current) return;
    if (playing) {
      if (playPromiseRef.current) try { await playPromiseRef.current; } catch(e) {}
      videoRef.current.pause();
      setPlaying(false);
    } else {
      try {
        playPromiseRef.current = videoRef.current.play();
        await playPromiseRef.current;
        setPlaying(true);
      } catch (err: any) {
        console.error("Play error:", err?.message || "Interrupted");
      } finally {
        playPromiseRef.current = null;
      }
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current || !isMounted) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.error("FS Error:", err.message));
    } else {
      document.exitFullscreen();
    }
  };

  if (!isMounted) return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 bg-black z-[100] flex flex-col select-none overflow-hidden font-sans" 
      onMouseMove={handleMouseMove}
      onClick={handleMouseMove}
    >
      {/* Header */}
      <motion.div
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : -20 }}
        className="absolute top-0 inset-x-0 p-6 z-50 bg-gradient-to-b from-black/90 via-black/40 to-transparent flex items-center justify-between pointer-events-none"
      >
        <div className="flex items-center gap-4 pointer-events-auto">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all group"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-lg font-display font-semibold line-clamp-1 text-white/90">{video?.title || 'Video Lecture'}</h1>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-app-green">{batch?.title}</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/30">Selection Way Premium</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <div className="w-1.5 h-1.5 rounded-full bg-app-green animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Live Stream Ready</span>
          </div>
          <button className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
            <Info className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </motion.div>

      {/* Player Area */}
      <div className="flex-1 relative flex items-center justify-center group bg-[#050505]">
        {isLoading && !error && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
            <Loader2 className="w-10 h-10 text-app-green animate-spin mb-4" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Optimizing Stream...</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-display font-bold mb-2">Streaming Error</h2>
            <p className="text-sm text-white/40 max-w-xs mb-8">{error}</p>
            <button onClick={() => window.location.reload()} className="px-8 py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-widest hover:scale-105 transition-transform">Retry</button>
          </div>
        )}

        <div className="w-full h-full relative">
          {!isYouTube && (
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              onTimeUpdate={handleTimeUpdate}
              onDurationChange={(e) => isMounted && setDuration(e.currentTarget.duration)}
              onCanPlay={() => { setIsReady(true); setIsLoading(false); }}
              onWaiting={() => setIsLoading(true)}
              onPlaying={() => setIsLoading(false)}
              onError={() => !videoUrl.includes('.m3u8') && setError('Playback Error')}
              onEnded={() => setPlaying(false)}
              playsInline
              style={{ position: 'absolute', top: 0, left: 0 }}
            />
          )}
          {isYouTube && (
            <div id="youtube-player" className="w-full h-full pointer-events-none" style={{ position: 'absolute', top: 0, left: 0 }} />
          )}
        </div>

        {/* Interaction Overlays */}
        <div 
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer"
          onClick={(e) => { e.stopPropagation(); togglePlay(); }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            if (x < rect.width / 2) skip(-10);
            else skip(10);
          }}
        >
          <AnimatePresence>
            {!playing && !isLoading && !error && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-20 h-20 rounded-full bg-app-green/90 backdrop-blur-xl flex items-center justify-center shadow-[0_0_50px_rgba(0,200,83,0.4)]"
              >
                <Play className="w-8 h-8 text-white fill-current ml-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <motion.div
          animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 20 }}
          className="absolute bottom-0 inset-x-0 p-6 z-50 bg-gradient-to-t from-black/95 via-black/60 to-transparent"
        >
          <div className="group/progress relative h-1 w-full bg-white/10 rounded-full mb-6 cursor-pointer">
            <div className="absolute inset-y-0 left-0 bg-app-green rounded-full shadow-[0_0_15px_rgba(0,200,83,0.6)]" style={{ width: `${played * 100}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-xl opacity-0 group-hover/progress:opacity-100 transition-opacity" style={{ left: `${played * 100}%` }} />
            <input type="range" min={0} max={0.999999} step="any" value={played} onChange={handleSeek} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                <button onClick={(e) => { e.stopPropagation(); skip(-10); }} className="text-white/40 hover:text-white transition-all"><SkipBack className="w-5 h-5" /></button>
                <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="w-11 h-11 rounded-xl bg-white text-black flex items-center justify-center hover:scale-105 transition-all shadow-lg">
                  {playing ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); skip(10); }} className="text-white/40 hover:text-white transition-all"><SkipForward className="w-5 h-5" /></button>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={(e) => { e.stopPropagation(); setMuted(!muted); }} className="text-white/40 hover:text-white transition-colors">
                  {muted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <div className="hidden sm:block w-20 h-1 bg-white/10 rounded-full relative group/vol cursor-pointer">
                   <div className="absolute inset-y-0 left-0 bg-white/60 rounded-full" style={{ width: `${volume * 100}%` }} />
                   <input type="range" min="0" max="1" step="0.1" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>
              <div className="text-[11px] font-mono font-bold tracking-tight text-white/60">{formatTime(played * duration)} <span className="text-white/10 mx-1">/</span> {formatTime(duration)}</div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <button onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }} className={cn("w-10 h-10 rounded-lg flex items-center justify-center transition-all", showSettings ? "bg-app-green text-white" : "bg-white/5 text-white/40 hover:bg-white/10")}>
                  <Settings className={cn("w-5 h-5", showSettings && "animate-spin-slow")} />
                </button>
                <AnimatePresence>
                  {showSettings && (
                    <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} className="absolute bottom-full right-0 mb-4 w-56 bg-[#121212] border border-white/10 rounded-2xl p-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-white/20 mb-2 px-1">Speed</p>
                          <div className="grid grid-cols-4 gap-1">
                            {[0.5, 1, 1.5, 2].map((rate) => (
                              <button key={rate} onClick={() => setPlaybackRate(rate)} className={cn("py-1.5 rounded-lg text-[10px] font-bold transition-all", playbackRate === rate ? "bg-app-green text-white" : "hover:bg-white/5 text-white/40")}>{rate}x</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-white/20 mb-2 px-1">Quality</p>
                          <div className="space-y-0.5">
                            {['1080p', '720p', 'Auto'].map((q) => (
                              <button key={q} onClick={() => setQuality(q)} className={cn("w-full px-2 py-2 rounded-lg text-[10px] font-bold flex items-center justify-between transition-all", quality === q ? "bg-white/5 text-white" : "text-white/30 hover:text-white/50")}>{q}{quality === q && <Check className="w-3 h-3 text-app-green" />}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }} className="w-10 h-10 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 transition-all flex items-center justify-center">
                {isFullscreen ? <Smartphone className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
