"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface AIPanelProps {
  roomName: string;
}

export default function AIPanel({ roomName }: AIPanelProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "actions" | "qa">("summary");
  const [summary, setSummary] = useState("");
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [summaryRes, actionsRes] = await Promise.all([
          fetch(`${API_URL}/summary/${encodeURIComponent(roomName)}`),
          fetch(`${API_URL}/action-items/${encodeURIComponent(roomName)}`),
        ]);

        const summaryData = await summaryRes.json();
        const actionsData = await actionsRes.json();

        setSummary(summaryData.summary || "");
        setActionItems(actionsData.action_items || []);
      } catch (error) {
        console.error("Failed to fetch AI data:", error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [roomName]);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/question`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          room_name: roomName,
          question: question,
        }),
      });

      const data = await response.json();
      setAnswer(data.answer || "No answer available.");
    } catch (error) {
      console.error("Failed to ask question:", error);
      setAnswer("Failed to get answer. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full bg-transparent flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-white font-bold text-lg tracking-tight">AI Assistant</h2>
        </div>

        <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
          {["summary", "actions", "qa"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-white/40 hover:text-white/60 hover:bg-white/5"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar">
        {activeTab === "summary" && (
          <div className="bg-white/5 rounded-3xl p-5 border border-white/5 shadow-xl">
            <h3 className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">Rolling Summary</h3>
            {summary ? (
              <div className="text-sm text-white/80 leading-relaxed space-y-4">
                {summary.split('\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 animate-pulse">
                  <svg className="w-6 h-6 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                  </svg>
                </div>
                <p className="text-white/30 text-xs font-medium px-4">
                  Transcribing meeting context to generate your summary...
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "actions" && (
          <div className="space-y-4">
            {actionItems.length > 0 ? (
              actionItems.map((item, index) => (
                <div
                  key={index}
                  className="bg-white/5 rounded-2xl p-4 border border-white/5 flex gap-4 items-start group hover:bg-white/[0.08] transition-colors"
                >
                  <div className="mt-1 w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  </div>
                  <span className="text-sm text-white/80 leading-snug">{item}</span>
                </div>
              ))
            ) : (
              <div className="bg-white/5 rounded-3xl p-10 border border-white/5 text-center">
                <p className="text-white/30 text-xs font-medium">
                  No action items detected yet.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "qa" && (
          <div className="space-y-6">
            <form onSubmit={handleAskQuestion} className="relative group">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What was discussed about..."
                className="w-full px-5 py-4 bg-white/5 text-white rounded-3xl text-sm border border-white/5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-[#1A1D24] transition-all resize-none placeholder:text-white/20"
                rows={3}
              />
              <button
                type="submit"
                disabled={isLoading || !question.trim()}
                className="absolute bottom-3 right-3 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-0 disabled:scale-90 shadow-lg shadow-blue-600/30"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
            </form>

            {answer && (
              <div className="bg-blue-600/10 rounded-3xl p-5 border border-blue-500/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-widest">AI Response</h3>
                </div>
                <p className="text-sm text-white/90 leading-relaxed">{answer}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
