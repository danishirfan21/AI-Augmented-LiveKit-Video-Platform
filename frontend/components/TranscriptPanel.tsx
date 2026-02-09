"use client";

import { useEffect, useState, useRef } from "react";
import { useParticipants } from "@livekit/components-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Transcript {
  speaker: string;
  text: string;
  timestamp: string;
}

interface TranscriptPanelProps {
  roomName: string;
}

export default function TranscriptPanel({ roomName }: TranscriptPanelProps) {
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [manualInput, setManualInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const participants = useParticipants();

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${API_URL}/transcript/${encodeURIComponent(roomName)}`);
        const data = await response.json();
        setTranscripts(data.transcripts || []);
      } catch (error) {
        console.error("Failed to fetch transcript:", error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [roomName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;

    const localParticipant = participants.find((p) => p.isLocal);
    const speaker = localParticipant?.name || localParticipant?.identity || "Unknown";

    try {
      await fetch(`${API_URL}/transcription`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          room_name: roomName,
          speaker: speaker,
          text: manualInput,
        }),
      });
      setManualInput("");
    } catch (error) {
      console.error("Failed to send transcription:", error);
    }
  };

  const localParticipant = participants.find((p) => p.isLocal);

  return (
    <div className="h-full bg-transparent flex flex-col">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
          <h2 className="text-white font-bold text-xs uppercase tracking-widest opacity-60">Live Transcript</h2>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 space-y-4 custom-scrollbar">
        {transcripts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20">
            <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <p className="text-xs font-medium">Waiting for discussion...</p>
          </div>
        ) : (
          transcripts.map((transcript, index) => {
            const isMe = transcript.speaker === (localParticipant?.name || localParticipant?.identity);
            return (
              <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold text-white/30 uppercase tracking-tight">
                    {transcript.speaker}
                  </span>
                  <span className="text-[10px] text-white/10">{transcript.timestamp}</span>
                </div>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  isMe
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-white/5 text-white/80 rounded-tl-none border border-white/5'
                }`}>
                  {transcript.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleManualSubmit} className="p-4 bg-black/20 backdrop-blur-sm">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Type to simulate transcription..."
            className="flex-1 pl-4 pr-12 py-3 bg-white/5 text-white rounded-2xl text-sm border border-white/5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-white/10"
          />
          <button
            type="submit"
            disabled={!manualInput.trim()}
            className="absolute right-1.5 top-1.5 p-1.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-0 disabled:scale-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
