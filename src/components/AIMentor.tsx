import { useState, useEffect, useRef } from "react";
import { ChatMessage } from "../types.js";
import { 
  Send, Sparkles, MessageSquare, Trash2, Copy, Check, Info, 
  HelpCircle, Rocket, Shield, Presentation, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIMentorProps {
  token: string;
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
  hasPro: boolean;
  onUpgradeToPro: () => void;
}

const STARTER_TOPICS = [
  {
    title: "Venture Capital Funding",
    prompt: "How do I raise a pre-seed round? What valuation and dilution ranges are common for SaaS startups today?",
    icon: Rocket,
    color: "text-amber-400 bg-amber-500/10"
  },
  {
    title: "Equity & Cofounder Splits",
    prompt: "How do I structure a fair equity split with my technical cofounder? Can you outline standard vesting schedules?",
    icon: Shield,
    color: "text-brand-cyan bg-brand-cyan/10"
  },
  {
    title: "Elevator Pitch Polish",
    prompt: "Can you help me refine my elevator pitch? I want it to sound compelling to institutional early-stage angels.",
    icon: Presentation,
    color: "text-brand-purple bg-brand-purple/10"
  }
];

export default function AIMentor({ token, onShowToast, hasPro, onUpgradeToPro }: AIMentorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from backend on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch("/api/chats", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) {
          const history = await res.json();
          setMessages(history);
        } else {
          console.error("Failed to load chat history");
        }
      } catch (err) {
        console.error("History fetch error:", err);
      }
    }
    loadHistory();
  }, [token]);

  // Scroll to bottom on updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle message sending
  const handleSendMessage = async (msgText: string) => {
    if (!msgText.trim() || isLoading) return;
    
    const userMsgCount = messages.filter(m => m.role === "user").length;
    if (!hasPro && userMsgCount >= 3) {
      onShowToast("Free limit reached. Please upgrade to Pro to unlock unlimited consultation.", "info");
      return;
    }

    setInput("");
    setIsLoading(true);

    // Optimistically add user's message to view
    const tempUserMsg: ChatMessage = {
      id: "temp-u-" + Date.now(),
      user_id: "",
      role: "user",
      content: msgText,
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: msgText })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to communicate with AI Mentor.");
      }

      const data = await res.json();
      
      // Update list with true server-saved messages
      setMessages((prev) => 
        prev.filter(m => m.id !== tempUserMsg.id).concat([data.userMessage, data.aiMessage])
      );
    } catch (err: any) {
      onShowToast(err.message || "Could not connect to mentor.", "error");
      // Remove optimistic msg if failed
      setMessages((prev) => prev.filter(m => m.id !== tempUserMsg.id));
    } finally {
      setIsLoading(false);
    }
  };

  // Clear chat history
  const handleClearHistory = async () => {
    if (messages.length === 0) return;
    if (!window.confirm("Are you sure you want to clear your conversation history with the mentor?")) return;

    try {
      const res = await fetch("/api/chats", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        setMessages([]);
        onShowToast("Chat history cleared.", "success");
      } else {
        onShowToast("Failed to clear history.", "error");
      }
    } catch (err) {
      onShowToast("Error communicating with server.", "error");
    }
  };

  // Copy message bubble text
  const handleCopyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    onShowToast("Message copied to clipboard.", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch h-[calc(100vh-180px)] max-h-[750px] min-h-[500px]">
      
      {/* 1. LEFT PANEL: ADVISOR PROFILE, TOPICS & METRICS */}
      <div className="lg:col-span-4 flex flex-col justify-between space-y-4 no-print h-full">
        <div className="glass-panel p-5 rounded-2xl flex-1 flex flex-col justify-between gap-5 overflow-y-auto">
          <div className="space-y-5">
            {/* Profile Header */}
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shrink-0 shadow-lg shadow-brand-purple/10">
                <Sparkles className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white font-display leading-tight">FounderOS AI Mentor</h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[9px] text-brand-cyan uppercase tracking-widest font-extrabold">Active 24/7 • Advisor Team</span>
                </div>
              </div>
            </div>

            {/* Coach Bio */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Advisor Profile</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                A private startup strategist programmed to break down complex business theories into simple, actionable steps. Zero jargon, maximum clarity.
              </p>
            </div>

            {/* Core Capabilities */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Expertise Spheres</span>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5 text-center hover:border-brand-purple/20 transition-colors">
                  <span className="text-[10px] font-bold text-slate-300 block">Funding Guidance</span>
                </div>
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5 text-center hover:border-brand-purple/20 transition-colors">
                  <span className="text-[10px] font-bold text-slate-300 block">Equity splits</span>
                </div>
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5 text-center hover:border-brand-purple/20 transition-colors">
                  <span className="text-[10px] font-bold text-slate-300 block">Budget models</span>
                </div>
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5 text-center hover:border-brand-purple/20 transition-colors">
                  <span className="text-[10px] font-bold text-slate-300 block">Simple Marketing</span>
                </div>
              </div>
            </div>
          </div>

          {/* Discussion starters list */}
          <div className="space-y-2.5">
            <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
              Quick Discussion Topics
            </div>
            <div className="space-y-1.5">
              {STARTER_TOPICS.map((topic, idx) => {
                const Icon = topic.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(topic.prompt)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/5 hover:border-brand-purple/30 transition-all flex items-center gap-2.5 group cursor-pointer"
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${topic.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors truncate">
                        {topic.title}
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-white transition-colors shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secure details */}
          <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5 flex items-start gap-2 text-[10px] text-slate-400 mt-auto">
            <Info className="w-3.5 h-3.5 text-brand-purple shrink-0 mt-0.5" />
            <span className="leading-relaxed">All chat metrics and transcripts are isolated in private workspace sandboxes.</span>
          </div>
        </div>
      </div>

      {/* 2. RIGHT PANEL: IMMERSIVE CHAT WINDOW */}
      <div className="lg:col-span-8 flex flex-col h-full bg-slate-950/40 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden shadow-2xl relative">
        {/* Chat window Header */}
        <div className="shrink-0 p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-purple" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Active Consultation Lounge</span>
          </div>

          {messages.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-rose-400 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all font-semibold cursor-pointer"
              title="Wipe conversation logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat Log</span>
            </button>
          )}
        </div>

        {/* Chat Messages Log Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col justify-center max-w-md mx-auto text-center space-y-6 py-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-3xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center relative">
                  <MessageSquare className="w-8 h-8 text-brand-purple animate-bounce" />
                  <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-brand-cyan"></div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-lg font-bold font-display text-white">Consult your AI Startup Mentor</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Unlock instant access to your private cofounder advisor. Talk about funding pitches, co-founder equity, simplified marketing lists, and budget scaling in complete privacy.
                </p>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 text-left text-xs space-y-2.5 text-slate-300">
                <div className="font-bold text-white flex items-center gap-1 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-cyan" />
                  Click to ask instantly:
                </div>
                <div className="space-y-2">
                  {[
                    "How do cofounder vesting schedules work in India or USA?",
                    "Can you give me 3 simple offline marketing ideas for my local grocery delivery?",
                    "How do I explain my tech SaaS business to someone who does not use computers?"
                  ].map((q, qIdx) => (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="w-full text-left p-2.5 rounded-lg bg-slate-900/40 hover:bg-brand-purple/10 border border-white/5 hover:border-brand-purple/20 transition-all text-slate-300 hover:text-white text-[11px] leading-relaxed cursor-pointer block"
                    >
                      "{q}"
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-4xl mx-auto">
              {messages.map((msg) => {
                const isAi = msg.role === "model";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${isAi ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                  >
                    {/* Bubble Container */}
                    <div
                      className={`p-4 rounded-2xl relative group border shadow-md leading-relaxed text-sm ${
                        isAi
                          ? "bg-slate-900/60 border-white/5 text-slate-100 rounded-tl-none"
                          : "bg-brand-purple/20 border-brand-purple/30 text-white rounded-tr-none"
                      }`}
                    >
                      {/* Copy action on hover for AI responses */}
                      {isAi && (
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-slate-950/80 text-slate-400 hover:text-white transition-all border border-white/5 cursor-pointer"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      {/* Content render - formats standard bullets, lists, and spacing nicely */}
                      <div className="space-y-2 whitespace-pre-wrap font-sans text-xs sm:text-sm">
                        {msg.content.split("\n").map((line, lIdx) => {
                          const trimmed = line.trim();
                          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                            return (
                              <div key={lIdx} className="flex gap-2 pl-2">
                                <span className="text-brand-cyan shrink-0">•</span>
                                <span>{trimmed.substring(2)}</span>
                              </div>
                            );
                          }
                          if (trimmed.match(/^\d+\.\s/)) {
                            const idx = trimmed.indexOf(" ");
                            return (
                              <div key={lIdx} className="flex gap-2 pl-2">
                                <span className="text-brand-purple font-bold shrink-0">{trimmed.substring(0, idx)}</span>
                                <span>{trimmed.substring(idx + 1)}</span>
                              </div>
                            );
                          }
                          return <p key={lIdx} className={trimmed === "" ? "h-2" : ""}>{line}</p>;
                        })}
                      </div>
                      
                      <span className="block text-[9px] text-slate-500 mt-2 text-right">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              
              {/* Loading AI block */}
              {isLoading && (
                <div className="flex gap-3 max-w-[85%] mr-auto">
                  <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl rounded-tl-none text-slate-100">
                    <div className="flex items-center gap-1.5 py-1">
                      <span className="w-2 h-2 rounded-full bg-brand-purple animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 rounded-full bg-brand-cyan animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 rounded-full bg-brand-purple animate-bounce"></span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Message Input Controls or Limit Reached Alert */}
        {!hasPro && messages.filter(m => m.role === "user").length >= 3 ? (
          <div className="shrink-0 p-4 border-t border-white/5 bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                <Shield className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Free Consultation Limit Reached (3/3)</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Upgrade to Founder Pro for Rs. 499 to get unlimited cofounder chats.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onUpgradeToPro}
              className="w-full sm:w-auto bg-brand-purple hover:bg-brand-violet text-white text-xs font-extrabold px-4 py-2 rounded-xl transition-all shadow-md shadow-brand-purple/20 cursor-pointer shrink-0"
            >
              Upgrade to Pro (Rs. 499)
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim() !== "") handleSendMessage(input);
            }}
            className="shrink-0 p-3 sm:p-4 border-t border-white/5 bg-slate-900/40 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your private mentor any business questions..."
              className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-500 transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="bg-brand-purple hover:bg-brand-violet disabled:opacity-50 text-white p-3 rounded-xl transition-all font-bold cursor-pointer shrink-0"
              disabled={isLoading || input.trim() === ""}
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
