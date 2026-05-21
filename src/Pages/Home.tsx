import React from 'react';
import { motion } from 'framer-motion';
import { 
    Cpu, Globe, Zap, Users, Brain, Shield, 
    BookOpen, MessageSquare, Target,
    CheckCircle2, ArrowRight
} from 'lucide-react';
import Hero from '../components/Hero';
import WhyChooseUs from '../components/WhyChooseUs';
import TiltCard from '../components/TiltCard';

interface HomeProps {
    onNavigate: (page: string, id?: string) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
    
    const features = [
        {
            title: "Neural Sync",
            desc: "AI-powered dialogue engine for instant synthesis and contextual retrieval.",
            icon: MessageSquare,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
        },
        {
            title: "Deep Focus",
            desc: "Immersive Pomodoro environment with 3D biomes and atmospheric audio.",
            icon: Target,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
        },
        {
            title: "Smart Library",
            desc: "Vector-indexed storage with auto-summarization for PDFs and documents.",
            icon: BookOpen,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
        },
        {
            title: "Cognitive Maps",
            desc: "Visualize your knowledge graph and link concepts across different modules.",
            icon: Globe,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
        }
    ];

    const stats = [
        { label: "Active Nodes", value: "12.4k+" },
        { label: "Queries Processed", value: "850k" },
        { label: "Uptime", value: "99.9%" },
        { label: "Retention Rate", value: "+45%" }
    ];

    return (
        <div className="relative min-h-screen bg-neural-900 text-white overflow-hidden font-sans">
            {/* Main Stage */}
            <Hero onNavigate={onNavigate} />

            {/* Stats Banner */}
            <div className="border-y border-white/5 bg-white/[0.02] backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        {stats.map((s, i) => (
                            <div key={i} className="space-y-1">
                                <h3 className="text-3xl font-bold tracking-tight">{s.value}</h3>
                                <p className="text-xs font-medium uppercase tracking-wider opacity-50 text-blue-400">{s.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Why Choose Us Section */}
            <div id="about" className="py-24 relative">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-neural-900 to-neural-900 -z-10" />
                <WhyChooseUs onNavigate={onNavigate} />
            </div>

            {/* Features Grid */}
            <section className="py-24 px-6 relative">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-bold uppercase tracking-wider mb-4 inline-block">System Architecture</span>
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Core <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Modules</span></h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map((f, i) => (
                            <TiltCard 
                                key={i} 
                                className="p-8 rounded-3xl group relative overflow-hidden"
                                degree={10}
                                spotlightColor={f.color.replace('text-', 'rgba(').replace('500', ', 0.1)')}
                            >
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${f.bg} ${f.color} shadow-lg shadow-black/20`}>
                                    <f.icon size={28} />
                                </div>
                                <h3 className="text-2xl font-bold mb-3 text-white">{f.title}</h3>
                                <p className="text-white/50 leading-relaxed max-w-sm">{f.desc}</p>
                                
                                <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                    <ArrowRight className={f.color} />
                                </div>
                            </TiltCard>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonial / Impact */}
            <section className="py-24 px-6 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="mb-8 flex justify-center">
                        <div className="flex -space-x-3">
                            {[1,2,3,4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-neural-900 bg-neural-800 flex items-center justify-center text-xs font-bold text-slate-400">
                                    U{i}
                                </div>
                            ))}
                        </div>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-bold leading-tight mb-6">
                        "The Neural Grid has rewritten my cognitive protocols. Retention is up 200%."
                    </h2>
                    <div className="flex items-center justify-center gap-2 text-emerald-500">
                        <CheckCircle2 size={16} />
                        <span className="text-xs font-bold uppercase tracking-wide">Verified User • Node 049</span>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-600/5 -z-10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] -z-10" />
                
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
                        Ready to <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-purple-500">Sync?</span>
                    </h2>
                    <p className="text-lg text-slate-400 mb-12 max-w-xl mx-auto">
                        Initialize your neural profile today and join the elite network of cognitive architects.
                    </p>
                    <button 
                        onClick={() => onNavigate('signup')}
                        className="btn-primary text-sm uppercase tracking-wider px-10 py-4 rounded-full"
                    >
                        Get Started
                    </button>
                </div>
            </section>
            
            {/* Footer Pad */}
            <div className="py-8 border-t border-white/5 flex flex-col items-center justify-center gap-4 text-center">
                <div className="flex items-center gap-2 opacity-30 hover:opacity-100 transition-opacity">
                    <Cpu size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Neural Systems Inc.</span>
                </div>
                <p className="text-[10px] font-medium opacity-20 uppercase tracking-widest">v3.4.2 • Secure Connection</p>
            </div>
        </div>
    );
};

export default Home;
