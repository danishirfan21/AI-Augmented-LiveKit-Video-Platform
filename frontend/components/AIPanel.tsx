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
    <div className="h-full bg-gray-800 flex flex-col">
      <div className="px-4 py-3 border-b border-gray-700">
        <h2 className="text-white font-semibold mb-3">AI Assistant</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("summary")}
            className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "summary"
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            Summary
          </button>
          <button
            onClick={() => setActiveTab("actions")}
            className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "actions"
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            Actions
          </button>
          <button
            onClick={() => setActiveTab("qa")}
            className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "qa"
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            Q&A
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "summary" && (
          <div>
            {summary ? (
              <div className="text-sm text-gray-300 leading-relaxed">{summary}</div>
            ) : (
              <p className="text-gray-500 text-sm">
                Summary will appear as the meeting progresses...
              </p>
            )}
          </div>
        )}

        {activeTab === "actions" && (
          <div>
            {actionItems.length > 0 ? (
              <ul className="space-y-2">
                {actionItems.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-300"
                  >
                    <span className="text-blue-400 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">
                Action items will be extracted automatically...
              </p>
            )}
          </div>
        )}

        {activeTab === "qa" && (
          <div className="space-y-4">
            <form onSubmit={handleAskQuestion} className="space-y-2">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question about the meeting..."
                className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Thinking..." : "Ask Question"}
              </button>
            </form>

            {answer && (
              <div className="p-3 bg-gray-700 rounded-lg">
                <h3 className="text-white font-medium text-sm mb-2">Answer:</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{answer}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
