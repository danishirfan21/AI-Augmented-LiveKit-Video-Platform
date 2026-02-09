"use client";

import { useParticipants } from "@livekit/components-react";
import { ConnectionQuality } from "livekit-client";

export default function ParticipantList() {
  const participants = useParticipants();

  const getConnectionQualityColor = (quality: ConnectionQuality) => {
    switch (quality) {
      case ConnectionQuality.Excellent:
      case ConnectionQuality.Good:
        return "bg-green-500";
      case ConnectionQuality.Poor:
        return "bg-yellow-500";
      case ConnectionQuality.Lost:
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getConnectionQualityText = (quality: ConnectionQuality) => {
    switch (quality) {
      case ConnectionQuality.Excellent:
        return "Excellent";
      case ConnectionQuality.Good:
        return "Good";
      case ConnectionQuality.Poor:
        return "Poor";
      case ConnectionQuality.Lost:
        return "Lost";
      default:
        return "Unknown";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="h-full bg-transparent flex flex-col">
      <div className="p-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-lg tracking-tight">Participants</h2>
          <span className="px-2.5 py-1 bg-blue-600/10 text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20">
            {participants.length} ONLINE
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 space-y-3 custom-scrollbar pb-6">
        {participants.map((participant) => (
          <div
            key={participant.identity}
            className={`group flex items-center justify-between p-3 rounded-2xl border transition-all duration-200 ${
              participant.isSpeaking
                ? 'bg-blue-600/5 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                : 'bg-white/5 border-white/5 hover:bg-white/[0.08]'
            }`}
          >
            <div className="flex items-center gap-3">
              {/* Avatar with Speaking Indicator */}
              <div className="relative">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  participant.isSpeaking ? 'bg-blue-600 text-white scale-110' : 'bg-[#1A1D24] text-white/40'
                }`}>
                  {getInitials(participant.name || participant.identity || "U")}
                </div>
                {/* Connection Quality Dot */}
                <div
                  title={`Connection: ${getConnectionQualityText(participant.connectionQuality)}`}
                  className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#161920] ${getConnectionQualityColor(
                    participant.connectionQuality
                  )}`}
                />
              </div>

              <div className="flex flex-col">
                <span className={`text-sm font-semibold truncate max-w-[120px] ${
                  participant.isSpeaking ? 'text-blue-400' : 'text-white/80'
                }`}>
                  {participant.name || participant.identity}
                  {participant.isLocal && <span className="text-[10px] opacity-40 ml-1">(You)</span>}
                </span>
                {participant.isSpeaking ? (
                  <span className="text-[10px] text-blue-400 font-bold animate-pulse uppercase tracking-widest">Speaking...</span>
                ) : (
                  <span className="text-[10px] text-white/20 font-medium uppercase tracking-widest">Connected</span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <div className={`p-2 rounded-lg transition-colors ${
                participant.isMicrophoneEnabled ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
              }`}>
                {participant.isMicrophoneEnabled ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
