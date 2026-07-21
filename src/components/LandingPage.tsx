import { useState } from "react";
import { motion } from "motion/react";
import { 
  Rocket, ShieldCheck, TrendingUp, Megaphone, FileCheck, 
  HelpCircle, ArrowRight, Star, ChevronDown, Check, Zap, DollarSign
} from "lucide-react";

interface LandingPageProps {
  onNavigateTo: (page: "login" | "signup") => void;
}

const FAQS = [
  {
    q: "How does the AI Business Tester calculate my success score?",
    a: "Our smart system checks your business idea against average setup costs, customer demand, and how easy it is to start. It then compares this to real startup success rates to give you an easy-to-read score out of 100."
  },
  {
    q: "Are my business plans private and safe?",
    a: "Yes, completely. Your business ideas, lists, planning calendars, and chats with the AI Guide are saved securely in your private account. Only you can see them, and we never share your data."
  },
  {
    q: "Can I save or print my business plans?",
    a: "Yes! You can easily export any plan or checklist. Clicking the 'Print/PDF' button formats the page into a clean, professional document that you can save to your computer, print out, or share with partners."
  }
];

export default function LandingPage({ onNavigateTo }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 overflow-hidden font-sans">
      {/* 1. HERO GRADIENT BACKGROUND (Aurora Blob Effects) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-100px] left-[20%] w-[450px] h-[450px] bg-brand-purple/15 rounded-full blur-[130px] animate-blob-slow"></div>
        <div className="absolute top-[100px] right-[20%] w-[400px] h-[400px] bg-brand-cyan/10 rounded-full blur-[140px] animate-blob-medium"></div>
        <div className="absolute top-[-50px] left-[50%] -translate-x-1/2 w-[600px] h-[150px] bg-gradient-to-r from-brand-purple/20 to-brand-cyan/15 rounded-full blur-[90px]"></div>
      </div>

      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none z-0"></div>

      {/* Header / Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-white/[0.04] backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shadow-lg">
            <Rocket className="w-5 h-5 text-slate-950" />
          </div>
          <span className="text-xl font-black font-display tracking-tight text-white">FounderOS <span className="text-brand-purple">AI</span></span>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
        {/* Glowing floating chip */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-xs font-semibold uppercase tracking-widest mb-6"
        >
          <Rocket className="w-3.5 h-3.5 text-brand-cyan animate-pulse" />
          The Ultimate Startup Co-Pilot
        </motion.div>

        {/* Master Heading */}
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white font-display max-w-4xl mx-auto leading-tight"
        >
          Build Smarter Startups <br />
          with <span className="bg-gradient-to-r from-brand-purple via-fuchsia-400 to-brand-cyan bg-clip-text text-transparent glow-text">Autonomous AI</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mt-6 leading-relaxed"
        >
          Test your business ideas, find your strengths and weaknesses, plan your social media marketing, and chat with a helpful startup advisor in your own private workspace.
        </motion.p>

        {/* CTA buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10"
        >
          <button 
            onClick={() => onNavigateTo("signup")}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-brand-purple to-brand-cyan text-slate-950 font-bold rounded-xl shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/40 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer group"
          >
            Launch Private Workspace
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={() => {
              const el = document.getElementById("features");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto px-6 py-4 bg-slate-900 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
          >
            Explore AI Modules
          </button>
        </motion.div>

        {/* Floating Glass Bento Cards Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md max-w-4xl mx-auto shadow-2xl relative"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-purple/20 to-brand-cyan/20 rounded-3xl blur opacity-30"></div>
          
          <div className="relative glass-card p-4 rounded-2xl flex flex-col items-center text-center">
            <ShieldCheck className="w-8 h-8 text-emerald-400 mb-2" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Business Idea Tester</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">Check if your business idea can make money.</p>
          </div>

          <div className="relative glass-card p-4 rounded-2xl flex flex-col items-center text-center">
            <TrendingUp className="w-8 h-8 text-brand-cyan mb-2" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Launch Roadmap</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">Step-by-step plans from Week 1 to Month 6.</p>
          </div>

          <div className="relative glass-card p-4 rounded-2xl flex flex-col items-center text-center">
            <Megaphone className="w-8 h-8 text-rose-400 mb-2" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Marketing Planner</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">Social posts, marketing emails, and post ideas.</p>
          </div>

          <div className="relative glass-card p-4 rounded-2xl flex flex-col items-center text-center">
            <FileCheck className="w-8 h-8 text-brand-purple mb-2" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">AI Business Guide</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">Chat with a helpful business coach whenever you need.</p>
          </div>
        </motion.div>
      </section>

      {/* 3. BENTO FEATURES GRID */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/[0.04]">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-brand-purple">Core Features</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-white">Simple Business Tools Built For You</h2>
          <p className="text-xs sm:text-sm text-slate-400">Everything you need to check your ideas, plan marketing, write pitches, and avoid mistakes.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="glass-panel p-8 rounded-2xl border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white group-hover:text-emerald-400 transition-colors">Business Idea Tester</h3>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Check if people want to buy your product. The AI figures out how much to charge, finds your customers, and creates a startup plan on a low budget.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-8 rounded-2xl border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple to-brand-cyan"></div>
            <div className="w-12 h-12 rounded-xl bg-brand-purple/10 flex items-center justify-center text-brand-purple mb-6">
              <Rocket className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white group-hover:text-brand-purple transition-colors">Strengths & Weaknesses (SWOT) Check</h3>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              See your business's strengths, weaknesses, opportunities, and dangers so you are prepared for anything.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-8 rounded-2xl border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-orange-500"></div>
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 mb-6">
              <Megaphone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white group-hover:text-rose-400 transition-colors">Marketing & Launch Planner</h3>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Get post templates, marketing emails, content ideas, and clever ways to reach customers without spending lots of money.
            </p>
          </div>
        </div>
      </section>

      {/* 4. PRICING TIER VIEW (UI ONLY) */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/[0.04]">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-brand-cyan">Flexible Tiers</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-white">Plans Suited for Every Founder</h2>
          <p className="text-xs sm:text-sm text-slate-400">Unlock durable cloud workspace storage, PDF briefs, and unlimited advisor conversations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Tier 1 */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-white/5 hover:border-white/10 transition-all">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Starter</span>
              <div className="text-3xl font-bold font-display text-white mt-2">Rs. 0 <span className="text-xs text-slate-500 font-normal">/ month</span></div>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed">Best for exploring core modules and testing out business validator concepts.</p>
              
              <ul className="space-y-3 mt-6 border-t border-white/5 pt-6">
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> 2 Saved Briefs</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Basic SWOT Generator</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> AI Mentor (10 msg/day)</li>
              </ul>
            </div>
            <button onClick={() => onNavigateTo("signup")} className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer">
              Launch Free
            </button>
          </div>

          {/* Tier 2 */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-brand-purple/30 relative overflow-hidden shadow-xl shadow-brand-purple/5">
            <div className="absolute top-0 right-0 bg-brand-purple text-slate-950 text-[9px] uppercase font-black px-3 py-1 rounded-bl-xl tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" /> Recommended
            </div>
            <div>
              <span className="text-xs font-bold text-brand-purple uppercase tracking-widest">Founder Pro</span>
              <div className="text-3xl font-bold font-display text-white mt-2">Rs. 499 <span className="text-xs text-slate-500 font-normal">/ month</span></div>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed">Perfect for active entrepreneurs scaling multiple businesses, requiring complete analytics history.</p>
              
              <ul className="space-y-3 mt-6 border-t border-white/5 pt-6">
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-purple" /> Unlimited Stored Reports</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-purple" /> All 9 AI Strategic Modules</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-purple" /> Unlimited AI Mentor Chats</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-purple" /> Instant Print & PDF Exports</li>
                <li className="text-xs text-slate-300 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-purple" /> Inline Report Duplications</li>
              </ul>
            </div>
            <button onClick={() => onNavigateTo("signup")} className="w-full mt-8 py-3 bg-gradient-to-r from-brand-purple to-brand-cyan hover:scale-[1.01] rounded-xl text-xs font-black text-slate-950 transition-all cursor-pointer">
              Deploy Founder Pro
            </button>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/[0.04]">
        <div className="text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-brand-purple">Frictionless Answers</span>
          <h2 className="text-3xl font-extrabold font-display text-white">Frequently Answered Queries</h2>
          <p className="text-xs sm:text-sm text-slate-400">Everything you need to know about safety, exportability, and model parameters.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between text-white font-medium hover:bg-white/[0.01] transition-all cursor-pointer"
              >
                <span className="text-sm font-semibold pr-4">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${activeFaq === idx ? "rotate-180 text-brand-purple" : ""}`} />
              </button>
              
              {activeFaq === idx && (
                <div className="p-5 pt-0 border-t border-white/[0.03] text-xs text-slate-400 leading-relaxed bg-slate-950/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. CALL TO ACTION & FOOTER */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center border-t border-white/[0.04]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-brand-purple/5 rounded-full blur-[100px] pointer-events-none"></div>
        <h3 className="text-3xl font-extrabold font-display text-white">Ready to Deploy Your Startup Idea?</h3>
        <p className="text-xs sm:text-sm text-slate-400 mt-4 max-w-xl mx-auto">
          Create an account to gain instantly validated roadmap checklists, customer personas, security mitigations, and private logs.
        </p>
        <button 
          onClick={() => onNavigateTo("signup")}
          className="mt-8 px-8 py-4 bg-white text-slate-950 font-bold rounded-xl shadow-lg hover:bg-slate-200 hover:scale-[1.02] transition-all cursor-pointer inline-flex items-center gap-2"
        >
          Initialize Workspace Now
          <ArrowRight className="w-4 h-4" />
        </button>

        <footer className="mt-24 pt-8 border-t border-white/5 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© {new Date().getFullYear()} FounderOS AI. All rights private and secure.</div>
          <div className="flex gap-6 text-slate-500">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Charter</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Operations</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Incubator Docs</a>
          </div>
        </footer>
      </section>
    </div>
  );
}
