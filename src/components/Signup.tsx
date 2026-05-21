import { useState, FormEvent, memo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Sparkles, Zap, Lock, Mail, User, Terminal, CheckCircle2, Cpu, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import WalkingStudent from './3D/WalkingStudent';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '../contexts/ThemeContext';
import { Phone } from 'lucide-react';

interface SignupProps {
  onToggleMode: () => void;
}

const Signup = ({ onToggleMode }: SignupProps) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { theme } = useTheme();
  const { signUp } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords mismatch detected.');
      return;
    }

    setLoading(true);
    
    try {
        const { error: signUpError } = await signUp(email, password, username, phone);
        if (signUpError) {
          setError(signUpError.message || 'REGISTRATION_CORE_FAILED');
          setLoading(false);
        } else {
          setSuccess(true);
          setLoading(false);
        }
    } catch (err: any) {
        setError(err.message || 'CRITICAL_REG_FAILURE');
        setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 overflow-hidden transition-colors duration-1000 relative ${
        theme === 'dark' ? 'bg-[#020202] text-white' : 'bg-[#F8FAFC] text-slate-900'
      }`}>
        {/* Massive Expansion Rings */}
        <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 5, opacity: 0 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] rounded-full border border-emerald-500/50"
        />
        <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 6, opacity: 0 }}
            transition={{ duration: 2.5, ease: "easeOut", delay: 0.2 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] rounded-full border border-indigo-500/50"
        />

        <motion.div 
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: 'spring', bounce: 0.5 }}
          className="relative z-10 w-full max-w-2xl text-center flex flex-col items-center"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.3 }}
            className="w-40 h-40 bg-gradient-to-br from-emerald-400 to-indigo-600 rounded-full flex items-center justify-center mb-12 shadow-[0_0_100px_rgba(16,185,129,0.8)] border-4 border-white/20 relative"
          >
            <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20" />
            <CheckCircle2 className="w-20 h-20 text-white drop-shadow-lg" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-6xl md:text-8xl font-black mb-6 tracking-tighter italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]"
          >
              Unit Registered
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-gray-400 mb-16 font-bold uppercase text-[12px] tracking-[0.5em] relative"
          >
              <span className="absolute -left-10 top-1/2 w-8 h-px bg-emerald-500/50" />
              MISSION ACCESS GRANTED. PROCEED TO COMMAND CENTER.
              <span className="absolute -right-10 top-1/2 w-8 h-px bg-emerald-500/50" />
          </motion.p>
          
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
            whileHover={{ scale: 1.05, boxShadow: "0 0 60px rgba(16,185,129,0.6)" }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onToggleMode}
            className="px-16 py-8 bg-emerald-500/20 border border-emerald-400/50 backdrop-blur-md text-white rounded-2xl font-black uppercase tracking-[0.4em] text-sm transition-all flex items-center gap-4 group"
          >
            Launch System Interface <Zap className="group-hover:translate-x-2 transition-transform" />
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-1000 flex items-center justify-center p-6 relative overflow-hidden font-sans ${
        theme === 'dark' ? 'bg-[#020202] text-white' : 'bg-[#F8FAFC] text-slate-900'
    }`}>
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-[#020202]">
        <div className={`absolute top-0 left-0 w-full h-full opacity-10 ${
            theme === 'dark' ? 'invert-0' : 'invert'
        }`} style={{ backgroundImage: 'radial-gradient(circle at center, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        {/* Creation/Evolution Orbs */}
        <motion.div 
            animate={{ 
                rotate: 270,
                scale: [1, 1.2, 1],
            }}
            transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-30%] right-[-20%] w-[90vw] h-[90vw] rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,rgba(79,70,229,0.15)_0deg,rgba(16,185,129,0.05)_180deg,rgba(79,70,229,0.15)_360deg)] blur-[120px]"
        />
        <motion.div 
            animate={{ 
                rotate: -270,
                scale: [1, 1.1, 1],
            }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-[-20%] left-[-20%] w-[70vw] h-[70vw] rounded-full bg-[conic-gradient(from_0deg_at_50%_50%,rgba(16,185,129,0.15)_0deg,rgba(79,70,229,0.05)_180deg,rgba(16,185,129,0.15)_360deg)] blur-[120px]"
        />
        
        {/* Evolution Line */}
        <div className="absolute top-0 left-[20%] w-px h-full bg-gradient-to-b from-transparent via-emerald-500/50 to-transparent" />
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
        
        {/* Left Side: 3D Visual & Info */}
        <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden lg:block space-y-12"
        >
            <div className="inline-flex items-center gap-3 px-6 py-3 border border-indigo-500/20 bg-indigo-500/10 rounded-full text-indigo-500">
                <Cpu size={16} className="animate-spin-slow" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Neural Enrollment Protocol v1.2</span>
            </div>

            <h1 className="text-8xl xl:text-100px font-black italic tracking-tighter uppercase leading-[0.8] text-white">
                BEGIN <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-400">
                    EVOLUTION
                </span>
            </h1>

            <p className="text-gray-400 text-lg font-bold max-w-sm uppercase tracking-widest leading-loose">
                Initialize your unit DNA and join the neural collective.
            </p>
        </motion.div>

        {/* Right Side: Signup Form */}
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center lg:justify-end mt-8 lg:mt-0"
        >
            <div className="w-full max-w-md backdrop-blur-[60px] border border-white/10 bg-[#0a0a0a]/40 rounded-[3.5rem] p-10 md:p-14 shadow-[0_30px_100px_rgba(0,0,0,0.8)] relative overflow-hidden group">
                {/* Holographic Top Border */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50" />
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
                
                <div className="flex flex-col items-center mb-10 relative z-10">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-3xl flex items-center justify-center mb-6 shadow-[0_0_60px_rgba(79,70,229,0.5)] border border-white/20">
                        <Sparkles className="text-white drop-shadow-lg" size={40} />
                    </div>
                    <h2 className="text-4xl font-black italic uppercase tracking-tight text-white drop-shadow-md">Unit Init</h2>
                    <p className="text-indigo-400/80 font-bold text-[10px] uppercase tracking-[0.5em] mt-2">Neural Registration</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    <div className="space-y-5">
                        <div className="relative group/input">
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="w-full bg-transparent border-b-2 border-white/10 px-4 py-2 text-white outline-none focus:border-indigo-500 transition-all font-medium placeholder:text-transparent peer"
                                placeholder="IDENT_NAME"
                                id="username"
                            />
                            <label htmlFor="username" className="absolute left-4 top-2 text-gray-500 text-sm font-bold tracking-widest uppercase transition-all peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-indigo-400 peer-valid:-top-4 peer-valid:text-[10px] peer-valid:text-indigo-400 pointer-events-none">
                                Ident Name
                            </label>
                            <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-indigo-500 transition-all duration-300 peer-focus:w-full hidden peer-focus:block" />
                        </div>
                        <div className="relative group/input">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-transparent border-b-2 border-white/10 px-4 py-2 text-white outline-none focus:border-indigo-500 transition-all font-medium placeholder:text-transparent peer"
                                placeholder="IDENT_MAIL"
                                id="email_reg"
                            />
                            <label htmlFor="email_reg" className="absolute left-4 top-2 text-gray-500 text-sm font-bold tracking-widest uppercase transition-all peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-indigo-400 peer-valid:-top-4 peer-valid:text-[10px] peer-valid:text-indigo-400 pointer-events-none">
                                Ident Mail
                            </label>
                            <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-indigo-500 transition-all duration-300 peer-focus:w-full hidden peer-focus:block" />
                        </div>
                        <div className="relative group/input">
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full bg-transparent border-b-2 border-white/10 px-4 py-2 text-white outline-none focus:border-indigo-500 transition-all font-medium placeholder:text-transparent peer"
                                placeholder="IDENT_PHONE"
                                id="phone"
                            />
                            <label htmlFor="phone" className="absolute left-4 top-2 text-gray-500 text-sm font-bold tracking-widest uppercase transition-all peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-indigo-400 peer-valid:-top-4 peer-valid:text-[10px] peer-valid:text-indigo-400 pointer-events-none">
                                Comm Link (Opt)
                            </label>
                            <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-indigo-500 transition-all duration-300 peer-focus:w-full hidden peer-focus:block" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="relative group/input">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full bg-transparent border-b-2 border-white/10 px-2 py-2 text-white outline-none focus:border-indigo-500 transition-all font-medium placeholder:text-transparent peer text-sm"
                                    placeholder="SECURE_KEY"
                                    id="pass_reg"
                                />
                                <label htmlFor="pass_reg" className="absolute left-2 top-2 text-gray-500 text-xs font-bold tracking-widest uppercase transition-all peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-indigo-400 peer-valid:-top-4 peer-valid:text-[9px] peer-valid:text-indigo-400 pointer-events-none">
                                    Secure Key
                                </label>
                                <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-indigo-500 transition-all duration-300 peer-focus:w-full hidden peer-focus:block" />
                            </div>
                            <div className="relative group/input">
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full bg-transparent border-b-2 border-white/10 px-2 py-2 text-white outline-none focus:border-indigo-500 transition-all font-medium placeholder:text-transparent peer text-sm"
                                    placeholder="CONFIRM_KEY"
                                    id="confirm_reg"
                                />
                                <label htmlFor="confirm_reg" className="absolute left-2 top-2 text-gray-500 text-xs font-bold tracking-widest uppercase transition-all peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-indigo-400 peer-valid:-top-4 peer-valid:text-[9px] peer-valid:text-indigo-400 pointer-events-none">
                                    Confirm Key
                                </label>
                                <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-indigo-500 transition-all duration-300 peer-focus:w-full hidden peer-focus:block" />
                            </div>
                        </div>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div 
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="bg-red-500/10 border-l-4 border-red-500 text-red-400 px-4 py-3 rounded text-[10px] font-black uppercase tracking-widest italic"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.button
                        whileHover={{ scale: 1.02, backgroundColor: '#4f46e5' }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs shadow-xl shadow-indigo-600/20 transition-all disabled:opacity-50 mt-4"
                    >
                        {loading ? 'PROCESSING...' : 'INIT_REGISTRATION'}
                    </motion.button>

                    <div className="mt-12 text-center pt-8 border-t border-white/5">
                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="text-gray-600 hover:text-indigo-400 transition-colors font-black text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-2 mx-auto"
                        >
                            <ArrowLeft size={12} /> Return to Login
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
      </div>

    </div>
  );
};

export default memo(Signup);
