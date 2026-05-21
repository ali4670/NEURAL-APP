import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Zap, ChevronRight, Cpu } from 'lucide-react';
import HeroScene from './3D/HeroScene';

interface HeroProps {
  onNavigate: (page: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 lg:p-12 overflow-hidden bg-[#020202] selection:bg-blue-500/30">
      {/* Extreme Radial Gradient Background with Ambient Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] bg-[radial-gradient(circle_at_center,rgba(30,58,138,0.15)_0%,rgba(0,0,0,0)_60%)] z-0" />
        <motion.div 
            animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1],
            }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-20%] right-[-10%] w-[80vw] h-[80vw] rounded-full bg-[conic-gradient(from_0deg_at_50%_50%,rgba(59,130,246,0.1)_0deg,rgba(99,102,241,0.05)_180deg,rgba(59,130,246,0.1)_360deg)] blur-[100px] z-0"
        />
      </div>

      {/* Cinematic 3D Scene */}
      <HeroScene />

      {/* Hero Content */}
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
        <div className="space-y-12">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-500/10 border border-blue-400/30 backdrop-blur-md shadow-[0_0_20px_rgba(59,130,246,0.2)]"
          >
            <Cpu size={14} className="text-blue-400 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-300">Neural Sync Status: Optimal</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} // Custom spring-like easing
            className="text-[100px] md:text-[140px] xl:text-[180px] font-black italic tracking-tighter uppercase leading-[0.75] text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] relative z-10"
          >
            <span className="relative inline-block">
                NEURAL
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-400 to-transparent opacity-20 blur-2xl -z-10" />
            </span> <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 relative inline-block drop-shadow-[0_0_20px_rgba(59,130,246,0.3)]">
              SYNTHESIS
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-gray-300 text-xl md:text-2xl font-medium max-w-2xl leading-relaxed antialiased relative z-10"
          >
            Architecting the future of academic performance. Transform raw data into structured knowledge with our <span className="text-blue-400 font-bold">neural-core</span> precision engines.
          </motion.p>

          <div className="flex flex-col sm:flex-row gap-6 pt-8 relative z-10">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 60px rgba(59,130,246,0.6)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('login')}
              className="px-12 py-6 bg-blue-600/90 backdrop-blur-md text-white border border-blue-400/50 rounded-2xl font-black uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-4 group transition-all"
            >
              Initialize Node
              <Zap size={20} className="transition-transform group-hover:scale-125 group-hover:rotate-12 group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.3)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('signup')}
              className="px-12 py-6 border border-white/10 text-white bg-white/[0.02] rounded-2xl font-black uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-4 transition-all backdrop-blur-[20px]"
            >
              Create Account
              <ChevronRight size={18} />
            </motion.button>
          </div>

          {/* Stats */}
          <div className="flex gap-16 pt-16 border-t border-white/5">
            {[
              { label: 'Neural Accuracy', value: '99.8%' },
              { label: 'Daily Units', value: '1.2k+' },
              { label: 'Uptime', value: '100%' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col">
                <span className="text-3xl font-black italic tracking-tighter text-blue-500">{stat.value}</span>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Isometric visual element placeholder or can leave empty for 3D depth */}
        <div className="hidden lg:block h-[600px] relative pointer-events-none">
            {/* The HeroScene will be visible behind this area */}
        </div>
      </div>

      {/* Interface Decoratives */}
      <div className="absolute bottom-10 left-10 hidden xl:flex items-center gap-4 opacity-20">
         <div className="w-10 h-px bg-white" />
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white">Neural Interface // Security Level 4</span>
      </div>

      {/* About Scroll Link */}
      <motion.button 
        onClick={() => {
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        whileHover={{ opacity: 1, scale: 1.1 }}
        className="absolute bottom-10 right-10 flex flex-col items-center gap-4 group cursor-pointer"
      >
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white">Neural Blueprint</span>
         <div className="w-10 h-px bg-white group-hover:w-20 transition-all" />
      </motion.button>
    </div>
  );
};

export default memo(Hero);
