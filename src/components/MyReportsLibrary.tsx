import React, { useState, useEffect } from "react";
import { Report } from "../types.js";
import { 
  Search, Pin, Trash2, Heart, FileText, ChevronLeft, Calendar, Building, Sparkles, FolderOpen, ArrowRight, Copy, Share2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReportViewer from "./ReportViewer.js";

interface MyReportsLibraryProps {
  token: string;
  reports: Report[];
  onFetchReports: () => Promise<void>;
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
  initialFilter?: string;
  initialSearch?: string;
  initialSelectedReportId?: string | null;
  onNavigateToCoPilot: () => void;
}

export default function MyReportsLibrary({
  token,
  reports,
  onFetchReports,
  onShowToast,
  initialFilter = "all",
  initialSearch = "",
  initialSelectedReportId = null,
  onNavigateToCoPilot,
}: MyReportsLibraryProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedLocalReportId, setSelectedLocalReportId] = useState<string | null>(initialSelectedReportId);

  useEffect(() => {
    if (initialSelectedReportId !== undefined) {
      setSelectedLocalReportId(initialSelectedReportId);
    }
  }, [initialSelectedReportId]);

  useEffect(() => {
    if (initialFilter) {
      setFilterType(initialFilter);
    }
  }, [initialFilter]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  // If a report is deleted, clear the local selection
  const activeReport = reports.find((r) => r.id === selectedLocalReportId);

  // Filter and Search Reports
  const filteredReports = reports.filter((r) => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.industry.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterType === "all") return true;
    if (filterType === "favorites") return !!r.is_favorite;
    
    // Check if the report belongs to specific module type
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

  // API handlers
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
        onShowToast("Report updated successfully.", "success");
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
        setSelectedLocalReportId(null);
        await onFetchReports();
        onShowToast("Startup brief deleted from archives.", "success");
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
        setSelectedLocalReportId(duplicated.id);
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

  const categories = [
    { id: "all", label: "All Archives" },
    { id: "favorites", label: "Pinned Only" },
    { id: "validator", label: "Idea Validation" },
    { id: "swot", label: "SWOT Analytics" },
    { id: "roadmap", label: "GTM Roadmaps" },
    { id: "marketing", label: "Marketing Campaigns" },
    { id: "pricing", label: "Pricing Structures" },
    { id: "persona", label: "User Personas" },
    { id: "risk", label: "Compliance & Risks" },
    { id: "competitor", label: "Competitor Audits" },
    { id: "pitch", label: "Elevator Pitches" },
  ];

  return (
    <div className="space-y-6">
      {activeReport ? (
        // RENDER INDIVIDUAL REPORT DETAILS WITH A GORGEOUS BACK BUTTON
        <div className="space-y-4">
          <button
            onClick={() => setSelectedLocalReportId(null)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/10 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Saved Reports Library</span>
          </button>

          <ReportViewer
            report={activeReport}
            onUpdate={handleUpdateReport}
            onDelete={handleDeleteReport}
            onDuplicate={handleDuplicateReport}
            onCopyText={handleCopyTextFeedback}
          />
        </div>
      ) : (
        // RENDER LIBRARY CATALOG OVERVIEW
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple to-brand-cyan"></div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase text-brand-purple tracking-widest flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-brand-cyan animate-pulse" /> Secure Startup Vault
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                  My Saved Reports & Strategic Briefs
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl">
                  Inspect, organize, and duplicate your private startup intelligence files. These strategies are compiled completely server-side and stored in your secure workspace.
                </p>
              </div>

              <button
                onClick={onNavigateToCoPilot}
                className="self-start md:self-auto bg-brand-purple hover:bg-brand-violet text-white text-xs font-extrabold px-5 py-3 rounded-xl transition-all shadow-lg shadow-brand-purple/20 cursor-pointer flex items-center gap-2"
              >
                <span>Generate New Brief</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search, filters & Catalog Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left sidebar filters */}
            <div className="lg:col-span-3 space-y-4">
              <div className="glass-panel p-4 rounded-2xl space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Search Catalog</label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search title, brand, industry..."
                      className="w-full bg-slate-950 border border-white/5 hover:border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-purple transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Filter by Category</label>
                  <div className="flex flex-col gap-1">
                    {categories.map((cat) => {
                      const isActive = filterType === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setFilterType(cat.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                            isActive 
                              ? "bg-brand-purple/15 border border-brand-purple/20 text-white font-bold" 
                              : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          {cat.id === "favorites" && (
                            <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Catalog Grid */}
            <div className="lg:col-span-9">
              {filteredReports.length === 0 ? (
                <div className="glass-panel p-12 text-center rounded-2xl space-y-4">
                  <div className="w-12 h-12 rounded-full bg-slate-950 border border-white/5 flex items-center justify-center mx-auto text-slate-600">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">No Strategic Briefs Found</h4>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                      Adjust your filter tags or search queries. If you haven't generated any briefs yet, open the Co-Pilot Playground to launch your first analysis!
                    </p>
                  </div>
                  <button
                    onClick={onNavigateToCoPilot}
                    className="bg-brand-purple/10 hover:bg-brand-purple/20 border border-brand-purple/20 text-brand-purple hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Go to Co-Pilot Playground
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredReports.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setSelectedLocalReportId(r.id)}
                      className="glass-panel p-5 rounded-2xl relative overflow-hidden border border-white/5 hover:border-brand-purple/40 hover:scale-[1.01] active:scale-[0.99] group cursor-pointer transition-all duration-300 flex flex-col justify-between h-[180px]"
                    >
                      {/* Top elements */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] uppercase tracking-widest bg-brand-purple/10 border border-brand-purple/20 px-2.5 py-0.5 rounded-full text-brand-cyan font-black">
                            {r.title.includes("Validation") ? "Validation" : 
                             r.title.includes("SWOT") ? "SWOT" :
                             r.title.includes("Roadmap") ? "Roadmap" :
                             r.title.includes("Marketing") ? "Marketing" :
                             r.title.includes("Pricing") ? "Pricing" :
                             r.title.includes("Persona") ? "Persona" :
                             r.title.includes("Risk") ? "Risk" :
                             r.title.includes("Competitor") ? "Competitor" :
                             r.title.includes("Pitch") ? "Pitch" : "Strategy"}
                          </span>
                          
                          {r.is_favorite && (
                            <span className="text-rose-500 animate-pulse">
                              <Heart className="w-4 h-4 fill-current" />
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-black font-display text-white mt-3 line-clamp-1 group-hover:text-brand-cyan transition-colors">
                          {r.title}
                        </h3>

                        <div className="flex items-center gap-4 text-xs text-slate-400 mt-2.5">
                          <div className="flex items-center gap-1.5 truncate">
                            <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span className="truncate font-semibold">{r.business_name}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom row metadata */}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-3 border-t border-white/5">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-600" />
                          <span>{new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>

                        <span className="text-brand-purple group-hover:text-white font-extrabold transition-colors flex items-center gap-1">
                          View Analysis <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
