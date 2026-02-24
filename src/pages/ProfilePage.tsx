import React from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, MessageCircle, Send, Globe, 
  Code2, Layout, Database, Cpu, Terminal
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SKILLS = [
  // 🌐 Web Core
  { name: 'HTML5', icon: <Globe className="w-4 h-4" />, color: 'text-orange-500' },
  { name: 'CSS3', icon: <Layout className="w-4 h-4" />, color: 'text-blue-500' },
  { name: 'JavaScript', icon: <Terminal className="w-4 h-4" />, color: 'text-yellow-500' },
  { name: 'TypeScript', icon: <Code2 className="w-4 h-4" />, color: 'text-blue-600' },

  // ⚛ Frontend Frameworks
  { name: 'React', icon: <Cpu className="w-4 h-4" />, color: 'text-cyan-400' },
  { name: 'Next.js', icon: <Cpu className="w-4 h-4" />, color: 'text-gray-900' },
  { name: 'Vue.js', icon: <Cpu className="w-4 h-4" />, color: 'text-green-500' },
  { name: 'Nuxt.js', icon: <Cpu className="w-4 h-4" />, color: 'text-green-600' },
  { name: 'Angular', icon: <Cpu className="w-4 h-4" />, color: 'text-red-600' },
  { name: 'Svelte', icon: <Cpu className="w-4 h-4" />, color: 'text-orange-600' },

  // 🎨 UI Frameworks
  { name: 'Tailwind CSS', icon: <Layout className="w-4 h-4" />, color: 'text-teal-400' },
  { name: 'Bootstrap', icon: <Layout className="w-4 h-4" />, color: 'text-purple-700' },
  { name: 'Material UI', icon: <Layout className="w-4 h-4" />, color: 'text-blue-400' },

  // 🖥 Backend Runtime
  { name: 'Node.js', icon: <Database className="w-4 h-4" />, color: 'text-green-500' },
  { name: 'Deno', icon: <Database className="w-4 h-4" />, color: 'text-gray-700' },

  // 🔌 Backend Frameworks
  { name: 'Express.js', icon: <Database className="w-4 h-4" />, color: 'text-gray-600' },
  { name: 'NestJS', icon: <Database className="w-4 h-4" />, color: 'text-red-500' },
  { name: 'Django', icon: <Database className="w-4 h-4" />, color: 'text-green-800' },
  { name: 'Flask', icon: <Database className="w-4 h-4" />, color: 'text-gray-800' },
  { name: 'Spring Boot', icon: <Database className="w-4 h-4" />, color: 'text-green-700' },
  { name: 'Laravel', icon: <Database className="w-4 h-4" />, color: 'text-red-600' },

  // 💻 Programming Languages
  { name: 'Python', icon: <Code className="w-4 h-4" />, color: 'text-blue-400' },
  { name: 'Java', icon: <Code className="w-4 h-4" />, color: 'text-red-500' },
  { name: 'C', icon: <Code className="w-4 h-4" />, color: 'text-gray-500' },
  { name: 'C++', icon: <Code className="w-4 h-4" />, color: 'text-purple-500' },
  { name: 'C#', icon: <Code className="w-4 h-4" />, color: 'text-green-600' },
  { name: 'Go', icon: <Code className="w-4 h-4" />, color: 'text-cyan-500' },
  { name: 'Rust', icon: <Code className="w-4 h-4" />, color: 'text-orange-700' },
  { name: 'Kotlin', icon: <Code className="w-4 h-4" />, color: 'text-purple-600' },
  { name: 'Swift', icon: <Code className="w-4 h-4" />, color: 'text-orange-600' },
  { name: 'Dart', icon: <Code className="w-4 h-4" />, color: 'text-blue-500' },

  // 📱 Mobile
  { name: 'React Native', icon: <Cpu className="w-4 h-4" />, color: 'text-cyan-500' },
  { name: 'Flutter', icon: <Cpu className="w-4 h-4" />, color: 'text-blue-400' },
  { name: 'Android', icon: <Cpu className="w-4 h-4" />, color: 'text-green-600' },
  { name: 'iOS', icon: <Cpu className="w-4 h-4" />, color: 'text-gray-800' },

  // 🗄 Databases
  { name: 'MongoDB', icon: <Database className="w-4 h-4" />, color: 'text-green-400' },
  { name: 'MySQL', icon: <Database className="w-4 h-4" />, color: 'text-blue-500' },
  { name: 'PostgreSQL', icon: <Database className="w-4 h-4" />, color: 'text-sky-600' },
  { name: 'SQLite', icon: <Database className="w-4 h-4" />, color: 'text-blue-700' },
  { name: 'Firebase', icon: <Database className="w-4 h-4" />, color: 'text-yellow-500' },
  { name: 'Redis', icon: <Database className="w-4 h-4" />, color: 'text-red-500' },

  // ☁ DevOps / Cloud
  { name: 'Docker', icon: <Database className="w-4 h-4" />, color: 'text-blue-400' },
  { name: 'Kubernetes', icon: <Database className="w-4 h-4" />, color: 'text-blue-600' },
  { name: 'AWS', icon: <Database className="w-4 h-4" />, color: 'text-orange-500' },
  { name: 'Azure', icon: <Database className="w-4 h-4" />, color: 'text-blue-500' },
  { name: 'Google Cloud', icon: <Database className="w-4 h-4" />, color: 'text-red-400' },

  // 🧪 Tools
  { name: 'Git', icon: <Terminal className="w-4 h-4" />, color: 'text-orange-600' },
  { name: 'GitHub', icon: <Terminal className="w-4 h-4" />, color: 'text-gray-900' },
  { name: 'Webpack', icon: <Terminal className="w-4 h-4" />, color: 'text-blue-400' },
  { name: 'Vite', icon: <Terminal className="w-4 h-4" />, color: 'text-purple-500' },

  // 🧩 Other Languages
  { name: 'PHP', icon: <Code className="w-4 h-4" />, color: 'text-indigo-500' },
  { name: 'Ruby', icon: <Code className="w-4 h-4" />, color: 'text-red-600' },
  { name: 'Scala', icon: <Code className="w-4 h-4" />, color: 'text-red-700' },
  { name: 'Perl', icon: <Code className="w-4 h-4" />, color: 'text-blue-700' },
  { name: 'Haskell', icon: <Code className="w-4 h-4" />, color: 'text-purple-700' },
  { name: 'Elixir', icon: <Code className="w-4 h-4" />, color: 'text-purple-800' },
  { name: 'Lua', icon: <Code className="w-4 h-4" />, color: 'text-blue-600' },
];
export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/80 backdrop-blur-md px-4 py-4 flex items-center gap-4 border-b border-white/5">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold uppercase tracking-tight">Profile</h1>
      </div>

      <div className="max-w-md mx-auto px-6 py-8 space-y-8">
        {/* Profile Info */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-app-green to-cyan-500">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
              <img 
                src="https://cdn.phototourl.com/uploads/2026-02-20-5acbea92-51a6-46dd-9d37-eda7dae70e25.png" 
                alt="Profile" 
                className="w-full h-full object-cover opacity-80"
              />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight">Your Name</h2>
            <p className="text-app-green font-bold text-xs uppercase tracking-[0.2em] mt-1">Website Developer</p>
          </div>
        </div>

        {/* Social Links */}
        <div className="grid grid-cols-2 gap-4">
          <a
            href="https://whatsapp.com/channel/0029VbAvDSX0QeahEg4kkE3U"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-6 bg-[#25D366]/5 border border-[#25D366]/10 rounded-3xl group hover:bg-[#25D366]/10 transition-all"
          >
            <MessageCircle className="w-8 h-8 text-[#25D366] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">WhatsApp</span>
          </a>
          <a
            href="https://t.me/+l9ZVxmAF-TU3OTc1"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-6 bg-[#0088cc]/5 border border-[#0088cc]/10 rounded-3xl group hover:bg-[#0088cc]/10 transition-all"
          >
            <Send className="w-8 h-8 text-[#0088cc] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Telegram</span>
          </a>
        </div>

        {/* Skills Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Technical Skills</h3>
            <div className="h-[1px] flex-1 bg-white/5 ml-4" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {SKILLS.map((skill, index) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-4 bg-white/5 border border-white/5 rounded-2xl"
              >
                <div className={skill.color}>{skill.icon}</div>
                <span className="text-xs font-bold uppercase tracking-wide">{skill.name}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* About Section */}
        <div className="p-6 bg-white/5 border border-white/5 rounded-[32px] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-app-green">About Me</h3>
          <p className="text-sm text-white/60 leading-relaxed font-medium">
            I am a passionate website developer with expertise in building premium user interfaces and high-performance web applications. I specialize in modern computer languages and frameworks.
          </p>
        </div>
      </div>
    </div>
  );
};
