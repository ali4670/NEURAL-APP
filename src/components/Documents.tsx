import { useState, useEffect, ChangeEvent } from 'react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import Spline from '@splinetool/react-spline';
import { FileText, Search, ArrowLeft, Loader, Plus, Trash2, FileUp, Brain, CreditCard, MessageSquare, BookOpen, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { translations } from '../utils/translations';
import { StudentLibrarian } from './AnimatedVisual';
import { parseFile } from '../lib/fileParser';
import { CheckCircle2 } from 'lucide-react';

export default function Documents({ onNavigate }: { onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();
  const { theme, language } = useTheme();
  // Using a less strict type assertion or fallback for translation access to suppress error
  const t = (translations as any)[language]?.library || translations['en'].library;
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSplineLoaded, setIsSplineLoaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isSummary, setIsSummary] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchDocs(); }, [user]);

  const fetchDocs = async () => {
    if (!supabase || !user) return;
    try {
      setLoading(true);
      // Logic: Show user's own docs OR public documents that are APPROVED summaries
      // Or just standard public docs.
      // Filter handled by RLS mostly, but we can refine here.
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      if (data) setDocs(data);
    } catch (err: any) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(20);
    try {
      const res = await parseFile(file);
      setUploadProgress(80);
      setTitle(file.name);
      setContent(res.content);
      setUploadProgress(100);
    } catch (err: any) { 
        alert(err.message); 
        setUploadProgress(0);
    }
    setUploading(false);
  };

  const saveToDB = async () => {
    if (!supabase) return;
    setUploading(true);
    try {
        const { data, error } = await supabase.from('documents').insert([{
            user_id: user?.id, 
            title, 
            content, 
            file_type: title.split('.').pop(), 
            is_public: isSummary ? true : isPublic,
            is_summary: isSummary,
            summary_status: isSummary ? 'pending' : 'approved'
        }]).select().single();
        
        if (error) throw error;

        if (data) { 
            setDocs([data, ...docs]); 
            setTitle(''); 
            setContent(''); 
            setIsPublic(false);
            setIsSummary(false);
            setSuccessMsg(isSummary ? "Summary submitted for review." : "Document committed.");
            setTimeout(() => setSuccessMsg(null), 3000);
            
            // Indexing
            try {
                await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'}/api/index-document`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ documentId: data.id, content: data.content, userId: user?.id }),
                });
            } catch (err) { console.error("Indexing failed", err); }
        }
    } catch (err: any) {
        alert(err.message);
    } finally {
        setUploading(false);
    }
  };

  const generateCards = async (doc: any) => {
    if (!supabase) return;
    try {
      const response = await fetch(`/api/generate-cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentContent: doc.content, title: doc.title, documentId: doc.id }),
      });
      if (!response.ok) throw new Error('Failed');
      const aiCards = await response.json();
      await supabase.from('flashcards').insert(aiCards.map((c: any) => ({
        ...c, user_id: user?.id, document_id: doc.id, difficulty: 'easy'
      })));
      setSuccessMsg(`Generated ${aiCards.length} cards.`);
      setTimeout(() => setSuccessMsg(null), 3000);
      onNavigate('flashcards', doc.id);
    } catch (err) { alert("Generation error"); }
  };

  const generateNeuralSummary = async (doc: any) => {
    if (!supabase) return;
    try {
      const response = await fetch(`/api/generate-neural-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentContent: doc.content, title: doc.title, documentId: doc.id, userId: user?.id }),
      });
      if (!response.ok) throw new Error('AI Error');
      const data = await response.json();
      await supabase.from('neural_summaries').insert([{
          user_id: user?.id,
          document_id: doc.id,
          title: `Neural Summary: ${doc.title}`,
          summary_text: data.summary,
          quiz_data: data.quiz,
          exam_data: data.exam
      }]);
      setSuccessMsg(`Analysis complete.`);
      setTimeout(() => setSuccessMsg(null), 3000);
      onNavigate('neuralSummary', doc.id);
    } catch (err: any) { alert(`Error: ${err.message}`); }
  };

  const filtered = docs.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));

  return (
      <div className={`min-h-[calc(100vh-64px)] transition-colors duration-700 relative z-10 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
        
        {/* SPLINE BACKGROUND */}
        <div className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${isSplineLoaded ? 'opacity-100' : 'opacity-0'}`}>
            <Spline 
                scene="https://prod.spline.design/V3ThBShUn81Kjp-s/scene.splinecode" 
                onLoad={() => setIsSplineLoaded(true)}
            />
        </div>

        {/* LOADING OVERLAY FOR SPLINE */}
        <AnimatePresence>
            {!isSplineLoaded && (
                <motion.div 
                    initial={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 bg-[#020202] flex flex-col items-center justify-center gap-6"
                >
                    <div className="relative w-24 h-24">
                        <motion.div 
                            animate={{ rotate: 360 }} 
                            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                            className="absolute inset-0 border-4 border-blue-500/20 border-t-blue-500 rounded-full"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen size={24} className="text-blue-400 animate-pulse" />
                        </div>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.6em] text-blue-400">Library Sync</span>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Deep space background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-blue-600/5 via-indigo-600/2 to-transparent blur-[150px] pointer-events-none -z-10 opacity-50" />

        <nav className={`sticky top-0 z-[40] border-b p-6 flex flex-col md:flex-row justify-between items-center gap-6 transition-all duration-700 ${
            theme === 'dark' ? 'bg-[#0a0a0a]/80 border-white/5 backdrop-blur-[60px] shadow-[0_20px_40px_rgba(0,0,0,0.5)]' : 'bg-white/90 border-blue-100 backdrop-blur-3xl shadow-xl'
        }`}>
          <div className="flex items-center gap-4">
            <motion.button whileHover={{ scale: 1.1, rotate: -5 }} whileTap={{ scale: 0.9 }} onClick={() => onNavigate('dashboard')} className={`p-4 rounded-[1.5rem] transition-all shadow-[0_0_20px_rgba(0,0,0,0.1)] ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'}`}>
                <ArrowLeft className={language === 'ar' ? 'rotate-180' : ''} size={20} />
            </motion.button>
            <h1 className="font-black italic tracking-tighter uppercase text-3xl drop-shadow-md">Data Vault</h1>
          </div>
          <div className="relative w-full md:w-96 group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 rounded-full" />
            <Search className={`absolute ${language === 'ar' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 transition-transform duration-500 group-focus-within:scale-125 group-focus-within:text-blue-400 drop-shadow-md z-10 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`} size={18} />
            <input 
                placeholder="Search Data Nodes..." 
                className={`w-full py-4 ${language === 'ar' ? 'pr-14 pl-6' : 'pl-14 pr-6'} rounded-full text-sm font-bold uppercase tracking-[0.2em] focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-500 relative z-10 ${
                    theme === 'dark' 
                    ? 'bg-[#151515]/90 border border-white/10 text-white focus:bg-[#1a1a1a] shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] placeholder:text-white/20' 
                    : 'bg-white border-slate-200 shadow-inner placeholder:text-slate-300'
                }`} 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
          <AnimatePresence>
            {successMsg && (
                <motion.div initial={{ opacity: 0, y: -100, x: '-50%' }} animate={{ opacity: 1, y: 20, x: '-50%' }} exit={{ opacity: 0, y: -100, x: '-50%' }} className="fixed top-20 left-1/2 z-[100] bg-green-600 text-white px-8 py-4 rounded-full font-black uppercase text-[10px] tracking-widest shadow-2xl flex items-center gap-3">
                    <CheckCircle2 size={16} /> {successMsg}
                </motion.div>
            )}
          </AnimatePresence>

          <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`lg:col-span-4 p-10 rounded-[4rem] border-2 h-fit mb-12 lg:mb-0 lg:sticky lg:top-32 transition-all relative overflow-hidden group ${theme === 'dark' ? 'bg-[#0a0a0a]/40 backdrop-blur-[60px] border-white/5 hover:border-blue-500/30 shadow-[0_30px_80px_rgba(0,0,0,0.6)]' : 'bg-white/80 backdrop-blur-3xl border-blue-100 hover:border-blue-300 shadow-2xl'}`}>
            <div className={`absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 z-0 pointer-events-none mix-blend-screen`} />
            
            <div className="flex items-center gap-4 mb-10 relative z-10">
                <div className="w-14 h-14 rounded-[1.5rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.6)]">
                    <FileUp size={24} className="text-white drop-shadow-md" />
                </div>
                <h2 className="font-black italic uppercase tracking-tighter text-3xl drop-shadow-md">{t.upload}</h2>
            </div>
            
            <label className={`border-2 border-dashed rounded-[3rem] h-64 flex flex-col items-center justify-center cursor-pointer transition-all duration-500 group/upload relative overflow-hidden z-10 ${theme === 'dark' ? 'border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5' : 'border-blue-200 bg-blue-50/30 hover:bg-blue-100/50 hover:border-blue-500/50'}`}>
              <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent opacity-0 group-hover/upload:opacity-100 transition-opacity duration-500" />
              {uploading ? (
                <div className="flex flex-col items-center gap-6 w-full px-12 relative z-10">
                    <Loader className="animate-spin text-blue-500 filter drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]" size={40} />
                    <div className="w-full bg-[#0a0a0a] rounded-full overflow-hidden p-1 border border-white/10">
                        <motion.div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full w-full relative" animate={{ width: `${uploadProgress}%` }}>
                             <div className="absolute inset-0 bg-white/30 rounded-full animate-pulse blur-[2px]" />
                        </motion.div>
                    </div>
                </div>
              ) : (
                <div className="relative z-10 flex flex-col items-center">
                    <div className="p-6 bg-blue-600/20 rounded-[2rem] mb-6 shadow-[0_0_30px_rgba(59,130,246,0.3)] group-hover/upload:scale-110 group-hover/upload:bg-blue-600 transition-all duration-500">
                        <Plus className="text-blue-500 group-hover/upload:text-white transition-colors" size={36}/>
                    </div>
                    <p className="text-[11px] font-black uppercase tracking-[0.4em] opacity-40">Drop node sequence here</p>
                </div>
              )}
              <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt" />
            </label>

            <AnimatePresence>
                {content && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-10 space-y-8 overflow-hidden relative z-10">
                        <div className="space-y-3">
                            <label className={`text-[10px] font-black uppercase tracking-[0.4em] opacity-50 block ml-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Node Designation</label>
                            <input className={`w-full p-6 rounded-[2.5rem] text-sm font-bold uppercase tracking-widest outline-none border-2 transition-all duration-300 shadow-inner ${theme === 'dark' ? 'bg-[#151515]/90 border-white/10 text-white focus:border-blue-500 focus:bg-[#1a1a1a] shadow-[inset_0_2px_15px_rgba(0,0,0,0.5)]' : 'bg-white border-slate-200 text-slate-900 focus:border-blue-600'}`} value={title} onChange={e => setTitle(e.target.value)} />
                        </div>

                        {/* Summary Toggle */}
                        <div className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 hover:shadow-xl ${isSummary ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_40px_rgba(168,85,247,0.3)]' : theme === 'dark' ? 'bg-[#151515]/80 border-white/5 hover:border-white/20' : 'bg-slate-50 border-slate-200'}`}>
                            <label className="flex items-center justify-between cursor-pointer group" onClick={() => setIsSummary(!isSummary)}>
                                <div className="flex items-center gap-5">
                                    <div className={`w-14 h-14 rounded-[2rem] flex items-center justify-center transition-all duration-500 ${isSummary ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-[0_0_30px_rgba(168,85,247,0.6)] scale-110' : 'bg-[#2a2a2a] text-slate-500 group-hover:bg-[#333]'}`}>
                                        <BookOpen size={24} />
                                    </div>
                                    <div>
                                        <p className={`text-sm font-black uppercase tracking-tight mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.isSummary}</p>
                                        <p className="text-[9px] font-bold opacity-40 uppercase tracking-[0.3em]">{language === 'ar' ? 'إرسال إلى مكتبة الزملاء' : 'Submit for Peer Library'}</p>
                                    </div>
                                </div>
                                <div className={`w-16 h-8 rounded-full relative transition-all duration-500 border ${isSummary ? 'bg-purple-600 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.8)]' : 'bg-[#222] border-white/10'}`}>
                                    <motion.div animate={{ x: isSummary ? 32 : 4 }} className={`absolute top-1 left-0 w-6 h-6 rounded-full shadow-md transition-colors duration-500 ${isSummary ? 'bg-white' : 'bg-slate-500'}`} />
                                </div>
                            </label>
                        </div>

                        {!isSummary && (
                            <div className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 hover:shadow-xl ${isPublic ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)]' : theme === 'dark' ? 'bg-[#151515]/80 border-white/5 hover:border-white/20' : 'bg-slate-50 border-slate-200'}`}>
                                <label className="flex items-center justify-between cursor-pointer group" onClick={() => setIsPublic(!isPublic)}>
                                    <div className="flex items-center gap-5">
                                        <div className={`w-14 h-14 rounded-[2rem] flex items-center justify-center transition-all duration-500 ${isPublic ? 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-[0_0_30px_rgba(16,185,129,0.6)] scale-110' : 'bg-[#2a2a2a] text-slate-500 group-hover:bg-[#333]'}`}>
                                            <Users size={24} />
                                        </div>
                                        <div>
                                            <p className={`text-sm font-black uppercase tracking-tight mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.isPublic}</p>
                                            <p className="text-[9px] font-bold opacity-40 uppercase tracking-[0.3em]">{language === 'ar' ? 'مشاركة مع الجميع' : 'Share with everyone'}</p>
                                        </div>
                                    </div>
                                    <div className={`w-16 h-8 rounded-full relative transition-all duration-500 border ${isPublic ? 'bg-emerald-500 border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.8)]' : 'bg-[#222] border-white/10'}`}>
                                        <motion.div animate={{ x: isPublic ? 32 : 4 }} className={`absolute top-1 left-0 w-6 h-6 rounded-full shadow-md transition-colors duration-500 ${isPublic ? 'bg-white' : 'bg-slate-500'}`} />
                                    </div>
                                </label>
                            </div>
                        )}

                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={saveToDB} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[11px] shadow-[0_15px_40px_rgba(59,130,246,0.4)] border border-white/20 hover:shadow-[0_20px_60px_rgba(59,130,246,0.6)] transition-all">
                            {isSummary ? t.submitSummary : t.commit}
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>
          </motion.aside>

          <section className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    <div className="col-span-full py-20 flex flex-col items-center">
                        <StudentLibrarian />
                        <Loader className="animate-spin text-blue-600 mt-6" size={32} />
                    </div>
                ) : filtered.length > 0 ? (
                    <AnimatePresence>
                        {filtered.map((doc, i) => (
                        <motion.div key={doc.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`p-10 rounded-[4rem] border-2 transition-all duration-500 group relative overflow-hidden ${theme === 'dark' ? 'bg-[#0a0a0a]/40 backdrop-blur-[60px] border-white/5 hover:border-blue-500/40 shadow-[0_20px_60px_rgba(0,0,0,0.5)]' : 'bg-white/80 backdrop-blur-3xl border-slate-100 hover:border-blue-300 shadow-xl'}`}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${doc.is_summary ? 'from-purple-600/10' : 'from-blue-600/10'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 z-0 pointer-events-none mix-blend-screen`} />

                        <div className="flex justify-between mb-10 relative z-10">
                            <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center transition-all duration-700 shadow-lg group-hover:scale-110 group-hover:shadow-[0_0_30px_currentColor] ${theme === 'dark' ? (doc.is_summary ? 'bg-purple-500/10 text-purple-400 group-hover:bg-purple-500 group-hover:text-white' : 'bg-blue-600/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white') : (doc.is_summary ? 'bg-purple-100 text-purple-600' : 'bg-blue-50 text-blue-600')}`}>
                                {doc.is_summary ? <BookOpen size={28} /> : <FileText size={28} />}
                            </div>
                            <div className="flex items-center gap-3">
                                {doc.is_summary && (
                                    <span className={`text-[9px] font-black uppercase px-4 py-2 rounded-full border-2 tracking-[0.2em] backdrop-blur-md ${doc.summary_status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-amber-500/10 text-amber-500 border-amber-500/30'}`}>
                                        {doc.summary_status}
                                    </span>
                                )}
                                <motion.button whileHover={{ scale: 1.2, color: '#ef4444' }} onClick={async () => { if(confirm('Delete?')) { await supabase?.from('documents').delete().eq('id', doc.id); fetchDocs(); }}} className="w-10 h-10 rounded-full flex items-center justify-center bg-[#1a1a1a] text-slate-500 hover:bg-red-500/20 hover:text-red-500 transition-colors"><Trash2 size={18} /></motion.button>
                            </div>
                        </div>

                        {/* High-tech background geometry */}
                        <div className={`absolute -bottom-16 -right-16 opacity-[0.02] group-hover:opacity-[0.05] transition-all duration-1000 rotate-12 group-hover:scale-[1.8] pointer-events-none z-0 ${doc.is_summary ? 'text-purple-500' : 'text-blue-500'}`}>
                            {doc.is_summary ? <BookOpen size={250} strokeWidth={1} /> : <FileText size={250} strokeWidth={1} />}
                        </div>

                        <h3 className={`font-black italic uppercase text-4xl leading-tight line-clamp-2 mb-4 relative z-10 drop-shadow-md transition-colors ${doc.is_summary ? 'group-hover:text-purple-400' : 'group-hover:text-blue-400'} ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{doc.title}</h3>
                        <p className={`text-[11px] font-black uppercase tracking-[0.4em] opacity-30 mb-12 relative z-10 ${theme === 'dark' ? 'text-white' : 'text-slate-600'}`}>{doc.is_summary ? 'Summary Node' : 'Data Node'} // 0x{i.toString(16).toUpperCase()}</p>
                        
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
                            {[
                                { action: () => onNavigate('reader', doc.id), icon: BookOpen, label: t.read, color: 'emerald', hex: '#10b981' },
                                { action: () => onNavigate('chat', doc.id), icon: MessageSquare, label: t.chat, color: 'blue', hex: '#3b82f6' },
                                { action: () => generateCards(doc), icon: CreditCard, label: t.cards, color: 'indigo', hex: '#6366f1' },
                                { action: () => onNavigate('quizzes', doc.id), icon: Brain, label: t.quiz, color: 'purple', hex: '#a855f7' },
                                { action: () => generateNeuralSummary(doc), icon: Sparkles, label: t.auto, color: 'amber', hex: '#f59e0b' }
                            ].map((btn, idx) => (
                                <button key={idx} onClick={btn.action} className="p-5 rounded-[2rem] transition-all flex flex-col items-center justify-center gap-3 border border-white/5 bg-[#1a1a1a]/50 hover:bg-white/10 group/btn relative overflow-hidden" style={{ '--hover-color': btn.hex } as any}>
                                    <div className="absolute inset-0 opacity-0 group-hover/btn:opacity-20 transition-opacity duration-300" style={{ backgroundColor: btn.hex }} />
                                    <btn.icon size={22} className="opacity-50 group-hover/btn:opacity-100 transition-all duration-300" style={{ color: btn.hex, filter: `drop-shadow(0 0 10px ${btn.hex})` }} />
                                    <span className="text-[9px] font-black uppercase tracking-widest opacity-50 group-hover/btn:opacity-100 transition-opacity duration-300" style={{ color: btn.hex }}>{btn.label}</span>
                                </button>
                            ))}
                        </div>
                        {/* Neon Bottom Line */}
                        <div className={`absolute bottom-0 left-0 w-0 h-1.5 transition-all duration-1000 group-hover:w-full ${doc.is_summary ? 'bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,1)]' : 'bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,1)]'}`} />
                        </motion.div>
                        ))}
                    </AnimatePresence>
                ) : (
                    <div className="col-span-full py-24 text-center">
                      <StudentLibrarian />
                      <h3 className={`text-3xl font-black italic uppercase tracking-tighter opacity-40 mt-8 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.empty}</h3>
                    </div>
                )}
            </div>
          </section>
        </main>
      </div>
  );
}
