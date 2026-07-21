import React, { useState, useEffect } from "react";
import { Report, ModuleType } from "../types.js";
import { STARTUP_MODULES } from "./ModuleConfig.js";
import { useToast } from "./Notifications.js";
import ReportViewer from "./ReportViewer.js";
import { 
  Search, Pin, Sparkles, Folder, ListFilter, Trash2, Heart, 
  ChevronRight, ArrowRight, Loader2, RefreshCw, FileText, Shield
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIWorkspaceProps {
  token: string;
  reports: Report[];
  onFetchReports: () => Promise<void>;
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
  selectedReportId: string | null;
  onSelectReportId: (id: string | null) => void;
  initialFilter?: string;
  initialSearch?: string;
  hasPro: boolean;
  onUpgradeToPro: () => void;
}

export default function AIWorkspace({
  token,
  reports,
  onFetchReports,
  onShowToast,
  selectedReportId,
  onSelectReportId,
  initialFilter = "all",
  initialSearch = "",
  hasPro,
  onUpgradeToPro,
}: AIWorkspaceProps) {
  // Selected module for generation
  const [activeModuleId, setActiveModuleId] = useState<ModuleType>("validator");
  
  // Search and filter inputs
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [filterType, setFilterType] = useState<"all" | "favorites" | "validator" | "swot" | "roadmap" | "marketing" | "pricing" | "persona" | "risk" | "competitor" | "pitch">("all");
  
  useEffect(() => {
    if (initialFilter) {
      // If the filter corresponds to one of the module types, set filterType to it.
      // Otherwise set it to "all".
      const validFilters = ["all", "favorites", "validator", "swot", "roadmap", "marketing", "pricing", "persona", "risk", "competitor", "pitch"];
      if (validFilters.includes(initialFilter)) {
        setFilterType(initialFilter as any);
      } else {
        setFilterType("all");
      }
    }
  }, [initialFilter]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);
  
  // Active form inputs state
  const [formInputs, setFormInputs] = useState<Record<string, string>>({});
  
  // Loading and generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");

  const activeModule = STARTUP_MODULES.find((m) => m.id === activeModuleId)!;

  // Sync initial form input states when active module changes
  useEffect(() => {
    const initialInputs: Record<string, string> = {};
    activeModule.fields.forEach((f) => {
      initialInputs[f.name] = f.type === "select" ? f.options?.[0] || "" : "";
    });
    setFormInputs(initialInputs);
  }, [activeModuleId]);

  // Filter and Search Reports
  const filteredReports = reports.filter((r) => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.industry.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterType === "all") return true;
    if (filterType === "favorites") return !!r.is_favorite;
    
    // Check if the report belongs to specific module type based on title/prompts
    if (filterType === "validator") return r.title.includes("Validation") || r.prompt.includes("validator");
    if (filterType === "swot") return r.title.includes("SWOT") || r.prompt.includes("swot");
    if (filterType === "roadmap") return r.title.includes("Roadmap") || r.prompt.includes("roadmap");
    if (filterType === "marketing") return r.title.includes("Marketing") || r.prompt.includes("marketing");
    if (filterType === "pricing") return r.title.includes("Pricing") || r.prompt.includes("pricing");
    if (filterType === "persona") return r.title.includes("Persona") || r.prompt.includes("persona");
    if (filterType === "risk") return r.title.includes("Risk") || r.prompt.includes("risk");
    if (filterType === "competitor") return r.title.includes("Competitor") || r.prompt.includes("competitor");
    if (filterType === "pitch") return r.title.includes("Pitch") || r.prompt.includes("pitch");

    return true;
  });

  // Handle Form Submission / Generation
  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!hasPro && activeModuleId !== "validator") {
      onShowToast("This is a premium Pro feature. Please buy the Founder Pro Plan to unlock.", "error");
      return;
    }
    
    // Double check fields
    for (const field of activeModule.fields) {
      if (field.required && !formInputs[field.name]?.trim()) {
        onShowToast(`Field "${field.label}" is required.`, "error");
        return;
      }
    }

    setIsGenerating(true);
    setGenerationStep("Deconstructing value proposition...");
    
    const steps = [
      "Benchmarking market size index...",
      "Analyzing scaling hurdles and risk profiles...",
      "Simulating VC scorecard ratings...",
      "Formatting strategic response payload...",
    ];

    // Smoothly rotate loading subtitles for premium feel
    const stepInterval = setInterval(() => {
      const nextStep = steps[Math.floor(Math.random() * steps.length)];
      setGenerationStep(nextStep);
    }, 3500);

    try {
      const res = await fetch(`/api/generate/${activeModuleId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formInputs),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Generation endpoint returned error.");
      }

      const generatedReport = await res.json();
      
      clearInterval(stepInterval);
      setGenerationStep("Compiling analysis portfolio...");

      // Reload reports and open active report
      await onFetchReports();
      onSelectReportId(generatedReport.id);
      onShowToast("Analysis generated and saved securely in cloud archives.", "success");
    } catch (err: any) {
      clearInterval(stepInterval);
      onShowToast(err.message || "Failed to generate AI analysis.", "error");
    } finally {
      setIsGenerating(false);
      setGenerationStep("");
    }
  };

  // CRUD handlers passed down to ReportViewer
  const handleUpdateReport = async (id: string, updates: Partial<Report>) => {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        await onFetchReports();
        onShowToast("Report metadata updated successfully.", "success");
      } else {
        onShowToast("Failed to update report.", "error");
      }
    } catch (err) {
      onShowToast("Connection error.", "error");
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this startup brief permanently? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        onSelectReportId(null);
        await onFetchReports();
        onShowToast("Startup brief deleted from cloud archives.", "success");
      } else {
        onShowToast("Failed to delete report.", "error");
      }
    } catch (err) {
      onShowToast("Connection error.", "error");
    }
  };

  const handleDuplicateReport = async (id: string) => {
    try {
      const res = await fetch(`/api/reports/${id}/duplicate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const duplicated = await res.json();
        await onFetchReports();
        onSelectReportId(duplicated.id);
        onShowToast("Report duplicated successfully.", "success");
      } else {
        onShowToast("Failed to duplicate report.", "error");
      }
    } catch (err) {
      onShowToast("Connection error.", "error");
    }
  };

  const handleCopyTextFeedback = (text: string) => {
    navigator.clipboard.writeText(text);
    onShowToast("Analysis copied to clipboard in markdown format.", "success");
  };

  const activeReport = reports.find((r) => r.id === selectedReportId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* 1. LEFT PANEL: SEARCH & SAVED BRIEFS DIRECTORY */}
      <div className="lg:col-span-3 space-y-4 no-print">
        <div className="glass-panel p-4 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Archives Directory</span>
            <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400 font-bold font-mono">
              {filteredReports.length} Files
            </span>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reports or startups..."
              className="w-full bg-slate-950 border border-white/5 hover:border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-purple transition-all"
            />
          </div>

          {/* Filtering Toggles */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-white/5 overflow-x-auto no-print">
            <button
              onClick={() => setFilterType("all")}
              className={`text-[10px] px-2.5 py-1 rounded-lg font-bold tracking-tight cursor-pointer whitespace-nowrap transition-all ${
                filterType === "all" ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              All Files
            </button>
            <button
              onClick={() => setFilterType("favorites")}
              className={`text-[10px] px-2.5 py-1 rounded-lg font-bold tracking-tight cursor-pointer whitespace-nowrap transition-all flex items-center gap-1 ${
                filterType === "favorites" ? "bg-rose-500/10 text-rose-400 border border-rose-500/10" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Heart className="w-3 h-3 fill-current text-rose-500" /> Pinned
            </button>
          </div>

          {/* Directory list */}
          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredReports.length === 0 ? (
              <div className="text-center py-8">
                <Folder className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                <p className="text-[10px] text-slate-500">No startup files found.</p>
              </div>
            ) : (
              filteredReports.map((r) => {
                const isSelected = r.id === selectedReportId;
                return (
                  <button
                    key={r.id}
                    onClick={() => onSelectReportId(r.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer relative group ${
                      isSelected
                        ? "bg-brand-purple/10 border-brand-purple/30 text-white"
                        : "bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/5 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {/* Tiny favorite dot */}
                    {r.is_favorite && (
                      <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                    )}

                    <div className="p-1.5 rounded-lg bg-slate-900 border border-white/5 text-brand-purple shrink-0 group-hover:text-brand-cyan transition-colors">
                      <FileText className="w-3.5 h-3.5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold truncate leading-snug">{r.title.split(" — ")[0]}</div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">
                        {r.title.split(" — ")[1] || "Brief analysis"}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {selectedReportId && (
            <button
              onClick={() => onSelectReportId(null)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-xl text-[10px] font-bold text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              + Create New Brief
            </button>
          )}
        </div>
      </div>

      {/* 2. MIDDLE/RIGHT PANEL: ACTIVE BRIEF GENERATION OR RENDER VIEWER */}
      <div className="lg:col-span-9 space-y-6">
        <AnimatePresence mode="wait">
          {isGenerating ? (
            /* SKELETON LOADING PROGRESSIVE ENGINE */
            <motion.div
              key="loader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="glass-panel p-10 rounded-3xl flex flex-col items-center justify-center text-center space-y-8 min-h-[500px]"
            >
              <div className="relative w-20 h-20 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-brand-purple animate-spin" />
                <div className="absolute inset-0 bg-brand-cyan/20 rounded-full blur-xl animate-pulse"></div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-brand-cyan uppercase tracking-widest flex items-center gap-1.5 justify-center">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Consulting FounderOS AI Engine
                </span>
                <h4 className="text-xl font-bold font-display text-white">Generating Strategic Startup Analysis</h4>
                
                {/* Rolling step feedback */}
                <p className="text-sm font-medium text-slate-400 font-mono">
                  {generationStep || "Warming up structured neural checkpoints..."}
                </p>
              </div>

              <div className="w-full max-w-sm bg-slate-950/60 h-2 border border-white/5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-brand-purple to-brand-cyan h-full rounded-full animate-pulse" style={{ width: "80%" }}></div>
              </div>

              <p className="text-[10px] text-slate-500 leading-normal max-w-xs leading-relaxed">
                This takes approximately 10-15 seconds. We are configuring the complete JSON schema structure to build visual timelines, SWOT blocks, and VC scorecards.
              </p>
            </motion.div>
          ) : activeReport ? (
            /* REPORT VIEWER */
            <motion.div
              key="viewer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ReportViewer
                report={activeReport}
                onUpdate={handleUpdateReport}
                onDelete={handleDeleteReport}
                onDuplicate={handleDuplicateReport}
                onCopyText={handleCopyTextFeedback}
              />
            </motion.div>
          ) : (
            /* SELECTION PANEL FOR NEW REPORT MODULE GENERATOR */
            <motion.div
              key="creator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Module cards index */}
              <div className="no-print">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-brand-purple" />
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Deploy Autonomous Startup Models</h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {STARTUP_MODULES.map((m) => {
                    const isActive = m.id === activeModuleId;
                    const isLocked = !hasPro && m.id !== "validator";
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveModuleId(m.id)}
                        className={`text-left p-3.5 rounded-xl border relative overflow-hidden transition-all duration-300 flex flex-col justify-between h-28 cursor-pointer transform hover:scale-[1.03] active:scale-[0.98] ${
                          isActive
                            ? "bg-gradient-to-br from-brand-purple/15 to-brand-cyan/5 border-brand-purple/60 text-white shadow-lg shadow-brand-purple/10"
                            : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-100 hover:border-brand-cyan/40 hover:bg-slate-900/40 hover:shadow-md hover:shadow-brand-cyan/5"
                        }`}
                      >
                        {isActive && (
                          <div className="absolute top-0 right-0 w-12 h-12 bg-brand-purple/15 rounded-full blur-md"></div>
                        )}
                        
                        {isLocked && (
                          <span className="absolute top-2.5 right-2.5 text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold px-1.5 py-0.5 rounded flex items-center gap-1">
                            <span>🔒 PRO</span>
                          </span>
                        )}

                        <span className={`text-[10px] uppercase font-extrabold tracking-wider ${isActive ? "text-brand-cyan" : "text-slate-500"}`}>
                          Module {STARTUP_MODULES.indexOf(m) + 1}
                        </span>
                        <div>
                          <h5 className="text-xs font-bold leading-snug font-display line-clamp-1">{m.title}</h5>
                          <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{m.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Module Input Form */}
              <div className="glass-panel p-6 rounded-3xl relative overflow-hidden border border-white/10">
                <div className="absolute top-0 right-0 w-48 h-48 bg-brand-purple/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple to-brand-cyan"></div>
                
                <div className="border-b border-white/5 pb-4 mb-6">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold font-display text-white">{activeModule.title}</h3>
                    {!hasPro && activeModuleId !== "validator" && (
                      <span className="text-[9px] bg-amber-500/15 border border-amber-500/25 text-amber-400 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">🔒 Premium Pro</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{activeModule.longDescription}</p>
                </div>

                {!hasPro && activeModuleId !== "validator" ? (
                  <div className="py-8 text-center max-w-md mx-auto space-y-5">
                    <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-500">
                      <Shield className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">Strategic Co-Pilot Module Locked</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        The <strong>{activeModule.title}</strong> module is a pro strategy analysis brief. Upgrade today to unlock detailed market modeling, compliance indexes, and competitive risk assessment benchmarks.
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={onUpgradeToPro}
                        className="bg-brand-purple hover:bg-brand-violet text-white text-xs font-black px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand-purple/20 cursor-pointer w-full"
                      >
                        Unlock All Pro Features (Rs. 499)
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Form Elements */
                  <form onSubmit={handleGenerateReport} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeModule.fields.map((field) => {
                      const isFullWidth = field.type === "textarea" || activeModule.fields.length === 1;
                      return (
                        <div
                          key={field.name}
                          className={`space-y-1.5 ${isFullWidth ? "md:col-span-2" : ""}`}
                        >
                          <label className="text-xs font-semibold text-slate-300">
                            {field.label} {field.required && <span className="text-rose-400">*</span>}
                          </label>

                          {field.type === "textarea" ? (
                            <textarea
                              rows={4}
                              value={formInputs[field.name] || ""}
                              onChange={(e) => setFormInputs({ ...formInputs, [field.name]: e.target.value })}
                              placeholder={field.placeholder}
                              className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-700 transition-all leading-relaxed"
                              required={field.required}
                            />
                          ) : field.type === "select" ? (
                            <div className="relative">
                              <select
                                value={formInputs[field.name] || ""}
                                onChange={(e) => setFormInputs({ ...formInputs, [field.name]: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all appearance-none cursor-pointer"
                                required={field.required}
                              >
                                {(field.options || []).map((opt) => (
                                  <option key={opt} value={opt} className="bg-slate-950 text-slate-200">
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={formInputs[field.name] || ""}
                              onChange={(e) => setFormInputs({ ...formInputs, [field.name]: e.target.value })}
                              placeholder={field.placeholder}
                              className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-700 transition-all"
                              required={field.required}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Submission row */}
                  <div className="border-t border-white/5 pt-5 flex items-center justify-between gap-4">
                    <span className="text-[10px] text-slate-500 leading-normal flex items-center gap-1.5 max-w-sm">
                      <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
                      Results are automatically persisted in your private history database across all sessions.
                    </span>

                    <button
                      type="submit"
                      className="bg-gradient-to-r from-brand-purple to-brand-cyan hover:scale-[1.01] text-slate-950 font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 cursor-pointer text-xs"
                    >
                      Analyze startup idea
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
