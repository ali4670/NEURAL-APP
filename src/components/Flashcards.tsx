import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { 
    ArrowLeft, ChevronLeft, ChevronRight, Brain, Plus, Sparkles, 
    Target, Search, X, RotateCcw, Check, ThumbsUp, ThumbsDown, HelpCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import NeuralNetworkBackground from './3D/NeuralNetworkBackground';
import TiltCard from './TiltCard';

export default function Flashcards({ onNavigate, documentId }: { onNavigate: (p: string, id?: string) => void, documentId?: string }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  
  // State
  const [cards, setCards] = useState<any[]>([]);
  const [docTitle, setDocTitle] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [masteryLevel, setMasteryLevel] = useState<Record<string, 'easy' | 'medium' | 'hard'>>({});

  // Keyboard Navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (showSearch) return;
    
    switch(e.code) {
        case 'Space':
        case 'Enter':
            e.preventDefault();
            setIsFlipped(prev => !prev);
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (isFlipped) handleRating('medium'); // Auto-rate if flipping next
            else handleNext();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            handlePrev();
            break;
        case 'Digit1': // Easy
            if (isFlipped) handleRating('easy');
            break;
        case 'Digit2': // Medium
            if (isFlipped) handleRating('medium');
            break;
        case 'Digit3': // Hard
            if (isFlipped) handleRating('hard');
            break;
    }
  }, [isFlipped, currentIndex, cards.length, showSearch]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Data Loading
  useEffect(() => {
    if (documentId) loadDocumentData();
    else loadAllDocuments();
  }, [documentId]);

  const loadAllDocuments = async () => {
    setLoading(true);
    const { data } = await supabase.from('documents').select('*').order('created_at', { ascending: false });
    if (data) setDocuments(data);
    setLoading(false);
  };

  const loadDocumentData = async () => {
    setLoading(true);
    try {
      const { data: doc } = await supabase.from('documents').select('title').eq('id', documentId).single();
      if (doc) setDocTitle(doc.title);

      const { data: flashcards } = await supabase
          .from('flashcards')
          .select('*')
          .eq('document_id', documentId)
          .order('created_at', { ascending: true });

      if (flashcards && flashcards.length > 0) {
        setCards(flashcards);
      } else {
        handleGenerate(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
        setTimeout(() => setCurrentIndex(prev => prev + 1), 200);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
        setTimeout(() => setCurrentIndex(prev => prev - 1), 200);
    }
  };

  const handleRating = (rating: 'easy' | 'medium' | 'hard') => {
      const cardId = cards[currentIndex].id;
      setMasteryLevel(prev => ({ ...prev, [cardId]: rating }));
      
      // XP Logic
      let xpGain = 0;
      if (rating === 'easy') xpGain = 15;
      if (rating === 'medium') xpGain = 10;
      if (rating === 'hard') xpGain = 5;
      
      setSessionXP(prev => prev + xpGain);
      setStreak(prev => prev + 1);
      
      handleNext();
  };

  const handleGenerate = async (isInitial = false) => {
    setIsGenerating(true);
    try {
      const { data: doc } = await supabase.from('documents').select('content, title').eq('id', documentId).single();
      if (!doc) return;

      const response = await fetch(`/api/generate-cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentContent: doc.content,
          title: doc.title,
          count: 10,
          existingQuestions: cards.map(c => c.question)
        })
      });

      const newBatch = await response.json();
      const { error } = await supabase.from('flashcards').insert(
          newBatch.map((c: any) => ({ ...c, document_id: documentId, user_id: user?.id }))
      );

      if (!error) {
        const { data: updated } = await supabase.from('flashcards').select('*').eq('document_id', documentId).order('created_at', { ascending: true });
        if (updated) setCards(updated);
        if (!isInitial) setCurrentIndex(cards.length);
      }
    } catch (err) {
      console.error("Batch generation failed", err);
    } finally {
      setIsGenerating(false);
      setLoading(false);
    }
  };

  const filteredCards = useMemo(() => {
    if (!searchQuery.trim()) return cards;
    return cards.map((c, i) => ({ ...c, originalIndex: i }))
                .filter(c => 
                    c.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    c.answer.toLowerCase().includes(searchQuery.toLowerCase())
                );
  }, [cards, searchQuery]);

  // Loading State
  if (loading || isGenerating) return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-neural-900 text-white">
        <NeuralNetworkBackground theme="dark" />
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 rounded-3xl flex flex-col items-center text-center max-w-md w-full"
        >
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin" />
            <Brain className="absolute inset-0 m-auto text-blue-500 animate-pulse" size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2 tracking-tight">Synthesizing Neural Nodes</h2>
          <p className="text-slate-400 text-sm">Our AI is architecting your study material...</p>
        </motion.div>
      </div>
  );

  // Document Selection Mode
  if (!documentId) {
    return (
        <div className="min-h-screen relative p-6 md:p-12 overflow-x-hidden bg-neural-900 text-white font-sans">
            <NeuralNetworkBackground theme="dark" />
            
            <div className="max-w-6xl mx-auto relative z-10">
                <header className="mb-16">
                    <motion.button 
                        onClick={() => onNavigate('dashboard')} 
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors mb-8"
                    >
                        <ArrowLeft size={14} /> Return to Command
                    </motion.button>
                    
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-7xl font-bold tracking-tight mb-4"
                    >
                        Flashcard <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Decks</span>
                    </motion.h1>
                    <p className="text-slate-400 max-w-xl text-lg">Select a knowledge source to initialize the active recall protocol.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {documents.map((doc, i) => (
                        <TiltCard 
                            key={doc.id}
                            onClick={() => onNavigate('flashcards', doc.id)} 
                            className="glass-card p-8 rounded-3xl group cursor-pointer border-transparent hover:border-blue-500/30 min-h-[200px] flex flex-col justify-between"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                    <Target size={24} />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100 transition-opacity">Ready</span>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">{doc.title}</h3>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Neural Sync Available</p>
                            </div>
                        </TiltCard>
                    ))}
                    
                    {documents.length === 0 && (
                        <div className="col-span-full text-center py-20 border-2 border-dashed border-white/10 rounded-3xl">
                            <p className="text-slate-500 mb-4">No documents found in the neural grid.</p>
                            <button onClick={() => onNavigate('documents')} className="btn-primary bg-white/10 hover:bg-white/20">Upload Data</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
  }

  // Active Flashcard Mode
  return (
      <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden bg-neural-900 text-white font-sans">
        <NeuralNetworkBackground theme="dark" />
        
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20">
            <button onClick={() => onNavigate('documents')} className="p-3 rounded-full hover:bg-white/10 transition-colors">
                <X size={24} className="text-slate-400" />
            </button>
            
            <div className="glass-pill px-6 py-2 flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
                <span className="text-slate-400">{docTitle}</span>
                <div className="h-4 w-px bg-white/10" />
                <span className="text-blue-400">{currentIndex + 1} / {cards.length}</span>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-purple-500/10 rounded-full border border-purple-500/20">
                    <Sparkles size={14} className="text-purple-400" />
                    <span className="text-xs font-bold text-purple-400">{sessionXP} XP</span>
                </div>
                <button onClick={() => setShowSearch(!showSearch)} className="p-3 rounded-full hover:bg-white/10 transition-colors">
                    <Search size={24} className="text-slate-400" />
                </button>
            </div>
        </div>

        {/* Search Overlay */}
        <AnimatePresence>
            {showSearch && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="absolute top-24 left-1/2 -translate-x-1/2 w-full max-w-xl z-50 px-6"
                >
                    <div className="glass-panel rounded-2xl p-2 flex items-center gap-2">
                        <Search className="ml-3 text-slate-400" size={18} />
                        <input 
                            autoFocus
                            placeholder="Search nodes..."
                            className="flex-1 bg-transparent border-none outline-none text-white py-3 font-medium"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {searchQuery && (
                        <div className="mt-2 glass-panel rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                            {filteredCards.map((c: any) => (
                                <button 
                                    key={c.id}
                                    onClick={() => { setCurrentIndex(c.originalIndex); setShowSearch(false); setSearchQuery(''); }}
                                    className="w-full text-left p-4 hover:bg-white/10 border-b border-white/5 last:border-0"
                                >
                                    <p className="text-sm font-bold truncate">{c.question}</p>
                                </button>
                            ))}
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>

        {/* Main Card Area */}
        <div className="w-full max-w-3xl relative perspective-1000 z-10">
            {/* Progress Line */}
            <div className="absolute -top-12 left-0 right-0 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                />
            </div>

            <motion.div 
                className="relative w-full aspect-[4/3] md:aspect-[16/9] cursor-pointer transform-style-3d"
                onClick={() => setIsFlipped(!isFlipped)}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
            >
                {/* FRONT */}
                <div className="absolute inset-0 backface-hidden glass-card rounded-[3rem] p-8 md:p-16 flex flex-col items-center justify-center text-center border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.1)] group hover:border-blue-500/40 transition-colors">
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">
                        Question Node
                    </div>
                    
                    <h2 className="text-2xl md:text-4xl font-bold leading-tight">{cards[currentIndex]?.question}</h2>
                    
                    <div className="absolute bottom-8 text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">
                        Tap or Space to Flip
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute top-1/2 left-8 w-1 h-12 bg-blue-500/20 rounded-full" />
                    <div className="absolute top-1/2 right-8 w-1 h-12 bg-blue-500/20 rounded-full" />
                </div>

                {/* BACK */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 glass-card rounded-[3rem] p-8 md:p-16 flex flex-col items-center justify-center text-center border-purple-500/20 shadow-[0_0_50px_rgba(168,85,247,0.15)] bg-neural-800/90">
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">
                        Answer Node
                    </div>

                    <p className="text-xl md:text-2xl font-medium leading-relaxed text-slate-200">{cards[currentIndex]?.answer}</p>

                    {/* Rating Controls */}
                    <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => handleRating('easy')} className="px-6 py-3 rounded-xl bg-green-500/10 border border-green-500/20 hover:bg-green-500/20 text-green-400 text-xs font-bold uppercase tracking-wider transition-colors">
                            Easy (1)
                        </button>
                        <button onClick={() => handleRating('medium')} className="px-6 py-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 hover:bg-yellow-500/20 text-yellow-400 text-xs font-bold uppercase tracking-wider transition-colors">
                            Medium (2)
                        </button>
                        <button onClick={() => handleRating('hard')} className="px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider transition-colors">
                            Hard (3)
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-8 flex items-center gap-8 z-20">
            <button 
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="p-4 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 transition-all"
            >
                <ChevronLeft size={24} />
            </button>
            
            <button
                onClick={() => handleGenerate(false)}
                className="px-8 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-wider text-xs shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
            >
                <Plus size={16} /> Add Cards
            </button>

            <button 
                onClick={handleNext}
                disabled={currentIndex === cards.length - 1}
                className="p-4 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 transition-all"
            >
                <ChevronRight size={24} />
            </button>
        </div>

        <style>{`
            .perspective-1000 { perspective: 1000px; }
            .transform-style-3d { transform-style: preserve-3d; }
            .backface-hidden { backface-visibility: hidden; }
            .rotate-y-180 { transform: rotateY(180deg); }
        `}</style>
      </div>
  );
}
