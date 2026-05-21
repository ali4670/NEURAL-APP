import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BookOpen, LogOut, Sun, Moon, Languages, 
    User, Settings as SettingsIcon, Brain, 
    Star, LayoutDashboard, MessageSquare, 
    Zap, Activity, Shield, ShoppingBag, Sparkles, Users, Menu, X,
    Mic, MicOff
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNeuralVoiceControl } from '../hooks/useNeuralVoiceControl';

interface NavbarProps {
    onNavigate: (page: string, id?: string) => void;
    currentPage: string;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
    const { user, profile, signOut, isAdmin } = useAuth();
    const { theme, toggleTheme, language, toggleLanguage } = useTheme();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { isListening, startListening } = useNeuralVoiceControl({
        onNavigate,
        language
    });

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = async () => {
        await signOut();
        onNavigate('home');
    };

    const translations = {
        en: {
            dashboard: 'Command',
            documents: 'Library',
            chat: 'Neural',
            quizzes: 'Quiz',
            marketplace: 'Market',
            summaryHub: 'Hub',
            social: 'Social',
            admin: 'Admin',
            level: 'LVL',
        },
        ar: {
            dashboard: 'القيادة',
            documents: 'المكتبة',
            chat: 'الدردشة',
            quizzes: 'الاختبارات',
            marketplace: 'المتجر',
            summaryHub: 'المركز',
            social: 'اجتماعي',
            admin: 'الإدارة',
            level: 'مستوى',
        }
    };

    const t = translations[language];

    const navItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'documents', label: t.documents, icon: BookOpen },
        { id: 'chat', label: t.chat, icon: MessageSquare },
        { id: 'quizzes', label: t.quizzes, icon: Brain },
        { id: 'marketplace', label: t.marketplace, icon: ShoppingBag },
        { id: 'summaryHub', label: t.summaryHub, icon: Sparkles },
        { id: 'social', label: t.social, icon: Users },
        ...(isAdmin ? [{ id: 'admin', label: t.admin, icon: Shield }] : []),
    ];

    return (
        <>
            <motion.header
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className={`fixed top-0 left-0 right-0 z-[100] flex justify-center pt-4 px-4 transition-all duration-300 pointer-events-none ${scrolled ? 'pt-2' : 'pt-6'}`}
            >
                <div className={`pointer-events-auto glass-pill px-6 py-3 flex items-center gap-6 max-w-7xl w-full justify-between transition-all duration-300 ${scrolled ? 'scale-[0.98]' : 'scale-100'}`}>
                    
                    {/* Brand */}
                    <div 
                        onClick={() => onNavigate('dashboard')}
                        className="flex items-center gap-3 cursor-pointer group"
                    >
                        <div className="relative w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-blue-500/50 transition-all duration-500">
                            <Zap className="text-white" size={20} fill="white" />
                        </div>
                        <div className="hidden md:flex flex-col">
                            <span className="text-lg font-bold tracking-tight leading-none">Neural<span className="text-blue-500">Study</span></span>
                            <span className="text-[10px] font-medium tracking-widest opacity-50 uppercase">System v1.2</span>
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-full border border-black/5 dark:border-white/5 backdrop-blur-sm">
                        {navItems.map((item) => {
                            const isActive = currentPage === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onNavigate(item.id)}
                                    className={`px-4 py-2 rounded-full flex items-center gap-2 transition-all duration-300 ${
                                        isActive 
                                        ? 'bg-white dark:bg-neural-700 text-blue-600 dark:text-blue-400 shadow-md scale-105 font-bold' 
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <item.icon size={16} />
                                    <span className="text-xs font-medium uppercase tracking-wide">{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Controls & User */}
                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-2 mr-2">
                             <div className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-500/20 flex items-center gap-2">
                                <span className="opacity-70">{t.level} {profile?.level || 1}</span>
                                <div className="w-1 h-1 bg-current rounded-full" />
                                <span>{profile?.xp || 0} XP</span>
                             </div>
                             <div className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20 flex items-center gap-1.5">
                                <Star size={12} fill="currentColor" />
                                <span>{profile?.stars_count || 0}</span>
                             </div>
                        </div>

                        <div className="h-8 w-[1px] bg-slate-200 dark:bg-white/10 hidden md:block" />

                        <button 
                            onClick={startListening} 
                            className={`p-2 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
                            title={language === 'ar' ? 'تحكم صوتي' : 'Voice Control'}
                        >
                            {isListening ? <Mic size={18} /> : <Mic size={18} className="opacity-70" />}
                        </button>

                        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>
                        
                        <button onClick={toggleLanguage} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                            <Languages size={18} />
                        </button>

                        {user ? (
                            <div className="relative group ml-2">
                                <button 
                                    onClick={() => onNavigate('profile')}
                                    className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 p-[2px] shadow-lg hover:scale-105 transition-transform"
                                >
                                    <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-neural-900">
                                        {user.user_metadata?.avatar_url || profile?.avatar_url ? (
                                            <img src={user.user_metadata?.avatar_url || profile?.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs font-bold bg-neural-800 text-white">
                                                {user.email?.[0].toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                </button>
                                <button onClick={handleLogout} className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md hover:bg-red-600 hover:scale-110 transition-all opacity-0 group-hover:opacity-100">
                                    <LogOut size={12} />
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => onNavigate('login')} className="px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
                                Login
                            </button>
                        )}

                        {/* Mobile Toggle */}
                        <button 
                            className="md:hidden p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </motion.header>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 z-[90] bg-white/95 dark:bg-neural-900/95 backdrop-blur-xl pt-32 px-6"
                    >
                        <div className="grid grid-cols-2 gap-4">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        onNavigate(item.id);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all ${
                                        currentPage === item.id 
                                        ? 'bg-blue-500/10 border-blue-500/50 text-blue-500' 
                                        : 'bg-white/5 border-white/10 dark:text-white text-slate-900'
                                    }`}
                                >
                                    <item.icon size={24} />
                                    <span className="text-xs font-bold uppercase tracking-widest">{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
