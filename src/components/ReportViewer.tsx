import { useState } from "react";
import { Report } from "../types.js";
import { 
  Copy, Printer, Trash2, Heart, Pencil, Check, X, FileText, 
  ShieldAlert, Sparkles, TrendingUp, HelpCircle, Trophy, User, 
  DollarSign, Target, Activity, Share2
} from "lucide-react";

interface ReportViewerProps {
  report: Report;
  onUpdate: (id: string, updates: Partial<Report>) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
  onDuplicate: (id: string) => Promise<any>;
  onCopyText: (text: string) => void;
}

export default function ReportViewer({
  report,
  onUpdate,
  onDelete,
  onDuplicate,
  onCopyText,
}: ReportViewerProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(report.title);
  const [isUpdating, setIsUpdating] = useState(false);

  const data = report.report_json || {};

  // Handle title edit save
  const handleSaveTitle = async () => {
    if (editedTitle.trim() === "" || editedTitle === report.title) {
      setIsEditingTitle(false);
      return;
    }
    setIsUpdating(true);
    await onUpdate(report.id, { title: editedTitle });
    setIsUpdating(false);
    setIsEditingTitle(false);
  };

  // Toggle favorite
  const handleToggleFavorite = async () => {
    await onUpdate(report.id, { is_favorite: !report.is_favorite });
  };

  // Copy full JSON/Text representation
  const handleCopy = () => {
    const rawText = JSON.stringify(data, null, 2);
    // Let's format it nicely
    let formattedText = `FOUNDEROS AI REPORT: ${report.title}\n`;
    formattedText += `Business: ${report.business_name} | Industry: ${report.industry}\n`;
    formattedText += `Created at: ${new Date(report.created_at).toLocaleDateString()}\n\n`;

    Object.keys(data).forEach((key) => {
      formattedText += `[${key.toUpperCase().replace(/_/g, " ")}]\n`;
      if (Array.isArray(data[key])) {
        data[key].forEach((item: any) => {
          if (typeof item === "string") {
            formattedText += `- ${item}\n`;
          } else {
            formattedText += `${JSON.stringify(item, null, 2)}\n`;
          }
        });
      } else if (typeof data[key] === "object") {
        formattedText += `${JSON.stringify(data[key], null, 2)}\n`;
      } else {
        formattedText += `${data[key]}\n`;
      }
      formattedText += `\n`;
    });

    onCopyText(formattedText);
  };

  // Print / Save to PDF
  const handlePrint = () => {
    window.print();
  };

  // Decide which renderer to call
  const renderModuleReport = () => {
    if (report.title.includes("Validation") || data.market_opportunities) {
      return renderValidator(data);
    }
    if (report.title.includes("SWOT") || data.strengths) {
      return renderSWOT(data);
    }
    if (report.title.includes("Roadmap") || data.timeline) {
      return renderRoadmap(data);
    }
    if (report.title.includes("Marketing") || data.instagram_ideas) {
      return renderMarketing(data);
    }
    if (report.title.includes("Pricing") || data.suggested_pricing) {
      return renderPricing(data);
    }
    if (report.title.includes("Persona") || data.buying_behavior) {
      return renderPersona(data);
    }
    if (report.title.includes("Risk") || data.risks) {
      return renderRisk(data);
    }
    if (report.title.includes("Competitor") || data.competitors) {
      return renderCompetitor(data);
    }
    if (report.title.includes("Pitch") || data.overall_score !== undefined) {
      return renderPitch(data);
    }
    return renderFallback(data);
  };

  // ----------------------------------------------------
  // MODULE-SPECIFIC RENDERS
  // ----------------------------------------------------

  // 1. Validator View
  const renderValidator = (d: any) => {
    const score = d.viability_score || 70;
    const scoreColor = score >= 80 ? "text-emerald-400 stroke-emerald-400" : score >= 50 ? "text-amber-400 stroke-amber-400" : "text-rose-400 stroke-rose-400";
    return (
      <div className="space-y-6">
        {/* Score & Intro Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden print-card">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500"></div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Viability Score</span>
            
            {/* Circular Progress SVG */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="stroke-slate-800" strokeWidth="2.5" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className={`${scoreColor} transition-all duration-1000`} strokeDasharray={`${score}, 100`} strokeWidth="3" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-2xl font-black font-display text-white">{score}%</span>
            </div>
            
            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Based on capital efficiency, vertical demand, and ease of MVP building.
            </p>
          </div>

          <div className="md:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden print-card">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-brand-purple"></div>
            <div>
              <div className="flex items-center gap-2 mb-2 text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Suggested MVP Deployment</span>
              </div>
              <h4 className="text-lg font-bold text-white font-display mb-3">Launch Strategy</h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {d.suggested_mvp || "Building a landing page validation loop and early signup intake with Typeform."}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 flex gap-4 text-xs text-slate-400">
              <div><strong className="text-slate-300">Industry:</strong> {report.industry}</div>
              <div><strong className="text-slate-300">Region:</strong> {report.business_name ? "Primary Geo" : "Global"}</div>
            </div>
          </div>
        </div>

        {/* Detailed lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl print-card">
            <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Market Opportunities
            </h4>
            <ul className="space-y-3">
              {(d.market_opportunities || []).map((opp: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                  <span className="text-emerald-500 mt-1 shrink-0">✓</span>
                  <span>{opp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-2xl print-card">
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Major Challenges
            </h4>
            <ul className="space-y-3">
              {(d.challenges || []).map((ch: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                  <span className="text-amber-500 mt-1 shrink-0">!</span>
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-2xl print-card">
            <h4 className="text-sm font-bold text-brand-purple uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-purple"></span>
              Differentiation Strategy
            </h4>
            <ul className="space-y-3">
              {(d.differentiation_ideas || []).map((diff: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                  <span className="text-brand-purple mt-1 shrink-0">✦</span>
                  <span>{diff}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-2xl print-card">
            <h4 className="text-sm font-bold text-brand-cyan uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan"></span>
              Potential Early Customers
            </h4>
            <ul className="space-y-3">
              {(d.potential_customers || []).map((cust: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                  <span className="text-brand-cyan mt-1 shrink-0">●</span>
                  <span>{cust}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  // 2. SWOT View
  const renderSWOT = (d: any) => {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-emerald-500 relative print-card">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold font-display text-emerald-400">Strengths (Internal)</h4>
              <span className="text-xs uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-semibold tracking-wider">Helpful</span>
            </div>
            <ul className="space-y-3">
              {(d.strengths || []).map((item: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2 leading-relaxed">
                  <span className="text-emerald-500 mt-1 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-amber-500 relative print-card">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold font-display text-amber-400">Weaknesses (Internal)</h4>
              <span className="text-xs uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-semibold tracking-wider">Hurtful</span>
            </div>
            <ul className="space-y-3">
              {(d.weaknesses || []).map((item: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2 leading-relaxed">
                  <span className="text-amber-500 mt-1 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Opportunities */}
          <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-cyan-500 relative print-card">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold font-display text-cyan-400">Opportunities (External)</h4>
              <span className="text-xs uppercase bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-semibold tracking-wider">Helpful</span>
            </div>
            <ul className="space-y-3">
              {(d.opportunities || []).map((item: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2 leading-relaxed">
                  <span className="text-cyan-500 mt-1 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Threats */}
          <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-red-500 relative print-card">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold font-display text-red-400">Threats (External)</h4>
              <span className="text-xs uppercase bg-red-500/10 text-red-400 px-2 py-0.5 rounded font-semibold tracking-wider">Hurtful</span>
            </div>
            <ul className="space-y-3">
              {(d.threats || []).map((item: string, i: number) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2 leading-relaxed">
                  <span className="text-red-500 mt-1 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  // 3. Roadmap View
  const renderRoadmap = (d: any) => {
    const timeline = d.timeline || [];
    return (
      <div className="space-y-8">
        <div className="text-center max-w-lg mx-auto no-print">
          <span className="text-xs uppercase font-bold tracking-widest text-brand-purple">Strategic Flow</span>
          <h4 className="text-xl font-bold font-display text-white mt-1">Interactive Startup Execution Timeline</h4>
          <p className="text-xs text-slate-400 mt-2">A step-by-step roadmap showing high-level focus and structural tasks.</p>
        </div>

        <div className="relative pl-6 md:pl-8 border-l border-white/10 space-y-8 max-w-3xl mx-auto py-2">
          {timeline.map((stage: any, index: number) => (
            <div key={index} className="relative group">
              {/* Vertical timeline connector bullet */}
              <div className="absolute -left-[31px] md:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-slate-900 border-2 border-brand-purple flex items-center justify-center group-hover:scale-125 transition-all">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan"></span>
              </div>

              <div className="glass-panel p-5 rounded-2xl relative overflow-hidden print-card">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/5 rounded-full blur-xl"></div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/5 pb-3 mb-4">
                  <div>
                    <span className="text-xs font-bold uppercase text-brand-cyan tracking-wider">{stage.timeframe}</span>
                    <h5 className="text-base font-bold text-white font-display mt-0.5">{stage.focus}</h5>
                  </div>
                  <span className="self-start md:self-center text-[10px] uppercase font-bold tracking-widest bg-brand-purple/10 text-brand-purple border border-brand-purple/20 px-2 py-0.5 rounded-full">
                    Stage {index + 1}
                  </span>
                </div>

                <div className="space-y-4">
                  {(stage.tasks || []).map((task: any, tIdx: number) => (
                    <div key={tIdx} className="flex gap-3 items-start bg-slate-900/40 p-3 rounded-xl border border-white/[0.03]">
                      <div className="mt-0.5 shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-white/5 border border-white/10 text-[10px] text-brand-cyan font-bold">
                        {tIdx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-white leading-tight">{task.title}</span>
                          {task.is_milestone && (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                              <Trophy className="w-2.5 h-2.5" /> Milestone
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{task.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 4. Marketing View
  const renderMarketing = (d: any) => {
    const channels = [
      { title: "Instagram & Social Reels", data: d.instagram_ideas, color: "from-pink-500 to-rose-500" },
      { title: "SEO Strategy & Optimization", data: d.seo_strategy, color: "from-blue-500 to-cyan-500" },
      { title: "Email Campaigns & outreach", data: d.email_campaigns, color: "from-emerald-500 to-teal-500" },
      { title: "Content Strategy", data: d.content_strategy, color: "from-violet-500 to-indigo-500" },
      { title: "Influencer Outreach", data: d.influencer_strategy, color: "from-amber-500 to-orange-500" },
      { title: "Guerrilla Offline Marketing", data: d.offline_marketing, color: "from-fuchsia-500 to-pink-500" },
    ];

    return (
      <div className="space-y-6">
        {/* Budget overview box */}
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-rose-500 relative overflow-hidden print-card">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl"></div>
          <div className="flex items-center gap-2 text-rose-400 mb-2">
            <DollarSign className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Suggested Budget Allocations</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            {(d.budget_recommendations || []).map((rec: string, i: number) => (
              <p key={i} className="text-sm text-slate-300 leading-relaxed flex items-start gap-2">
                <span className="text-rose-400 mt-1 shrink-0">•</span>
                <span>{rec}</span>
              </p>
            ))}
          </div>
        </div>

        {/* Marketing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {channels.map((chan, idx) => (
            <div key={idx} className="glass-panel p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden print-card">
              <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${chan.color}`}></div>
              <div>
                <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-2">
                  {chan.title}
                </h5>
                <ul className="space-y-2.5">
                  {(chan.data || []).map((bullet: string, bIdx: number) => (
                    <li key={bIdx} className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
                      <span className="text-slate-500 mt-0.5 font-bold">•</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 5. Pricing View
  const renderPricing = (d: any) => {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Box 1: Core Tiers */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden lg:col-span-2 print-card">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-amber-500"></div>
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" /> Core Pricing Model & Subscription Tiers
            </h4>
            
            <div className="space-y-6">
              <div className="bg-slate-900/50 p-4 rounded-xl border border-white/[0.03]">
                <span className="text-[10px] uppercase font-bold tracking-widest bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded">
                  Suggested Standard Tier
                </span>
                <p className="text-sm text-slate-300 leading-relaxed mt-2.5">
                  {d.suggested_pricing || "No standard pricing strategy suggested."}
                </p>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl border border-white/[0.03]">
                <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                  High-Ticket Premium Option
                </span>
                <p className="text-sm text-slate-300 leading-relaxed mt-2.5">
                  {d.premium_pricing || "No premium consulting or enterprise rates suggested."}
                </p>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl border border-white/[0.03]">
                <span className="text-[10px] uppercase font-bold tracking-widest bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 px-2 py-0.5 rounded">
                  Subscription / Recurring Logic
                </span>
                <p className="text-sm text-slate-300 leading-relaxed mt-2.5">
                  {d.subscription_model || "No recurring structures detailed."}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Operations */}
          <div className="space-y-6 flex flex-col justify-between">
            {/* Box 2: Revenue Model */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-yellow-500 flex-1 relative print-card">
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Revenue Channels</h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {d.revenue_model || "Detailing unit economics, recurring contracts, and merchant setups."}
              </p>
            </div>

            {/* Box 3: Bundle Suggestions */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-amber-500 flex-1 relative print-card">
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Bundles & Upsells</h5>
              <ul className="space-y-2.5">
                {(d.bundles || []).map((b: string, i: number) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
                    <span className="text-amber-500 mt-0.5">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Box 4: Discount Policy */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-brand-purple flex-1 relative print-card">
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Discounts & Promos</h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {d.discount_strategy || "Designing promotional launch vouchers or credit offsets."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 6. Persona View
  const renderPersona = (d: any) => {
    return (
      <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl relative overflow-hidden border border-white/10 print-card shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-500 to-emerald-500"></div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl"></div>

        {/* Profile Card Header */}
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start border-b border-white/5 pb-6 mb-6">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-lg relative group">
            <User className="w-12 h-12 text-slate-950" />
            <div className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-emerald-400 border border-slate-900 animate-pulse"></div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <span className="text-[10px] uppercase font-black tracking-widest bg-teal-500/10 text-teal-300 border border-teal-500/20 px-2.5 py-0.5 rounded-full">
              Ideal Customer Profile
            </span>
            <h4 className="text-2xl font-bold font-display text-white mt-2">{d.name || "Alex Chen"}</h4>
            
            {/* Demographics row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400 mt-2">
              <div><strong className="text-slate-300">Age:</strong> {d.age || 32}</div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
              <div><strong className="text-slate-300">Occupation:</strong> {d.occupation || "Tech Lead"}</div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
              <div><strong className="text-slate-300">Income:</strong> {d.income || "$120k - $150k"}</div>
            </div>

            <p className="text-xs italic text-slate-500 mt-2">
              Vibe: {d.avatar_vibe || "Busy professional who values hyper-efficiency."}
            </p>
          </div>
        </div>

        {/* Detailed split lists */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-xs font-bold uppercase text-teal-400 tracking-widest mb-3 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" /> Core Aspirations / Goals
              </h5>
              <ul className="space-y-2.5">
                {(d.goals || []).map((goal: string, idx: number) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                    <span className="text-teal-400 font-bold shrink-0">●</span>
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase text-red-400 tracking-widest mb-3 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Key Pain Points / Problems
              </h5>
              <ul className="space-y-2.5">
                {(d.problems || []).map((prob: string, idx: number) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                    <span className="text-red-400 font-bold shrink-0">▲</span>
                    <span>{prob}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-5">
            <h5 className="text-xs font-bold uppercase text-emerald-400 tracking-widest mb-3 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Buying & Evaluation Behavior
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-white/[0.03]">
              {d.buying_behavior || "Usually performs extensive product trials, reviews trust indicators closely, and values simple developer docs."}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // 7. Risk Assessor View
  const renderRisk = (d: any) => {
    const risks = d.risks || [];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {risks.map((risk: any, idx: number) => {
            const isHigh = risk.severity?.toLowerCase() === "high";
            const isMedium = risk.severity?.toLowerCase() === "medium";
            
            const badgeColor = isHigh 
              ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
              : isMedium 
              ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            
            const ringColor = isHigh ? "border-l-rose-500" : isMedium ? "border-l-amber-500" : "border-l-emerald-500";

            return (
              <div key={idx} className={`glass-panel p-5 rounded-2xl border-l-4 ${ringColor} flex flex-col justify-between relative overflow-hidden print-card`}>
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-2.5 mb-3">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{risk.category}</span>
                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${badgeColor}`}>
                      {risk.severity || "Low"} Severity
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {risk.description}
                  </p>
                </div>

                <div className="bg-slate-950/40 p-3 rounded-xl border border-white/[0.02]">
                  <h6 className="text-[10px] uppercase font-bold text-brand-cyan tracking-wider mb-1.5">Mitigation Action</h6>
                  <p className="text-[11px] text-slate-400 leading-normal">{risk.mitigation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 8. Competitor Directory View
  const renderCompetitor = (d: any) => {
    const competitors = d.competitors || [];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {competitors.map((comp: any, idx: number) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl relative overflow-hidden print-card">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 to-indigo-500"></div>
              
              <div className="flex justify-between items-start border-b border-white/5 pb-3 mb-4">
                <div>
                  <h5 className="text-base font-bold text-white font-display">{comp.name}</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider">{comp.positioning || "Market incumbent"}</p>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded">
                  Direct Competitor
                </span>
              </div>

              {/* Strengths & Weaknesses row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h6 className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider mb-2">Strengths</h6>
                  <ul className="space-y-1.5">
                    {(comp.strengths || []).map((s: string, sIdx: number) => (
                      <li key={sIdx} className="text-xs text-slate-300 flex items-start gap-1">
                        <span className="text-emerald-500">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h6 className="text-[10px] uppercase font-bold text-amber-400 tracking-wider mb-2">Weaknesses</h6>
                  <ul className="space-y-1.5">
                    {(comp.weaknesses || []).map((w: string, wIdx: number) => (
                      <li key={wIdx} className="text-xs text-slate-300 flex items-start gap-1">
                        <span className="text-amber-500">•</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-sky-950/20 p-4 rounded-xl border border-sky-500/10">
                <span className="text-[10px] font-black uppercase text-sky-400 tracking-widest">Our Unfair Advantage</span>
                <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                  {comp.differentiation || "Creating a hyper-local onboarding experience to out-maneuver enterprise hurdles."}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 9. VC Pitch Scorecard View
  const renderPitch = (d: any) => {
    const overall = d.overall_score || 75;
    const scores = [
      { label: "Clarity", val: d.clarity?.score || 70, feedback: d.clarity?.feedback, color: "stroke-emerald-400 text-emerald-400" },
      { label: "Business Model", val: d.business_model?.score || 70, feedback: d.business_model?.feedback, color: "stroke-cyan-400 text-cyan-400" },
      { label: "Problem Intensity", val: d.problem?.score || 70, feedback: d.problem?.feedback, color: "stroke-amber-400 text-amber-400" },
      { label: "Solution Fit", val: d.solution?.score || 70, feedback: d.solution?.feedback, color: "stroke-pink-400 text-pink-400" },
      { label: "Investor Readiness", val: d.investment_readiness?.score || 70, feedback: d.investment_readiness?.feedback, color: "stroke-brand-purple text-brand-purple" },
    ];

    const overallColor = overall >= 80 ? "text-emerald-400 border-emerald-500/20 bg-emerald-950/20" : overall >= 60 ? "text-amber-400 border-amber-500/20 bg-amber-950/20" : "text-rose-400 border-rose-500/20 bg-rose-950/20";

    return (
      <div className="space-y-6">
        {/* Main Pitch Summary Scorecard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative print-card">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">VC Core Rating Index</span>
            
            <div className={`text-5xl font-black font-display p-6 border rounded-full ${overallColor} relative tracking-tighter w-28 h-28 flex items-center justify-center`}>
              {overall}
              <span className="text-xs text-slate-500 font-medium absolute -bottom-3 px-2 bg-slate-900 border border-white/5 rounded-md">Weighted</span>
            </div>

            <p className="text-xs text-slate-400 leading-normal mt-5">
              Aggregating pitch content, market scaling indicators, and capital readiness.
            </p>
          </div>

          <div className="md:col-span-2 glass-panel p-6 rounded-2xl border-l-4 border-l-brand-purple relative overflow-hidden print-card">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-purple/10 rounded-full blur-3xl"></div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-4">VC Recommendations to Elevate Pitch</h5>
            <ul className="space-y-3">
              {(d.suggestions || []).map((sug: string, i: number) => (
                <li key={i} className="text-xs text-slate-300 flex items-start gap-2.5 leading-relaxed">
                  <span className="text-brand-purple mt-1 shrink-0">✦</span>
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Detailed scoring indicators */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Granular Score Breakdown</h4>
          <div className="space-y-4">
            {scores.map((sc, idx) => (
              <div key={idx} className="glass-panel p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white font-display">{sc.label}</span>
                    <span className="text-[10px] font-black bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5 rounded">
                      Score: {sc.val}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{sc.feedback}</p>
                </div>

                <div className="shrink-0 w-full md:w-32 bg-slate-950/60 h-2.5 rounded-full overflow-hidden border border-white/[0.03]">
                  <div className={`h-full rounded-full`} style={{ width: `${sc.val}%`, backgroundColor: sc.val >= 80 ? "#10b981" : sc.val >= 60 ? "#f59e0b" : "#ef4444" }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Fallback View (just nice raw lists)
  const renderFallback = (d: any) => {
    return (
      <div className="glass-panel p-6 rounded-2xl print-card">
        <h4 className="text-base font-bold font-display text-white mb-4">Startup Brief Structure</h4>
        <div className="space-y-4">
          {Object.keys(d).map((key) => (
            <div key={key} className="border-b border-white/5 pb-3">
              <span className="text-xs uppercase font-bold text-brand-purple tracking-widest">{key.replace(/_/g, " ")}</span>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                {typeof d[key] === "object" ? JSON.stringify(d[key], null, 2) : String(d[key])}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Viewer Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 no-print shadow-xl">
        <div className="flex-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-slate-950" />
          </div>

          <div className="flex-1 min-w-0">
            {isEditingTitle ? (
              <div className="flex items-center gap-1.5 w-full max-w-md">
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveTitle()}
                  className="bg-slate-900 border border-brand-purple/40 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand-purple w-full font-bold"
                  disabled={isUpdating}
                  autoFocus
                />
                <button
                  onClick={handleSaveTitle}
                  className="bg-brand-purple hover:bg-brand-violet text-white p-1.5 rounded-lg shrink-0 transition-colors"
                  disabled={isUpdating}
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setEditedTitle(report.title);
                    setIsEditingTitle(false);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg shrink-0 transition-colors"
                  disabled={isUpdating}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group max-w-full">
                <h3 className="text-base font-bold text-white font-display truncate leading-tight flex-1">
                  {report.title}
                </h3>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-200 transition-all p-1"
                  title="Rename analysis"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
              <span className="font-semibold text-slate-300">{report.business_name}</span>
              <span className="text-slate-700">|</span>
              <span>{report.industry}</span>
              <span className="text-slate-700">|</span>
              <span>{new Date(report.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Action button rails */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <button
            onClick={handleToggleFavorite}
            className={`p-2 rounded-xl border transition-all ${
              report.is_favorite
                ? "bg-rose-500/10 border-rose-500/20 text-rose-500 hover:bg-rose-500/20"
                : "bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
            title={report.is_favorite ? "Remove favorite" : "Pin/Add to favorites"}
          >
            <Heart className="w-4 h-4 fill-current" />
          </button>

          <button
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10 transition-all"
            title="Copy formatted markdown text"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            onClick={handlePrint}
            className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10 transition-all"
            title="Export / Print to PDF"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDuplicate(report.id)}
            className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10 transition-all"
            title="Duplicate Report"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <div className="h-6 w-px bg-white/5 mx-1"></div>

          <button
            onClick={() => onDelete(report.id)}
            className="p-2 rounded-xl bg-slate-900/40 border border-rose-500/10 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all"
            title="Delete analysis permanently"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Analysis Body */}
      <div className="relative">
        {/* Subtle decorative background blur glow behind the active report */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[70%] h-80 bg-brand-purple/5 rounded-full blur-[120px] pointer-events-none no-print"></div>
        {renderModuleReport()}
      </div>
    </div>
  );
}
