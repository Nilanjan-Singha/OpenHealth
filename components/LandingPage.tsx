
import React from 'react';
import { Search, Map, Scale, Activity, Zap, Sun, Moon, ArrowRight, ScanLine, TestTube2, Eye, Database, FileText, TrendingUp, ShieldCheck } from 'lucide-react';

interface Props {
  onStart: () => void;
  isDark: boolean;
  toggleTheme: () => void;
}

const LandingPage: React.FC<Props> = ({ onStart, isDark, toggleTheme }) => {
  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      {/* Navbar */}
      <nav className="border-b border-black dark:border-white sticky top-0 z-50 bg-white dark:bg-black">
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-xl font-bold tracking-tighter font-mono">OPEN_HEALTH_v1.4</span>
          </div>
          <div className="flex items-center gap-6">
             <button 
                onClick={toggleTheme}
                className="hover:opacity-60 transition-opacity"
            >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
                onClick={onStart}
                className="bg-black dark:bg-white text-white dark:text-black px-6 py-2 text-sm font-bold tracking-wide uppercase hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
            >
                Initialize
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="border-b border-black dark:border-white">
        <div className="max-w-screen-2xl mx-auto px-6 py-24 md:py-32 flex flex-col items-center text-center">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-black dark:border-white rounded-full text-xs font-mono uppercase tracking-wider mb-8">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                System Operational
            </div>
            
            <h1 className="text-5xl md:text-8xl lg:text-9xl font-bold tracking-tighter leading-[0.9] mb-8">
                DRUGS. LABS.<br className="hidden md:block" />
                BILLS. INSURANCE.
            </h1>
            
            <p className="text-xl md:text-2xl font-light text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed mb-10">
                The open-source intelligence layer for healthcare. Verify insurance coverage, audit medical bills, and forecast supply chain shortages with Gemini 3 Pro.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-20">
                <button 
                    onClick={onStart}
                    className="group bg-black dark:bg-white text-white dark:text-black px-8 py-4 text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all shadow-sharp dark:shadow-sharp-white"
                >
                    Launch Platform
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="border border-black dark:border-white px-8 py-4 text-sm font-bold tracking-widest uppercase hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors">
                    Documentation
                </button>
            </div>
            
            {/* Abstract Graphic */}
            <div className="hidden md:grid grid-cols-4 gap-4 opacity-80 w-full max-w-4xl text-left">
                 <div className="aspect-square border border-black dark:border-white p-6 flex flex-col justify-between hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors group cursor-default">
                    <Search size={32} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                    <div className="font-mono text-xs">MODULE: SEARCH<br/>STATUS: ACTIVE</div>
                 </div>
                 <div className="aspect-square bg-black dark:bg-white text-white dark:text-black p-6 flex flex-col justify-between shadow-sharp dark:shadow-sharp-white">
                    <Zap size={32} strokeWidth={1.5} />
                    <div className="font-mono text-xs">AI MODEL<br/>GEMINI-3-PRO</div>
                 </div>
                 <div className="aspect-square border border-black dark:border-white p-6 flex flex-col justify-between hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors group cursor-default">
                    <ShieldCheck size={32} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                    <div className="font-mono text-xs">NETWORK<br/>INTELLIGENCE</div>
                 </div>
                 <div className="aspect-square border border-black dark:border-white p-6 flex flex-col justify-between hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors group cursor-default">
                    <TrendingUp size={32} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                    <div className="font-mono text-xs">PREDICTIVE<br/>ANALYTICS</div>
                 </div>
            </div>
        </div>
      </div>

      {/* Ticker / Stats */}
      <div className="border-b border-black dark:border-white overflow-hidden">
         <div className="max-w-screen-2xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-black dark:divide-white">
            <StatItem label="Facilities Indexed" value="50,000+" />
            <StatItem label="Insurance Plans" value="2,400+" />
            <StatItem label="Est. User Savings" value="$4.8M" />
            <StatItem label="Fraud Detected" value="$850k" />
         </div>
      </div>

      {/* Feature Grid (Bento) */}
      <div className="max-w-screen-2xl mx-auto px-6 py-24">
        <div className="mb-16">
            <h2 className="text-4xl font-bold tracking-tighter mb-4">SYSTEM CAPABILITIES</h2>
            <p className="font-mono text-neutral-500">Deploying advanced neural reasoning for total patient advocacy.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black dark:bg-white border border-black dark:border-white">
            <FeatureCard 
                icon={<Database />}
                title="Pricing & Supply Chain"
                desc="Real-time NADAC price benchmarking combined with AI-driven shortage forecasting and stock level prediction."
                className="bg-white dark:bg-black"
            />
            <FeatureCard 
                icon={<TestTube2 />}
                title="Lab Intelligence"
                desc="Convert Test Names to CPT Codes and compare local facility prices against CMS Fee Schedules."
                className="bg-white dark:bg-black"
            />
             <FeatureCard 
                icon={<ShieldCheck />}
                title="Network Intelligence"
                desc="Verify insurance coverage for specific providers or scrape directories to find in-network alternatives nearby."
                className="bg-white dark:bg-black"
            />
            <FeatureCard 
                icon={<Map />}
                title="Smart Geo-Routing"
                desc="Optimize pharmacy trips based on drug cost vs. driving distance, traffic, and store hours."
                className="bg-white dark:bg-black"
            />
            <FeatureCard 
                icon={<FileText />}
                title="Bill Auditor"
                desc="Upload medical bills to detect unbundling, upcoding, and billing fraud automatically using Thinking Mode."
                className="bg-white dark:bg-black"
            />
            <FeatureCard 
                icon={<Eye />}
                title="Visual Pill ID"
                desc="Instant visual recognition of medication name and dosage from camera input for rapid lookup."
                className="bg-white dark:bg-black"
            />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-black dark:border-white py-12">
        <div className="max-w-screen-2xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
                <Activity size={20} />
                <span className="font-bold tracking-tight">OPENHEALTH</span>
            </div>
            <div className="font-mono text-xs text-neutral-500">
                MIT LICENSE // OPEN SOURCE // POWERED BY GOOGLE DEEPMIND
            </div>
        </div>
      </footer>
    </div>
  );
};

const StatItem = ({ label, value }: { label: string, value: string }) => (
    <div className="p-8 text-center md:text-left hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors cursor-default">
        <div className="text-3xl font-bold tracking-tighter mb-1">{value}</div>
        <div className="text-xs font-mono uppercase text-neutral-500">{label}</div>
    </div>
);

const FeatureCard = ({ icon, title, desc, className }: { icon: React.ReactNode, title: string, desc: string, className?: string }) => (
    <div className={`p-8 group hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-300 cursor-default ${className}`}>
        <div className="mb-6 opacity-80 group-hover:opacity-100 group-hover:text-white dark:group-hover:text-black transition-colors">{icon}</div>
        <h3 className="text-xl font-bold mb-3 tracking-tight group-hover:text-white dark:group-hover:text-black transition-colors">{title}</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-neutral-600 leading-relaxed font-light transition-colors">{desc}</p>
    </div>
);

export default LandingPage;
