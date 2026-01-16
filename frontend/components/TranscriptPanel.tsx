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

  return (
    <div className="h-full bg-gray-800 flex flex-col">
      <div className="px-4 py-3 border-b border-gray-700">
        <h2 className="text-white font-semibold">Live Transcript</h2>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
        {transcripts.length === 0 ? (
          <p className="text-gray-500 text-sm">No transcripts yet...</p>
        ) : (
          transcripts.map((transcript, index) => (
            <div key={index} className="text-sm">
              <span className="text-blue-400 font-medium">{transcript.speaker}:</span>{" "}
              <span className="text-gray-300">{transcript.text}</span>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleManualSubmit} className="p-3 border-t border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Type to simulate transcription..."
            className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Note: For demo purposes, type messages to simulate transcription
        </p>
      </form>
    </div>
  );
}
