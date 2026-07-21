import { useState, useEffect } from "react";
import { Report } from "./types.js";
import LandingPage from "./components/LandingPage.js";
import AuthPages from "./components/AuthPages.js";
import AIWorkspace from "./components/AIWorkspace.js";
import AIMentor from "./components/AIMentor.js";
import DashboardAnalytics from "./components/DashboardAnalytics.js";
import MyReportsLibrary from "./components/MyReportsLibrary.js";
import { ToastProvider, useToast } from "./components/Notifications.js";
import { 
  Rocket, LayoutDashboard, Compass, MessageSquare, LogOut, 
  Plus, Laptop, FolderGit2, User, ChevronRight, Play, Server, FileText, Heart,
  Menu, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function RootApp() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("fos_token"));
  const [user, setUser] = useState<{ id: string; email: string; full_name: string } | null>(() => {
    const saved = localStorage.getItem("fos_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation: "landing" | "login" | "signup" | "dashboard" | "workspace" | "mentor" | "reports"
  const [view, setView] = useState<"landing" | "login" | "signup" | "dashboard" | "workspace" | "mentor" | "reports">("landing");
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isFetchingReports, setIsFetchingReports] = useState(false);
  
  // Plan/Premium status gating
  const [hasPro, setHasPro] = useState<boolean>(() => localStorage.getItem("fos_has_pro") === "true");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleBuyPro = () => {
    localStorage.setItem("fos_has_pro", "true");
    setHasPro(true);
    showToast("Successfully upgraded to Founder Pro Plan! All premium co-pilot features and mentor capabilities are now fully unlocked.", "success");
  };

  // Dashboard navigation shortcuts
  const [workspaceFilter, setWorkspaceFilter] = useState<string>("all");
  const [workspaceSearch, setWorkspaceSearch] = useState<string>("");

  const { showToast } = useToast();

  // Load reports from server
  const fetchReports = async (activeToken?: string) => {
    const queryToken = activeToken || token;
    if (!queryToken) return;

    setIsFetchingReports(true);
    try {
      const res = await fetch("/api/reports", {
        headers: {
          Authorization: `Bearer ${queryToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      } else if (res.status === 401) {
        // Token expired/invalid - clear state
        handleLogout();
        showToast("Your session has expired. Please sign in again.", "info");
      }
    } catch (err) {
      console.error("Error loading reports directory:", err);
    } finally {
      setIsFetchingReports(false);
    }
  };

  // Sync token to load database reports and set initial view
  useEffect(() => {
    if (token) {
      setView("dashboard");
      fetchReports(token);
    } else {
      setView("landing");
    }
  }, [token]);

  // Handle successful login/signup
  const handleAuthSuccess = (newToken: string, newUser: { id: string; email: string; full_name: string }) => {
    localStorage.setItem("fos_token", newToken);
    localStorage.setItem("fos_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setView("dashboard");
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("fos_token");
    localStorage.removeItem("fos_user");
    setToken(null);
    setUser(null);
    setReports([]);
    setSelectedReportId(null);
    setView("landing");
    showToast("Logged out of secure workspace.", "success");
  };

  // Switch to reports page with target report selected
  const handleOpenReportInWorkspace = (reportId: string) => {
    setWorkspaceFilter("all");
    setWorkspaceSearch("");
    setSelectedReportId(reportId);
    setView("reports");
  };

  // Open Co-Pilot blank form creator
  const handleCreateNewReport = () => {
    setWorkspaceFilter("all");
    setWorkspaceSearch("");
    setSelectedReportId(null);
    setView("workspace");
    showToast("AI Co-Pilot form ready for configuration.", "info");
  };

  // Switch to reports page with custom filter and search terms from Dashboard
  const handleNavigateWithFilter = (filter: string, search: string = "") => {
    setWorkspaceFilter(filter);
    setWorkspaceSearch(search);
    
    // Find the first matching report in the current reports state
    const matching = reports.filter((r) => {
      const matchesSearch = !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.business_name.toLowerCase().includes(search.toLowerCase()) ||
        r.industry.toLowerCase().includes(search.toLowerCase());
      
      if (!matchesSearch) return false;

      if (filter === "all") return true;
      if (filter === "favorites") return !!r.is_favorite;
      
      if (filter === "validator") return r.title.includes("Validation") || r.prompt.includes("validator");
      if (filter === "swot") return r.title.includes("SWOT") || r.prompt.includes("swot");
      if (filter === "roadmap") return r.title.includes("Roadmap") || r.prompt.includes("roadmap");
      if (filter === "marketing") return r.title.includes("Marketing") || r.prompt.includes("marketing");
      if (filter === "pricing") return r.title.includes("Pricing") || r.prompt.includes("pricing");
      if (filter === "persona") return r.title.includes("Persona") || r.prompt.includes("persona");
      if (filter === "risk") return r.title.includes("Risk") || r.prompt.includes("risk");
      if (filter === "competitor") return r.title.includes("Competitor") || r.prompt.includes("competitor");
      if (filter === "pitch") return r.title.includes("Pitch") || r.prompt.includes("pitch");

      return true;
    });

    if (matching.length > 0) {
      setSelectedReportId(matching[0].id);
    } else {
      setSelectedReportId(null);
    }
    setView("reports");
  };

  // Unauthenticated states
  if (!token) {
    if (view === "login" || view === "signup") {
      return (
        <AuthPages
          initialMode={view}
          onAuthSuccess={handleAuthSuccess}
          onNavigateToLanding={() => setView("landing")}
        />
      );
    }
    return <LandingPage onNavigateTo={(target) => setView(target)} />;
  }

  return (
    <div className="flex h-screen bg-[#030712] text-slate-100 overflow-hidden font-sans">
      
      {/* 1. MOBILE DRAWER SIDEBAR */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden no-print">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Slide-in sidebar container */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="relative w-72 max-w-[80vw] h-full bg-slate-950 border-r border-white/5 flex flex-col justify-between p-5 z-10"
            >
              <div className="flex flex-col h-full min-h-0">
                {/* Header with Close Button */}
                <div className="flex items-center justify-between pb-5 border-b border-white/5 mb-4 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shrink-0">
                      <Rocket className="w-4.5 h-4.5 text-slate-950" />
                    </div>
                    <span className="text-sm font-black font-display text-white tracking-tight leading-none">FounderOS AI</span>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* User Identifier Box */}
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 mb-4 shrink-0">
                  <div className="w-8 h-8 rounded-full bg-slate-900 border border-brand-purple/20 flex items-center justify-center shrink-0 text-brand-purple font-black text-xs">
                    {user?.full_name?.charAt(0).toUpperCase() || "F"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-white truncate leading-tight">{user?.full_name}</div>
                    {hasPro ? (
                      <div className="text-[9px] text-emerald-400 uppercase tracking-widest font-extrabold mt-0.5">Pro Active Plan</div>
                    ) : (
                      <div className="text-[9px] text-amber-500 uppercase tracking-widest font-extrabold mt-0.5">Free Basic Plan</div>
                    )}
                  </div>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 space-y-1 overflow-y-auto min-h-0">
                  <button
                    onClick={() => {
                      setView("dashboard");
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      view === "dashboard"
                        ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                        : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <LayoutDashboard className="w-4 h-4 text-brand-purple" />
                      <span>Dashboard Overview</span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setView("workspace");
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      view === "workspace"
                        ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                        : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-brand-cyan" />
                      <span>AI Co-Pilot Playground</span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setView("reports");
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      view === "reports"
                        ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                        : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span>My Saved Reports</span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setView("mentor");
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      view === "mentor"
                        ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                        : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4 text-rose-400" />
                      <span>AI Startup Mentor</span>
                    </div>
                  </button>
                </nav>

                {/* Upgrade Box in Mobile */}
                {!hasPro && (
                  <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-br from-brand-purple/20 via-brand-cyan/5 to-slate-950 border border-brand-purple/20 space-y-2.5 shrink-0">
                    <div>
                      <div className="text-xs font-black text-white leading-tight">Unlock Premium Co-Pilot</div>
                      <p className="text-[10px] text-slate-400 leading-normal mt-1">Get infinite strategic generation & deep SWOT reviews.</p>
                    </div>
                    <button
                      onClick={() => {
                        handleBuyPro();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full bg-brand-purple hover:bg-brand-violet text-white text-[10.5px] font-extrabold py-2 rounded-lg transition-all cursor-pointer"
                    >
                      Upgrade to Pro (Rs. 499)
                    </button>
                  </div>
                )}

                {/* Logout */}
                <div className="mt-auto pt-4 border-t border-white/5 shrink-0">
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out Session</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 2. SECURE SIDEBAR LAYOUT (Desktop) */}
      <aside className="hidden md:flex w-64 border-r border-white/5 bg-slate-950/80 flex flex-col justify-between shrink-0 h-full no-print">
        <div className="flex-1 flex flex-col min-h-0">
          
          {/* Workspace Branding Header */}
          <div className="p-5 border-b border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shrink-0">
              <Rocket className="w-4.5 h-4.5 text-slate-950" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-black font-display text-white tracking-tight leading-none">FounderOS AI</h1>
            </div>
          </div>

          {/* User Identifier Box */}
          <div className="mx-3 my-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-900 border border-brand-purple/20 flex items-center justify-center shrink-0 text-brand-purple font-black text-xs">
              {user?.full_name?.charAt(0).toUpperCase() || "F"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-white truncate leading-tight">{user?.full_name}</div>
              {hasPro ? (
                <div className="text-[9px] text-emerald-400 uppercase tracking-widest font-extrabold mt-0.5">Pro Active Plan</div>
              ) : (
                <div className="text-[9px] text-amber-500 uppercase tracking-widest font-extrabold mt-0.5">Free Basic Plan</div>
              )}
            </div>
          </div>

          {/* Core Navigation menu */}
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
            <button
              onClick={() => setView("dashboard")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                view === "dashboard"
                  ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                  : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-brand-purple" />
                <span>Dashboard Overview</span>
              </div>
            </button>

            <button
              onClick={() => setView("workspace")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                view === "workspace"
                  ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                  : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-brand-cyan" />
                <span>AI Co-Pilot Playground</span>
              </div>
            </button>

            <button
              onClick={() => setView("reports")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                view === "reports"
                  ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                  : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>My Saved Reports</span>
              </div>
            </button>

            <button
              onClick={() => setView("mentor")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                view === "mentor"
                  ? "bg-brand-purple/10 border border-brand-purple/20 text-white font-bold"
                  : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-rose-400" />
                <span>AI Startup Mentor</span>
              </div>
            </button>
          </nav>

          {/* Upgrade Banner if not Pro */}
          {!hasPro && (
            <div className="mx-3 my-4 p-3.5 rounded-xl bg-gradient-to-br from-brand-purple/20 via-brand-cyan/5 to-slate-950 border border-brand-purple/20 shadow-lg shadow-brand-purple/5 space-y-2.5">
              <div>
                <div className="text-xs font-black text-white leading-tight">Unlock Premium Co-Pilot</div>
                <p className="text-[10px] text-slate-400 leading-normal mt-1">Get infinite strategic generation & deep SWOT reviews.</p>
              </div>
              <button
                onClick={handleBuyPro}
                className="w-full bg-brand-purple hover:bg-brand-violet text-white text-[10.5px] font-extrabold py-2 rounded-lg transition-all cursor-pointer shadow-md shadow-brand-purple/20"
              >
                Upgrade to Pro (Rs. 499)
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Footer diagnostic & logout */}
        <div className="p-3 border-t border-white/5 space-y-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN VIEW SHELL */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Subtle top horizontal bar overlay for active glow visual */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-brand-purple/10 via-brand-cyan/10 to-transparent pointer-events-none no-print"></div>

        {/* Global Page Header */}
        <header className="shrink-0 h-16 border-b border-white/5 bg-slate-900/10 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between no-print relative z-15">
          <div className="flex items-center gap-2">
            {/* Mobile Sidebar Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer mr-1"
              title="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-[10px] sm:text-xs uppercase font-black tracking-widest text-slate-500">
              Active Module
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
            <span className="text-xs font-bold text-white capitalize">
              {view === "dashboard" ? "Dashboard overview" : view === "workspace" ? "AI Co-Pilot forms" : "AI Mentor Advisor"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {view !== "workspace" && (
              <button
                onClick={handleCreateNewReport}
                className="bg-brand-purple hover:bg-brand-violet text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-brand-purple/10 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Analysis
              </button>
            )}
          </div>
        </header>

        {/* Main Content Workspace Container scrollbar */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar">
          
          <AnimatePresence mode="wait">
            {view === "dashboard" && (
              <motion.div
                key="dash"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Welcome Display Panel */}
                <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple to-brand-cyan"></div>
                  
                  <div className="max-w-2xl space-y-2">
                    <span className="text-xs font-bold uppercase text-brand-purple tracking-widest flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5 text-brand-cyan animate-pulse" /> Accelerated Portfolio Hub
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                      Deploy Autonomous Business Strategies
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed pt-1">
                      Welcome, <span className="text-slate-200 font-semibold">{user?.full_name}</span>. Start compiling investor-ready compliance assessments, launch roadmaps, competitor differentiations, and VC rating indexes in your private startup playground.
                    </p>
                  </div>
                </div>

                {/* Main Analytics Display */}
                <DashboardAnalytics reports={reports} onNavigate={handleNavigateWithFilter} />

                {/* Historical Recent Briefs Directory row */}
                {reports.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Recently Generated Startup Files</h4>
                      <button
                        onClick={() => setView("workspace")}
                        className="text-xs text-brand-purple hover:text-brand-cyan transition-colors font-semibold flex items-center gap-1"
                      >
                        View All Archives <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {reports.slice(0, 3).map((r) => (
                        <div
                          key={r.id}
                          className="glass-panel p-5 rounded-2xl relative overflow-hidden hover:border-brand-purple/30 group transition-all"
                        >
                          {r.is_favorite && (
                            <span className="absolute top-4 right-4 text-rose-500" title="Pinned favorite">
                              <Heart className="w-4 h-4 fill-current" />
                            </span>
                          )}

                          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center mb-4 text-brand-purple group-hover:text-brand-cyan transition-colors">
                            <FileText className="w-5 h-5" />
                          </div>

                          <h5 className="text-xs font-bold text-white font-display line-clamp-1">{r.title}</h5>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5 pt-2.5 border-t border-white/5">
                            <span className="font-semibold text-slate-400 truncate max-w-[120px]">{r.business_name}</span>
                            <button
                              onClick={() => handleOpenReportInWorkspace(r.id)}
                              className="text-brand-purple group-hover:text-white font-bold transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              Open <Play className="w-2.5 h-2.5 fill-current" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {view === "workspace" && (
              <motion.div
                key="workspace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AIWorkspace
                  token={token}
                  reports={reports}
                  onFetchReports={fetchReports}
                  onShowToast={showToast}
                  selectedReportId={selectedReportId}
                  onSelectReportId={setSelectedReportId}
                  initialFilter={workspaceFilter}
                  initialSearch={workspaceSearch}
                  hasPro={hasPro}
                  onUpgradeToPro={handleBuyPro}
                />
              </motion.div>
            )}

            {view === "reports" && (
              <motion.div
                key="reports"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <MyReportsLibrary
                  token={token}
                  reports={reports}
                  onFetchReports={fetchReports}
                  onShowToast={showToast}
                  initialFilter={workspaceFilter}
                  initialSearch={workspaceSearch}
                  initialSelectedReportId={selectedReportId}
                  onNavigateToCoPilot={() => setView("workspace")}
                />
              </motion.div>
            )}

            {view === "mentor" && (
              <motion.div
                key="mentor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AIMentor 
                  token={token} 
                  onShowToast={showToast} 
                  hasPro={hasPro}
                  onUpgradeToPro={handleBuyPro}
                />
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
      
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <RootApp />
    </ToastProvider>
  );
}
