import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, MessageSquare, Brain, Trophy, Clock, 
  LayoutDashboard, ArrowRight, Sparkles, Zap, Target, 
  FileText, Search, ChevronRight, Plus, Star, Share2, 
  TreeDeciduous, Users, CloudRain, ShoppingBag, Network, 
  Map, TrendingUp, Award, LayoutGrid
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNeuralAI } from '../hooks/useNeuralAI';
import { supabase } from '../lib/supabase';
import { translations } from '../utils/translations';
import NeuralNetworkBackground from './3D/NeuralNetworkBackground';
import TiltCard from './TiltCard';

interface DashboardProps {
    onNavigate: (page: string, id?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
    const { user, profile } = useAuth();
    const themeCtx = useTheme();
    const theme = themeCtx?.theme || 'dark';
    const language = themeCtx?.language || 'en';
    const [searchQuery, setSearchQuery] = useState('');
    
    const { analyzeProgress, loading: neuralLoading, error: neuralError, feedback: neuralFeedback } = useNeuralAI();

    const langData = (translations as any)?.[language] || translations?.['en'] || {};
    const t = langData?.dashboard || (translations as any)?.['en']?.dashboard || {};
    const [showTour, setShowTour] = useState(false);
    const [studyProfile, setStudyProfile] = useState<any>(null);
    const [stats, setStats] = useState({
        docs: 0, cards: 0, sessions: 0, streak: 0, xp: 0, level: 1, focusScore: 0, stars: 0
    });
    const [heatmap, setHeatmap] = useState<number[]>([]);

    useEffect(() => {
        if (!localStorage.getItem('tour_completed')) setShowTour(true);
    }, []);

    const completeTour = () => {
        setShowTour(false);
        localStorage.setItem('tour_completed', 'true');
    };

    const handleNeuralSync = async () => {
        await analyzeProgress({
            focus: "Dashboard Intelligence Sync",
            metrics: stats,
            user_id: user?.id
        });
    };

    useEffect(() => {
        if (profile) {
            setStats(prev => ({
                ...prev,
                streak: profile.daily_streak || 0,
                xp: profile.xp || 0,
                level: profile.level || 1,
                stars: profile.stars_count || 0
            }));
        }
    }, [profile]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!user || !supabase) return;
            try {
                const { count: docsCount } = await supabase.from('documents').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
                const { count: cardsCount } = await supabase.from('flashcards').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
                const { data: sessions } = await supabase.from('study_sessions').select('*').eq('user_id', user.id);
                
                const sessionCount = sessions?.length || 0;
                const totalMinutes = sessions?.reduce((acc, s) => acc + (s.duration_minutes || 0), 0) || 0;
                const avgFocus = sessionCount > 0 ? Math.min(100, Math.round((totalMinutes / (sessionCount * 25)) * 100)) : 0;

                setStats(prev => ({ ...prev, docs: docsCount || 0, cards: cardsCount || 0, sessions: sessionCount, focusScore: avgFocus }));

                const now = new Date();
                const last14Days = Array.from({ length: 14 }, (_, i) => {
                    const d = new Date();
                    d.setDate(now.getDate() - (13 - i));
                    return d.toISOString().split('T')[0];
                });

                setHeatmap(last14Days.map(dateStr => sessions?.filter(s => s.created_at?.startsWith(dateStr)).length || 0));

                const res = await fetch(`/api/get-study/${user.id}`);
                const data = await res.json();
                if (data && data.system) setStudyProfile(data);
            } catch (e) {
                console.error("Dashboard data fetch error", e);
            }
        };
        fetchDashboardData();
    }, [user]);

    const menuItems = [
        { id: 'public-docs', title: t?.menu?.public?.title || 'Public Grid', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-500/10', desc: t?.menu?.public?.desc || 'Access shared knowledge nodes.' },
        { id: 'themes', title: t?.menu?.themes?.title || 'Environments', icon: CloudRain, color: 'text-purple-500', bg: 'bg-purple-500/10', desc: t?.menu?.themes?.desc || 'Customize study atmosphere.' },
        { id: 'documents', title: t?.menu?.library?.title || 'Library', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-500/10', desc: t?.menu?.library?.desc || 'Manage your documents.' },
        { id: 'chat', title: t?.menu?.chat?.title || 'Chat', icon: MessageSquare, color: 'text-indigo-500', bg: 'bg-indigo-500/10', desc: t?.menu?.chat?.desc || 'Neural Sync Dialogue.' },
        { id: 'flashcards', title: t?.menu?.cards?.title || 'Cards', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10', desc: t?.menu?.cards?.desc || 'Recall Nodes.' },
        { id: 'quizzes', title: t?.menu?.quiz?.title || 'Quiz', icon: Trophy, color: 'text-pink-500', bg: 'bg-pink-500/10', desc: t?.menu?.quiz?.desc || 'Evaluation Protocols.' },
        { id: 'leaderboard', title: t?.menu?.leaderboard?.title || 'Ranks', icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10', desc: t?.menu?.leaderboard?.desc || 'Hall of Fame.' },
        { id: 'marketplace', title: t?.menu?.market?.title || 'Market', icon: ShoppingBag, color: 'text-pink-500', bg: 'bg-pink-500/10', desc: t?.menu?.market?.desc || 'Redeem stars for assets.' },
        { id: 'skill-tree', title: t?.menu?.skills?.title || 'Skill Tree', icon: Network, color: 'text-blue-500', bg: 'bg-blue-500/10', desc: t?.menu?.skills?.desc || 'Visualize cognitive evolution.' },
        { id: 'studyTimeline', title: t?.menu?.roadmap?.title || 'Roadmap', icon: Clock, color: 'text-emerald-500', bg: 'bg-emerald-500/10', desc: t?.menu?.roadmap?.desc || 'Temporal Map.' },
        { id: 'resume', title: t?.menu?.resume?.title || 'CV', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10', desc: t?.menu?.resume?.desc || 'Resume Builder.' },
        { id: 'ai-planner', title: t?.menu?.planner?.title || 'AI Planner', icon: Sparkles, color: 'text-amber-500', bg: 'bg-amber-500/10', desc: t?.menu?.planner?.desc || 'Auto-generate weekly roadmap.' },
        { id: 'pomodoro', title: t?.menu?.focus?.title || 'Focus', icon: Zap, color: 'text-red-500', bg: 'bg-red-500/10', desc: t?.menu?.focus?.desc || 'Focus Core.' }
    ];

    const filteredMenu = menuItems.filter(item => 
        (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.desc || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className={`min-h-screen relative w-full overflow-x-hidden ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            <NeuralNetworkBackground theme={theme} />
            <div className="relative z-20 px-6 py-8 max-w-7xl mx-auto flex flex-col">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
                    <div>
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center gap-3 mb-2"
                        >
                            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                                <LayoutDashboard size={20} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Neural Interface v3.0</span>
                        </motion.div>
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-bold tracking-tight mb-4"
                        >
                            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">{user?.user_metadata?.username || 'Unit_01'}</span>
                        </motion.h1>
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                type="text"
                                placeholder={t?.search || 'Search modules...'}
                                className="w-full py-3 pl-12 pr-4 rounded-xl bg-white/10 border border-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none backdrop-blur-md"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-3xl font-bold text-blue-500">{stats.focusScore}%</div>
                            <div className="text-xs font-bold uppercase tracking-wider opacity-50">Focus Score</div>
                        </div>
                        <div className="w-16 h-16 rounded-full border-4 border-blue-500/20 flex items-center justify-center relative">
                            <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin-slow" />
                            <Brain size={24} className="text-blue-500" />
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                    {[
                        { label: t.stats?.objects || 'Documents', value: stats.docs, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                        { label: t.stats?.cards || 'Cards', value: stats.cards, icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                        { label: t.stats?.stars || 'Stars', value: stats.stars, icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                        { label: t.stats?.streak || 'Streak', value: stats.streak, icon: Target, color: 'text-red-500', bg: 'bg-red-500/10' }
                    ].map((stat, i) => (
                        <TiltCard
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-6 rounded-2xl flex flex-col gap-4"
                            degree={10}
                        >
                            <div className="flex justify-between items-start">
                                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} shadow-lg shadow-black/20`}>
                                    <stat.icon size={20} />
                                </div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold tracking-tight text-white">{stat.value}</div>
                                <div className="text-xs font-medium uppercase tracking-wider opacity-50 text-white/70">{stat.label}</div>
                            </div>
                        </TiltCard>
                    ))}
                </div>

                {/* Main Content Split */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    
                    {/* Left: Progression */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-2 glass-panel p-8 rounded-3xl relative overflow-hidden"
                    >
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-bold mb-1">Neural Growth</h3>
                                <p className="text-sm opacity-50">Level {stats.level} • {stats.xp} XP</p>
                            </div>
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                                <TrendingUp size={24} />
                            </div>
                        </div>

                        <div className="mb-8">
                            <div className="h-4 bg-white/5 rounded-full overflow-hidden mb-2">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stats.xp % 100}%` }}
                                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                                />
                            </div>
                            <div className="flex justify-between text-xs font-bold uppercase tracking-wider opacity-50">
                                <span>Current Level</span>
                                <span>{100 - (stats.xp % 100)} XP to Next</span>
                            </div>
                        </div>

                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider opacity-50 mb-4">Activity Heatmap</div>
                            <div className="grid grid-cols-7 gap-2">
                                {heatmap.map((val, i) => (
                                    <div 
                                        key={i} 
                                        className={`aspect-square rounded-md transition-all ${
                                            val === 0 ? 'bg-white/5' : 
                                            val === 1 ? 'bg-blue-500/40' : 
                                            val === 2 ? 'bg-blue-500/70' : 'bg-blue-500'
                                        }`}
                                        title={`${val} sessions`}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Right: Actions */}
                    <div className="space-y-4">
                        <TiltCard 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-8 rounded-3xl group relative overflow-hidden border border-blue-500/30"
                            degree={8}
                            spotlightColor="rgba(37, 99, 235, 0.2)"
                        >
                            <div className="relative z-10">
                                <div className={`p-3 rounded-xl w-fit mb-4 shadow-lg shadow-black/20 ${neuralLoading ? 'bg-blue-500/20 animate-pulse' : 'bg-blue-500/10 text-blue-500'}`}>
                                    <Sparkles size={24} className={neuralLoading ? 'animate-spin' : ''} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2 text-white">Neural Architect</h3>
                                <p className="text-sm text-white/60 mb-6">Analyze your learning evolution via Neural Webhook.</p>
                                
                                <button 
                                    onClick={handleNeuralSync}
                                    disabled={neuralLoading}
                                    className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                                        neuralLoading 
                                            ? 'bg-blue-500/20 text-blue-300 cursor-not-allowed' 
                                            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                                    }`}
                                >
                                    {neuralLoading ? '🧠 Syncing...' : 'Sync Architect'}
                                </button>

                                {neuralError && (
                                    <p className="text-red-400 mt-4 text-xs font-medium flex items-center gap-1">
                                        <Zap size={12} /> {neuralError}
                                    </p>
                                )}

                                {neuralFeedback && !neuralLoading && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 text-[10px] text-blue-200/70 font-mono"
                                    >
                                        <div className="flex justify-between mb-1">
                                            <span>STATUS: {neuralFeedback.status || 'SYNCED'}</span>
                                            <span>{new Date().toLocaleTimeString()}</span>
                                        </div>
                                        {neuralFeedback.insights && (
                                            <p className="mt-1 line-clamp-2 italic">"{neuralFeedback.insights}"</p>
                                        )}
                                    </motion.div>
                                )}
                            </div>
                        </TiltCard>

                        <TiltCard 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={() => onNavigate('pomodoro')}
                            className="p-8 rounded-3xl group relative overflow-hidden border-red-500/30"
                            degree={8}
                            spotlightColor="rgba(239, 68, 68, 0.2)"
                        >
                            <div className="relative z-10">
                                <div className="p-3 bg-red-500/10 text-red-500 rounded-xl w-fit mb-4 shadow-lg shadow-black/20">
                                    <Zap size={24} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2 text-white">Deep Focus</h3>
                                <p className="text-sm text-white/60 mb-6">Initialize 25m neural synchronization session.</p>
                                <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wide group-hover:gap-4 transition-all">
                                    Start Session <ArrowRight size={16} />
                                </div>
                            </div>
                            <div className="absolute right-0 bottom-0 opacity-10 translate-x-1/4 translate-y-1/4 pointer-events-none">
                                <Zap size={150} />
                            </div>
                        </TiltCard>

                        <TiltCard 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            onClick={() => onNavigate('studyPath')}
                            className="p-6 rounded-3xl"
                            degree={5}
                            spotlightColor="rgba(168, 85, 247, 0.2)"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl shadow-lg shadow-black/20">
                                    <Map size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">Roadmap</h3>
                                    <p className="text-xs text-white/50 uppercase tracking-wider">{studyProfile ? 'Active' : 'Not Set'}</p>
                                </div>
                                <div className="ml-auto p-2 rounded-full bg-white/5 opacity-0 group-hover:opacity-100 transition-all">
                                    <ChevronRight size={18} className="text-white/70" />
                                </div>
                            </div>
                        </TiltCard>
                    </div>
                </div>

                {/* Modules Grid */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <LayoutGrid size={24} className="text-blue-500" />
                        Neural Modules
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMenu.map((item, i) => (
                            <TiltCard
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => onNavigate(item.id)}
                                className="p-6 rounded-2xl group border border-white/5"
                                degree={15}
                                spotlightColor={item.color.replace('text-', 'rgba(').replace('500', ', 0.2)')}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl ${item.bg} ${item.color} shadow-lg shadow-black/10`}>
                                        <item.icon size={24} />
                                    </div>
                                    <div className="p-2 rounded-full bg-white/5 opacity-0 group-hover:opacity-100 transition-all group-hover:bg-white/10">
                                        <ArrowRight size={18} className="text-white/70" />
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-white group-hover:text-blue-400 transition-colors">{item.title}</h3>
                                <p className="text-sm text-white/50 leading-relaxed line-clamp-2">{item.desc}</p>
                            </TiltCard>
                        ))}
                    </div>
                </div>

            </div>

            {/* Tour Modal */}
            {showTour && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
                    <div className="bg-neural-900 border border-white/10 p-8 rounded-3xl max-w-md w-full">
                        <div className="flex justify-center mb-6">
                            <div className="p-4 bg-blue-500/10 rounded-full text-blue-500">
                                <Sparkles size={32} />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-center mb-4">Welcome to NeuralStudy</h2>
                        <p className="text-center text-slate-400 mb-8">
                            Your cognitive enhancement platform is ready. Upload documents, generate quizzes, and track your focus.
                        </p>
                        <button 
                            onClick={completeTour}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all"
                        >
                            Initialize
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
