import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  ArrowLeft, CheckCircle2, XCircle, RefreshCw,
  Trophy, Loader, ChevronRight, Brain, Sparkles, ChevronDown, Layout, Search, X, Clock, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { StudentAnswering } from './AnimatedVisual';
import { generateNeuralPDF } from '../lib/pdfGenerator';
import { useRef } from 'react';

export default function Quizzes({ onNavigate, documentId }: { onNavigate: (p: string, id?: string) => void, documentId?: string }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const printRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);

// ... (existing state)

  const downloadPDF = async () => {
    if (!printRef.current || isExporting || questions.length === 0) return;
    setIsExporting(true);
    try {
      await generateNeuralPDF(printRef.current, {
        title: `NEURAL QUIZ: ${docTitle}`,
        subtitle: 'ACADEMIC MASTERY EVALUATION LOG',
        userName: user?.email || 'GUEST_EXPLORER',
        theme: theme,
        fileName: `Quiz_${docTitle.replace(/\s+/g, '_')}`
      });
    } catch (err) {
      console.error("Quiz Export Error:", err);
      alert("Failed to synthesize quiz report.");
    } finally {
      setIsExporting(false);
    }
  };
  const [docTitle, setDocTitle] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [shortAnswer, setShortAnswer] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [showNav, setShowNav] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    if (documentId) loadQuizData();
    else loadAllDocuments();
  }, [documentId]);

  // Timer logic
  useEffect(() => {
    let interval: any;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      setShowResult(true);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const loadAllDocuments = async () => {
    setLoading(true);
    const { data } = await supabase.from('documents').select('*').order('created_at', { ascending: false });
    if (data) setDocuments(data);
    setLoading(false);
  };

  const loadQuizData = async () => {
    setLoading(true);
    try {
        const { data: doc } = await supabase.from('documents').select('title').eq('id', documentId).single();
        if (doc) setDocTitle(doc.title);

        // Check for existing quizzes first
        const { data: existingQuizzes } = await supabase.from('quizzes').select('*').eq('document_id', documentId).order('created_at', { ascending: false }).limit(1);

        if (existingQuizzes && existingQuizzes.length > 0) {
            setQuestions(existingQuizzes[0].questions);
            setTimeLeft(existingQuizzes[0].questions.length * 60); // 1 minute per question
            setTimerActive(true);
        } else {
            // Fallback to generating from flashcards if no quiz exists
            const { data: flashcards } = await supabase.from('flashcards').select('*').eq('document_id', documentId);
            if (flashcards && flashcards.length > 0) {
                const mcqFormat = flashcards.map((card, i) => {
                    const otherUniqueAnswers = Array.from(new Set(
                        flashcards
                            .filter((_, idx) => idx !== i)
                            .map(c => c.answer.trim())
                    ));
                    const distractors = otherUniqueAnswers.sort(() => 0.5 - Math.random()).slice(0, 3);
                    const options = Array.from(new Set([card.answer.trim(), ...distractors])).sort(() => 0.5 - Math.random());
                    return { ...card, options, type: 'mcq' };
                });
                setQuestions(mcqFormat);
                setTimeLeft(mcqFormat.length * 60);
                setTimerActive(true);
            }
        }
    } catch (e) {
        console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = (option: string) => {
    if (selectedOption || isVerifying) return;
    setSelectedOption(option);
    if (option === questions[currentIndex].answer) setScore(s => s + 1);
  };

  const handleShortAnswerSubmit = async () => {
    if (!shortAnswer.trim() || isVerifying) return;
    setIsVerifying(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'}/api/verify-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questions[currentIndex].question,
          correctAnswer: questions[currentIndex].answer,
          userAnswer: shortAnswer
        })
      });
      const result = await res.json();
      if (result.isCorrect) setScore(s => s + 1);
      setFeedback(result.feedback);
      setSelectedOption('submitted'); // lock the question
    } catch (err) {
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  const awardRewards = async () => {
    if (!user) return;
    const finalScore = Math.round((score / questions.length) * 100);
    if (finalScore >= 50) {
        // Award XP: 10 XP per correct answer
        await supabase.rpc('add_xp', { user_id: user.id, xp_to_add: score * 10 });
        // Award Star if score >= 80%
        if (finalScore >= 80) {
            await supabase.rpc('increment_stars', { user_id: user.id, amount: 1 });
        }
    }
    // Update streak
    await supabase.rpc('update_streak', { user_id: user.id });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShortAnswer('');
      setFeedback(null);
    } else {
      setShowResult(true);
      setTimerActive(false);
      awardRewards();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const jumpToQuestion = (index: number) => {
    setCurrentIndex(index);
    setSelectedOption(null);
    setShowNav(false);
    setShowSearch(false);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { data: doc } = await supabase.from('documents').select('content, title').eq('id', documentId).single();
      if (!doc) return;

      const response = await fetch(`/api/generate-quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            documentContent: doc.content, 
            title: doc.title,
            count: 10,
            existingQuestions: questions.map(q => q.question)
        }),
      });

      const newQuiz = await response.json();
      const { error } = await supabase.from('flashcards').insert(
          newQuiz.map((q: any) => ({ 
              question: q.question, 
              answer: q.answer, 
              document_id: documentId, 
              user_id: user?.id 
          }))
      );

      if (!error) {
        await loadQuizData();
        setCurrentIndex(questions.length);
      }
    } catch (err) {
      console.error("Quiz gen failed", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    if (!searchQuery.trim()) return questions;
    return questions.map((q, i) => ({ ...q, originalIndex: i }))
                    .filter(q => q.question.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [questions, searchQuery]);

  if (loading || isGenerating) return (
      <div className="h-screen flex items-center justify-center relative z-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/10 blur-[150px] animate-pulse-slow pointer-events-none -z-10" />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`p-16 md:p-24 rounded-[5rem] border-2 shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col items-center gap-10 relative overflow-hidden ${
                theme === 'dark' ? 'bg-[#0a0a0a]/60 backdrop-blur-[80px] border-indigo-500/20' : 'bg-white/80 backdrop-blur-3xl border-indigo-100 shadow-xl'
            }`}
          >
            {/* Holographic scanning effect */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50 shadow-[0_0_30px_rgba(99,102,241,1)] animate-scan z-20" />
            
            <StudentAnswering />
            <div className="flex flex-col items-center gap-6 text-center mt-8 relative z-10">
                <div className="relative">
                    <div className="w-24 h-24 border-[4px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin glow-ring" />
                    <Trophy className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400 drop-shadow-[0_0_15px_rgba(129,140,248,0.8)]" size={36} />
                </div>
                <div>
                    <h2 className={`text-4xl md:text-5xl font-black italic uppercase tracking-tighter mb-2 drop-shadow-xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Synthesizing Protocol</h2>
                    <p className={`text-[11px] font-black uppercase tracking-[0.5em] opacity-60 text-center ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>Architecting 10 neural evaluation units</p>
                </div>
            </div>
          </motion.div>
      </div>
  );

  if (!documentId) {
    return (
        <div className={`min-h-screen pt-12 p-6 md:p-12 relative z-10 transition-colors duration-700 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {/* Immersive Background */}
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/10 via-purple-900/5 to-transparent blur-[120px] pointer-events-none -z-10" />
            
            <div className="max-w-6xl mx-auto">
                <motion.button 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => onNavigate('dashboard')} 
                    className={`mb-12 flex items-center gap-3 font-black uppercase text-[10px] tracking-[0.3em] transition-all hover:scale-105 group ${
                        theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-indigo-600'
                    }`}
                >
                    <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-2" /> BACK TO GRID
                </motion.button>
                
                <div className="mb-20">
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-7xl md:text-[130px] font-black italic tracking-tighter uppercase mb-6 leading-[0.8] drop-shadow-2xl"
                    >
                        Neural <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 drop-shadow-[0_0_40px_rgba(99,102,241,0.5)]">Validation</span>
                    </motion.h1>
                    <p className={`opacity-60 font-bold text-sm md:text-lg uppercase tracking-[0.4em] leading-relaxed max-w-2xl ${theme === 'dark' ? 'text-indigo-200' : 'text-indigo-600'}`}>Select a data unit to initialize mastery assessment.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {documents.map((doc, i) => (
                        <motion.button 
                            key={doc.id} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -10, scale: 1.02 }}
                            onClick={() => onNavigate('quizzes', doc.id)} 
                            className={`text-left p-12 border-[3px] rounded-[4rem] transition-all duration-500 group relative overflow-hidden flex flex-col justify-end min-h-[350px] ${
                                theme === 'dark' ? 'bg-[#0a0a0a]/40 backdrop-blur-[60px] border-white/5 hover:border-indigo-500/50 shadow-[0_30px_80px_rgba(0,0,0,0.6)]' : 'bg-white/80 backdrop-blur-3xl border-indigo-100 hover:shadow-2xl hover:border-indigo-300'
                            }`}
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none mix-blend-screen" />
                            
                            <div className="flex justify-between items-start mb-10 relative z-10 w-full">
                                <div className={`p-6 rounded-[2rem] transition-all duration-700 shadow-lg group-hover:scale-110 ${
                                    theme === 'dark' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 group-hover:bg-indigo-500 group-hover:text-white' : 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                                }`}>
                                    <Layout size={32} strokeWidth={2.5} />
                                </div>
                                <div className="w-12 h-12 rounded-full border border-indigo-500/30 bg-indigo-500/10 flex items-center justify-center text-indigo-500 opacity-0 -translate-x-6 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                    <ChevronRight size={24} />
                                </div>
                            </div>
                            
                            <h3 className="font-black italic uppercase tracking-tight text-3xl md:text-4xl line-clamp-2 mb-4 relative z-10 transition-colors duration-500 group-hover:text-indigo-400 drop-shadow-md">{doc.title}</h3>
                            <p className="text-[10px] font-black opacity-40 uppercase tracking-[0.4em] relative z-10 group-hover:opacity-80 transition-opacity duration-500 text-indigo-500">Assessment Module // Unit 0{i+1}</p>
                            
                            <div className={`absolute -bottom-10 -right-10 opacity-[0.02] group-hover:opacity-[0.08] transition-all duration-1000 group-hover:scale-150 rotate-12 pointer-events-none drop-shadow-[0_0_50px_rgba(99,102,241,1)] ${theme === 'dark' ? 'text-indigo-500' : 'text-indigo-600'}`}>
                                <Trophy size={280} strokeWidth={1} />
                            </div>

                            <div className="absolute bottom-0 left-0 w-0 h-2 bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,1)] transition-all duration-1000 group-hover:w-full" />
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
  }

  return (
      <div className={`min-h-screen relative z-10 transition-colors duration-700 flex flex-col items-center p-6 ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
      }`}>
        <div className="w-full max-w-5xl flex flex-col md:flex-row justify-between items-center mb-12 gap-6 mt-12">
          <motion.button 
            whileHover={{ x: -5 }}
            onClick={() => onNavigate('dashboard')} 
            className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest transition opacity-50 hover:opacity-100"
          >
            <ArrowLeft size={16} /> Terminate Session
          </motion.button>

          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-3 px-6 py-3 rounded-full border transition-all ${
              timeLeft < 60 ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse' : 'bg-white/5 border-white/10 text-blue-400'
            }`}>
              <Clock size={16} />
              <span className="font-black tabular-nums tracking-widest text-sm">{formatTime(timeLeft)}</span>
            </div>

            <div className="relative">
                <button 
                    onClick={() => { setShowNav(!showNav); setShowSearch(false); }}
                    className={`flex items-center gap-4 px-8 py-4 border rounded-full transition-all ${
                        theme === 'dark' ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-slate-200 shadow-xl shadow-blue-500/5 hover:border-blue-600/30'
                    }`}
                >
                    <div className="text-center">
                        <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.3em] block mb-1">Active Evaluation</span>
                        <h2 className="font-black italic tracking-tighter uppercase text-sm flex items-center gap-2">
                            {docTitle} <ChevronDown size={14} className={`transition-transform duration-500 ${showNav ? 'rotate-180' : ''}`} />
                        </h2>
                    </div>
                </button>

                <AnimatePresence>
                    {showNav && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className={`absolute top-full left-1/2 -translate-x-1/2 mt-4 w-80 p-6 rounded-[2.5rem] border z-[100] shadow-2xl transition-colors ${
                                theme === 'dark' ? 'bg-[#0D0D0D] border-white/10' : 'bg-white border-slate-200'
                            }`}
                        >
                            <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30 block mb-6 px-2 text-center">Unit Map // {questions.length} Samples</span>
                            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                {questions.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => jumpToQuestion(idx)}
                                        className={`aspect-square rounded-xl text-[10px] font-black transition-all ${
                                            currentIndex === idx 
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                                                : theme === 'dark' ? 'bg-white/5 text-gray-500 hover:bg-white/10' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'
                                        }`}
                                    >
                                        {idx + 1}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <button 
                onClick={() => { setShowSearch(!showSearch); setShowNav(false); }}
                className={`p-4 rounded-full border transition-all ${
                    showSearch ? 'bg-indigo-600 text-white border-indigo-500' : theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'
                }`}
            >
                <Search size={20} />
            </button>
          </div>

          <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGenerate}
              className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30"
          >
            <Sparkles size={16} /> Synthesize +10
          </motion.button>
        </div>

        {/* --- SEARCH OVERLAY --- */}
        <AnimatePresence>
            {showSearch && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-2xl mb-12 relative z-[90]"
                >
                    <div className={`p-4 rounded-[2rem] border shadow-2xl flex items-center gap-4 ${
                        theme === 'dark' ? 'bg-[#0D0D0D] border-white/10' : 'bg-white border-slate-200'
                    }`}>
                        <Search className="text-indigo-600 ml-4" size={20} />
                        <input 
                            autoFocus
                            placeholder="Search examination node..."
                            className="flex-1 bg-transparent border-none outline-none font-bold py-2 text-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button onClick={() => { setSearchQuery(''); setShowSearch(false); }} className="p-2 hover:bg-white/5 rounded-full opacity-40">
                            <X size={20} />
                        </button>
                    </div>

                    {searchQuery && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className={`mt-4 rounded-[2rem] border overflow-hidden max-h-80 overflow-y-auto custom-scrollbar transition-colors ${
                                theme === 'dark' ? 'bg-[#0D0D0D] border-white/10' : 'bg-white border-slate-200'
                            }`}
                        >
                            {filteredQuestions.length > 0 ? filteredQuestions.map((q: any) => (
                                <button 
                                    key={q.id} 
                                    onClick={() => jumpToQuestion(q.originalIndex ?? 0)}
                                    className={`w-full text-left p-6 border-b border-white/5 transition-all flex flex-col gap-1 ${
                                        theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-indigo-50'
                                    }`}
                                >
                                    <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Question { (q.originalIndex ?? 0) + 1 }</span>
                                    <p className="font-bold text-sm line-clamp-1">{q.question}</p>
                                </button>
                            )) : (
                                <div className="p-10 text-center opacity-30 font-black uppercase text-xs">No Nodes Found</div>
                            )}
                        </motion.div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
            {!showResult ? (
                <motion.div 
                    key="quiz"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
                    className="w-full max-w-2xl mt-6 relative"
                >
                {/* Background ambient glow behind form */}
                <div className="absolute inset-0 bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none -z-10 animate-pulse-slow" />
                
                <div className="flex justify-between items-end mb-6 px-4 relative z-10">
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                        <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${theme === 'dark' ? 'text-indigo-300/60' : 'text-slate-400'}`}>Unit Progress</p>
                    </div>
                    <p className="text-lg md:text-xl font-black text-indigo-500 italic tracking-tighter drop-shadow-md">{currentIndex + 1} <span className="opacity-40">//</span> {questions.length}</p>
                </div>
                
                <div className={`w-full h-2 rounded-[1rem] mb-10 overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] border ${theme === 'dark' ? 'bg-[#050505] border-white/5' : 'bg-slate-100 border-slate-200'} relative z-10`}>
                    <motion.div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full shadow-[0_0_20px_rgba(99,102,241,1)] relative overflow-hidden" animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} transition={{ duration: 0.7, ease: "circOut" }}>
                         <div className="absolute inset-0 bg-white/20 rounded-[1rem] animate-pulse blur-[1px]" />
                    </motion.div>
                </div>

                <div className={`rounded-[3rem] p-8 md:p-12 shadow-[0_30px_80px_rgba(0,0,0,0.8)] mb-8 border-2 transition-all relative overflow-hidden ${
                    theme === 'dark' ? 'bg-[#0a0a0a]/60 backdrop-blur-[60px] border-white/5' : 'bg-white/90 backdrop-blur-3xl border-slate-100'
                }`}>
                    <div className="absolute top-0 left-0 w-[200%] h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-scan opacity-30 pointer-events-none" />

                    <div className="flex justify-between items-start mb-8 relative z-10">
                      <span className="px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                        {questions[currentIndex]?.type || 'MCQ'} NODE
                      </span>
                      <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-indigo-500 opacity-60 bg-indigo-500/5 px-3 py-1.5 rounded-full">
                        <Sparkles size={12} className="animate-pulse" /> 10 Points
                      </div>
                    </div>

                    <h3 className={`text-2xl md:text-3xl font-black italic uppercase tracking-tighter mb-12 leading-[1.2] drop-shadow-xl relative z-10 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    {questions[currentIndex]?.question}
                    </h3>

                    <div className="grid grid-cols-1 gap-4 relative z-10">
                    {questions[currentIndex]?.type === 'short' ? (
                      <div className="space-y-6">
                        <textarea
                          value={shortAnswer}
                          onChange={(e) => setShortAnswer(e.target.value)}
                          disabled={!!selectedOption}
                          placeholder="Synthesize your response here..."
                          className={`w-full p-6 rounded-[2rem] border-2 bg-transparent outline-none font-bold text-lg min-h-[150px] transition-all shadow-inner focus:shadow-[0_0_20px_rgba(99,102,241,0.2)] ${
                            theme === 'dark' ? 'border-white/10 focus:border-indigo-500 text-white placeholder:text-white/20' : 'border-slate-200 focus:border-indigo-500 placeholder:text-slate-400'
                          }`}
                        />
                        {!selectedOption && (
                          <button
                            onClick={handleShortAnswerSubmit}
                            disabled={!shortAnswer.trim() || isVerifying}
                            className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-[0.4em] text-[10px] flex items-center justify-center gap-3 hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all disabled:opacity-50 border border-white/20"
                          >
                            {isVerifying ? <Loader className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                            Verify Protocol
                          </button>
                        )}
                        {feedback && (
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-6 rounded-[2rem] border-2 shadow-2xl ${
                              feedback.toLowerCase().includes('correct') ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 'bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.3)]'
                            }`}
                          >
                            <p className="text-base font-bold">{feedback}</p>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      (questions[currentIndex]?.type === 'tf' ? ['True', 'False'] : questions[currentIndex]?.options)?.map((option: string) => {
                          const isCorrect = option === questions[currentIndex].answer;
                          const isSelected = selectedOption === option;

                          let btnStyle = "w-full text-left p-6 md:p-8 rounded-[2rem] border-2 transition-all duration-500 font-bold text-base md:text-lg flex justify-between items-center group/opt relative overflow-hidden ";
                          if (!selectedOption) {
                              btnStyle += theme === 'dark' 
                                  ? "border-white/5 bg-[#151515]/60 hover:border-indigo-500 hover:bg-indigo-500/10 hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]" 
                                  : "border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 hover:shadow-[0_10px_20px_rgba(99,102,241,0.05)]";
                          }
                          else if (isCorrect) btnStyle += "border-emerald-500 bg-emerald-500/20 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]";
                          else if (isSelected && !isCorrect) btnStyle += "border-red-500 bg-red-500/20 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.3)]";
                          else btnStyle += "opacity-20 border-transparent saturate-0";

                          return (
                              <motion.button 
                                  key={option} 
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleChoice(option)} 
                                  disabled={!!selectedOption} 
                                  className={btnStyle}
                              >
                                  <span className="relative z-10">{option}</span>
                                  {selectedOption && isCorrect && <CheckCircle2 size={24} className="relative z-10 filter drop-shadow-[0_0_10px_currentColor]" />}
                                  {isSelected && !isCorrect && <XCircle size={24} className="relative z-10 filter drop-shadow-[0_0_10px_currentColor]" />}
                                  
                                  {/* Hover Glow Effect */}
                                  {!selectedOption && <div className="absolute inset-0 bg-indigo-500/0 group-hover/opt:bg-indigo-500/5 transition-colors duration-500 pointer-events-none z-0" />}
                              </motion.button>
                          );
                      })
                    )}
                    </div>
                </div>

                {selectedOption && (
                    <motion.button 
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={handleNext} 
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6 md:py-8 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[10px] md:text-xs shadow-[0_15px_40px_rgba(99,102,241,0.4)] border border-white/20 hover:shadow-[0_20px_60px_rgba(99,102,241,0.6)] transition-all flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                        <div className="absolute inset-x-0 h-[2px] top-0 bg-white/40 blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity" />
                        {currentIndex < questions.length - 1 ? "Initialize Next Node" : "Execute Score Protocol"} 
                        <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform duration-500" />
                    </motion.button>
                )}
                </motion.div>
            ) : (
                <motion.div 
                    key="result"
                    initial={{ opacity: 0, scale: 0.8, filter: 'blur(20px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                    className="max-w-xl w-full text-center mt-8 md:mt-16 relative z-10"
                >
                {/* Cinematic Background Rings */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-indigo-500/10 animate-ping-slow pointer-events-none -z-10" />

                <div className={`p-10 md:p-16 rounded-[4rem] shadow-[0_40px_80px_rgba(0,0,0,0.8)] border-2 transition-colors relative overflow-hidden ${
                    theme === 'dark' ? 'bg-[#0a0a0a]/80 backdrop-blur-[60px] border-indigo-500/30' : 'bg-white/90 backdrop-blur-3xl border-indigo-100'
                }`}>
                    <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-bl from-indigo-500/20 to-transparent blur-[60px] rounded-full pointer-events-none -z-10" />
                    
                    <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-[0_15px_40px_rgba(99,102,241,0.6)] border border-white/30 relative">
                        <Trophy size={48} className="text-white drop-shadow-xl" />
                    </div>
                    
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-4 drop-shadow-xl">Unit Summary</h2>
                    <div className="text-[80px] md:text-[100px] font-black text-transparent bg-clip-text bg-gradient-to-b from-indigo-400 to-purple-600 mb-4 tracking-tighter drop-shadow-[0_0_30px_rgba(99,102,241,0.4)] leading-none filter" style={{ textShadow: theme === 'dark' ? '0 10px 30px rgba(0,0,0,0.5)' : 'none'}}>
                        {Math.round((score / questions.length) * 100)}%
                    </div>
                    <p className={`font-black uppercase tracking-[0.5em] text-[10px] mb-12 px-4 ${theme === 'dark' ? 'text-indigo-300 opacity-60' : 'text-slate-500'}`}>{score} correct nodes <span className="opacity-30 mx-2">//</span> {questions.length} samples verified</p>

                    <div className="flex flex-col gap-4 relative z-10">
                    <button 
                        onClick={downloadPDF}
                        disabled={isExporting}
                        className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.4em] text-[10px] transition-all shadow-xl flex items-center justify-center gap-3 border-2 group disabled:opacity-50 blur-0 ${
                            theme === 'dark' ? 'bg-transparent border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.1)] hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]' : 'bg-white text-indigo-600 border-indigo-600 hover:bg-indigo-50'
                        }`}
                    >
                        {isExporting ? <Loader className="animate-spin" size={18} /> : <FileText size={18} className="group-hover:scale-110 transition-transform" />}
                        Export High-Res Report
                    </button>
                    <button onClick={() => { setCurrentIndex(0); setScore(0); setShowResult(false); setSelectedOption(null); }} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[10px] hover:shadow-[0_15px_30px_rgba(99,102,241,0.5)] transition-all shadow-xl border border-white/20 group">
                        <RefreshCw size={16} className="inline mr-3 group-hover:rotate-180 transition-transform duration-700"/> Re-initialize Unit
                    </button>
                    <button onClick={() => onNavigate('documents')} className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[10px] transition-all border-2 ${
                        theme === 'dark' ? 'bg-[#151515]/60 border-white/10 text-gray-400 hover:text-white hover:bg-white/5' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}>
                        Return to Vault
                    </button>
                    </div>
                </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* --- COMPACT EXAM PAPER --- */}
        <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
            <div ref={printRef} className="bg-white text-slate-900 leading-tight" style={{ width: '800px', fontFamily: "'Georgia', serif", padding: '10px' }}>
                <div className="mb-6 pb-2 border-b-2 border-slate-900 flex justify-between items-end">
                    <h1 className="text-xl font-black uppercase tracking-tighter text-slate-950" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
                        Neural Evaluation Record
                    </h1>
                    <div className="text-right">
                        <p className="text-[7px] font-black uppercase tracking-widest text-slate-400">Node: {docTitle} // Success: {Math.round((score/questions.length)*100)}%</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                    {questions.map((q, i) => (
                        <div key={i} className="text-[9px] border-b border-slate-50 pb-2" style={{ breakInside: 'avoid' }}>
                            <p className="font-bold text-slate-900 mb-1">{i+1}. {q.question}</p>
                            <p className="text-slate-500 italic">Answer: <span className="text-slate-900 font-bold">{q.answer}</span></p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-2 border-t border-slate-100 opacity-20 text-[6px] font-bold uppercase tracking-[0.5em] text-center">
                    End of Evaluation // Unit: {user?.email}
                </div>
            </div>
        </div>
        
        <style>{`
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.2); border-radius: 10px; }
        `}</style>
      </div>
  );
}
