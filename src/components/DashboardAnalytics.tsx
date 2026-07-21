import { Report } from "../types.js";
import { STARTUP_MODULES } from "./ModuleConfig.js";
import { TrendingUp, Award, Calendar, FolderHeart } from "lucide-react";

interface AnalyticsProps {
  reports: Report[];
  onNavigate?: (filter: string, search?: string) => void;
}

export default function DashboardAnalytics({ reports, onNavigate }: AnalyticsProps) {
  // 1. Calculate general KPIs
  const totalGenerated = reports.length;
  const favoritesCount = reports.filter((r) => r.is_favorite).length;
  
  // Calculate unique industries count
  const industries = reports.map((r) => r.industry);
  const uniqueIndustries = Array.from(new Set(industries)).filter(Boolean);
  const topIndustry = uniqueIndustries.length > 0 
    ? uniqueIndustries.reduce((a, b) => 
        industries.filter((i) => i === a).length >= industries.filter((i) => i === b).length ? a : b
      )
    : "No Data";

  // Calculate most active module
  // Extract module name from report title or prompt
  const getReportModuleType = (r: Report) => {
    if (r.prompt.includes("validator") || r.title.includes("Validation")) return "validator";
    if (r.prompt.includes("swot") || r.title.includes("SWOT")) return "swot";
    if (r.prompt.includes("roadmap") || r.title.includes("Roadmap")) return "roadmap";
    if (r.prompt.includes("marketing") || r.title.includes("Marketing")) return "marketing";
    if (r.prompt.includes("pricing") || r.title.includes("Pricing")) return "pricing";
    if (r.prompt.includes("persona") || r.title.includes("Persona")) return "persona";
    if (r.prompt.includes("risk") || r.title.includes("Risk")) return "risk";
    if (r.prompt.includes("competitor") || r.title.includes("Competitor")) return "competitor";
    if (r.prompt.includes("pitch") || r.title.includes("Pitch")) return "pitch";
    return "validator";
  };

  const moduleCounts = reports.reduce((acc, r) => {
    const type = getReportModuleType(r);
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topModuleKey = Object.keys(moduleCounts).length > 0
    ? Object.keys(moduleCounts).reduce((a, b) => moduleCounts[a] >= moduleCounts[b] ? a : b)
    : "";
  const topModule = STARTUP_MODULES.find((m) => m.id === topModuleKey)?.title || "None Generated";

  // 2. Prepare Month-over-Month Chart Data (mock fallback, plus real calculation)
  // Let's bucket reports of the last 6 months
  const monthsList = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonthIdx = new Date().getMonth();
  // Get last 6 months in chronological order
  const last6Months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(currentMonthIdx - 5 + i);
    return {
      monthName: monthsList[d.getMonth()],
      year: d.getFullYear(),
      count: 0,
    };
  });

  reports.forEach((r) => {
    const date = new Date(r.created_at);
    const m = date.getMonth();
    const y = date.getFullYear();
    const bucket = last6Months.find((b) => b.monthName === monthsList[m] && b.year === y);
    if (bucket) bucket.count++;
  });

  // Make sure we have a nice upward mock curve if there are few items to showcase beautifully, but reflect real if active
  const chartData = last6Months.map((m, idx) => {
    // If user has zero reports, display a premium preview trend line
    const realCount = m.count;
    const basePreviewVal = [3, 5, 8, 14, 11, 18][idx];
    return {
      label: m.monthName,
      value: totalGenerated > 0 ? realCount : basePreviewVal,
    };
  });

  // 3. Prepare Module Share Pie Chart (Donut SVG breakdown)
  const modulesBreakdown = STARTUP_MODULES.map((m) => {
    const count = moduleCounts[m.id] || 0;
    return {
      name: m.title.split(" ")[0], // short name
      fullName: m.title,
      count,
      color: m.id === "validator" ? "#10b981" 
           : m.id === "swot" ? "#3b82f6" 
           : m.id === "roadmap" ? "#8b5cf6" 
           : m.id === "marketing" ? "#f97316"
           : m.id === "pricing" ? "#f59e0b"
           : m.id === "persona" ? "#14b8a6"
           : m.id === "risk" ? "#ef4444"
           : m.id === "competitor" ? "#0ea5e9"
           : "#ec4899",
    };
  });

  const totalModuleRuns = totalGenerated > 0 ? totalGenerated : 10; // Use mock sum if zero
  const activeModules = totalGenerated > 0 
    ? modulesBreakdown.filter((m) => m.count > 0)
    : [
        { name: "Validate", count: 4, color: "#10b981", fullName: "Idea Validator" },
        { name: "SWOT", count: 2, color: "#3b82f6", fullName: "SWOT Assessment" },
        { name: "Roadmap", count: 2, color: "#8b5cf6", fullName: "Launch Roadmap" },
        { name: "Marketing", count: 2, color: "#f97316", fullName: "Marketing Planner" },
      ];

  // Calculate donut path parameters
  let cumulativePercent = 0;
  const donutSegments = activeModules.map((m) => {
    const percent = m.count / (totalGenerated > 0 ? totalGenerated : 10);
    const startPercent = cumulativePercent;
    cumulativePercent += percent;
    return {
      ...m,
      startPercent,
      endPercent: cumulativePercent,
    };
  });

  function getCoordinatesForPercent(percent: number) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  }

  // 4. Prepare Industry Breakdown (Bar Chart representation)
  const industryCounts = reports.reduce((acc, r) => {
    acc[r.industry] = (acc[r.industry] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const industryData = Object.keys(industryCounts).length > 0
    ? Object.keys(industryCounts).map((key) => ({ name: key, count: industryCounts[key] }))
    : [
        { name: "SaaS", count: 5 },
        { name: "AI Tech", count: 3 },
        { name: "Fintech", count: 2 },
        { name: "E-commerce", count: 1 },
      ];

  const maxIndustryCount = Math.max(...industryData.map((d) => d.count), 1);

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div 
          onClick={() => onNavigate?.("all", "")}
          className="glass-card p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-32 cursor-pointer hover:border-brand-purple/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 group"
          title="Click to view all reports"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/10 rounded-full blur-2xl group-hover:bg-brand-purple/15 transition-colors"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider group-hover:text-white transition-colors">Reports Created</span>
            <TrendingUp className="w-5 h-5 text-brand-purple group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-bold font-display tracking-tight text-white">{totalGenerated}</div>
            <p className="text-xs text-slate-400 mt-1">Stored in Cloud Workspace</p>
          </div>
        </div>

        {/* KPI 2 */}
        <div 
          onClick={() => onNavigate?.("favorites", "")}
          className="glass-card p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-32 cursor-pointer hover:border-brand-cyan/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 group"
          title="Click to view pinned files"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/10 rounded-full blur-2xl group-hover:bg-brand-cyan/15 transition-colors"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider group-hover:text-white transition-colors">Pinned & Favs</span>
            <FolderHeart className="w-5 h-5 text-brand-cyan group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-bold font-display tracking-tight text-white">{favoritesCount}</div>
            <p className="text-xs text-slate-400 mt-1">Quick-access business files</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div 
          className="glass-card p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-32 border border-white/5"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Industry</span>
            <Award className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-lg font-bold font-display tracking-tight text-white line-clamp-1">{topIndustry}</div>
            <p className="text-xs text-slate-400 mt-1">Main focus sector</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div 
          className="glass-card p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-32 border border-white/5"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-fuchsia-500/10 rounded-full blur-2xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Module</span>
            <Calendar className="w-5 h-5 text-fuchsia-400" />
          </div>
          <div>
            <div className="text-lg font-bold font-display tracking-tight text-white line-clamp-1">{topModule}</div>
            <p className="text-xs text-slate-400 mt-1">Most queried AI generator</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Monthly Usage SVG Curved Area Chart */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white font-display">Monthly Usage Progression</h3>
              <p className="text-xs text-slate-400">Activity index metrics over past 6 months</p>
            </div>
            {totalGenerated === 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
                Preview Data
              </span>
            )}
          </div>

          {/* SVG Area Chart */}
          <div className="h-56 w-full flex items-end relative mt-2">
            <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="150" x2="500" y2="150" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="0" y1="50" x2="500" y2="50" stroke="#1e293b" strokeDasharray="3,3" />

              {/* Drawing curve */}
              {(() => {
                const maxVal = Math.max(...chartData.map((d) => d.value), 4);
                const points = chartData.map((d, i) => {
                  const x = (i / (chartData.length - 1)) * 480 + 10;
                  const y = 180 - (d.value / maxVal) * 140;
                  return { x, y };
                });

                // Path string
                let d = `M ${points[0].x} ${points[0].y}`;
                for (let i = 1; i < points.length; i++) {
                  // Smooth cubic curve calculation
                  const cpX1 = points[i - 1].x + 40;
                  const cpY1 = points[i - 1].y;
                  const cpX2 = points[i].x - 40;
                  const cpY2 = points[i].y;
                  d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
                }

                const dArea = `${d} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

                return (
                  <>
                    {/* Area fill */}
                    <path d={dArea} fill="url(#areaGrad)" />
                    {/* Glowing stroke line */}
                    <path d={d} fill="none" stroke="url(#lineGrad)" strokeWidth="3.5" filter="url(#glowFilter)" />

                    {/* Nodes and Labels */}
                    {points.map((pt, i) => (
                      <g key={i}>
                        <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" className="transition-all hover:scale-150 cursor-pointer" />
                        <text x={pt.x} y={pt.y - 12} fill="#cbd5e1" fontSize="10" fontWeight="bold" textAnchor="middle">
                          {chartData[i].value}
                        </text>
                        <text x={pt.x} y="195" fill="#64748b" fontSize="11" textAnchor="middle">
                          {chartData[i].label}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* Right: Module Breakdown Pie Chart */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-semibold text-white font-display">Module Utilization</h3>
              {totalGenerated === 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
                  Preview
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mb-4">Breakdown of analytical modules runs</p>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            {/* SVG Ring Donut */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full h-full -rotate-90">
                {donutSegments.length === 0 ? (
                  <circle cx="0" cy="0" r="0.8" fill="none" stroke="#1e293b" strokeWidth="0.3" />
                ) : (
                  donutSegments.map((segment, idx) => {
                    const [startX, startY] = getCoordinatesForPercent(segment.startPercent);
                    const [endX, endY] = getCoordinatesForPercent(segment.endPercent);
                    const largeArcFlag = segment.endPercent - segment.startPercent > 0.5 ? 1 : 0;
                    
                    // Arc path
                    const pathData = `
                      M ${startX * 0.8} ${startY * 0.8}
                      A 0.8 0.8 0 0 1 ${endX * 0.8} ${endY * 0.8}
                    `;
                    
                    return (
                      <path
                        key={idx}
                        d={pathData}
                        fill="none"
                        stroke={segment.color}
                        strokeWidth="0.3"
                        className="transition-all hover:stroke-[0.35] cursor-pointer"
                        title={`${segment.fullName}: ${segment.count}`}
                      />
                    );
                  })
                )}
              </svg>
              <div className="absolute flex flex-col items-center text-center">
                <span className="text-2xl font-bold font-display text-white">{totalGenerated}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Reports</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full grid grid-cols-2 gap-2 mt-5">
              {donutSegments.map((seg, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }}></span>
                  <span className="truncate flex-1">{seg.name}</span>
                  <span className="font-semibold text-slate-400 text-[10px] bg-white/5 px-1.5 py-0.5 rounded">
                    {seg.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Industry Distribution (Horizontal Bar Indicators) */}
      <div className="glass-card p-6 rounded-2xl">
        <h3 className="text-base font-semibold text-white mb-2 font-display">Target Industries Coverage</h3>
        <p className="text-xs text-slate-400 mb-6">Vertical coverage and frequency across all generated startups</p>

        <div className="space-y-4">
          {industryData.map((ind, idx) => {
            const widthPct = Math.max((ind.count / maxIndustryCount) * 100, 8);
            const hue = (idx * 50) % 360;
            return (
              <div key={idx} className="flex items-center gap-4">
                <span className="w-28 text-xs font-medium text-slate-300 truncate text-left">{ind.name}</span>
                <div className="flex-1 h-3.5 bg-slate-900 rounded-full overflow-hidden border border-white/[0.03] relative">
                  <div
                    className="h-full rounded-full transition-all duration-1000 relative"
                    style={{
                      width: `${widthPct}%`,
                      background: `linear-gradient(90deg, hsla(${hue}, 85%, 60%, 0.5) 0%, hsla(${hue}, 90%, 50%, 0.8) 100%)`,
                      boxShadow: `0 0 10px hsla(${hue}, 90%, 50%, 0.3)`
                    }}
                  ></div>
                </div>
                <span className="w-8 text-right text-xs font-bold text-slate-400 bg-white/5 py-0.5 px-1.5 rounded">
                  {ind.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
