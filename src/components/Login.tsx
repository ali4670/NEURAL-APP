import { useState, FormEvent, memo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Brain, ShieldAlert, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginProps {
  onToggleMode: () => void;
}

const Login = ({ onToggleMode }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const { signIn, signInAsGuest } = useAuth();

  const handleGuestAccess = async () => {
    setError('');
    setLoading(true);
    const { error } = await signInAsGuest();
    if (error) {
        setError(error.message);
        setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    
    try {
        const { error: signInError } = await signIn(email, password);
        if (signInError) {
          setError(signInError.message || 'AUTHENTICATION_FAILED');
          setLoading(false);
        }
    } catch (err: any) {
        setError(err.message || 'CRITICAL_AUTH_FAILURE');
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden font-sans bg-neural-900 text-white">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left Side: Info */}
        <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden lg:block space-y-6"
        >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full text-blue-500 border border-blue-500/20">
                <Cpu size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Secure Uplink v4.2</span>
            </div>

            <h1 className="text-6xl font-bold tracking-tight leading-tight">
                Welcome <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                    Back, Pilot.
                </span>
            </h1>

            <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
                Initialize your neural interface to access the cognitive grid.
            </p>
        </motion.div>

        {/* Right Side: Form */}
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
        >
            <div className="glass-card p-8 md:p-10 rounded-3xl w-full max-w-md mx-auto relative overflow-hidden">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                        <Brain className="text-white" size={32} />
                    </div>
                    <h2 className="text-2xl font-bold">Initialize Session</h2>
                    <p className="text-slate-500 text-sm mt-1">Enter your credentials</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                placeholder="Email Address"
                            />
                        </div>
                        <div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                placeholder="Password"
                            />
                        </div>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-bold"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-4 rounded-xl text-sm uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>

                    <button
                        type="button"
                        onClick={handleGuestAccess}
                        className="w-full py-4 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                        <ShieldAlert size={16} /> Guest Access
                    </button>

                    <div className="text-center pt-6 border-t border-white/5">
                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="text-slate-500 hover:text-blue-400 transition-colors text-xs font-bold uppercase tracking-wider"
                        >
                            Create New Account
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
      </div>
    </div>
  );
};

export default memo(Login);
