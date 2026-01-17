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
      case ConnectionQuality.Bad:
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
      case ConnectionQuality.Bad:
        return "Bad";
      case ConnectionQuality.Lost:
        return "Lost";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="h-full bg-gray-800 p-4 overflow-y-auto">
      <h2 className="text-white font-semibold mb-4">
        Participants ({participants.length})
      </h2>
      <div className="space-y-2">
        {participants.map((participant) => (
          <div
            key={participant.identity}
            className="flex items-center justify-between p-2 bg-gray-700 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <div
                title={`Connection: ${getConnectionQualityText(participant.connectionQuality)}`}
                className={`w-2 h-2 rounded-full ${getConnectionQualityColor(
                  participant.connectionQuality
                )}`}
              ></div>
              <span className="text-white text-sm">
                {participant.name || participant.identity}
                {participant.isLocal && " (You)"}
              </span>
            </div>
            <div className="flex gap-1">
              {participant.isMicrophoneEnabled && (
                <div className="w-5 h-5 bg-gray-600 rounded flex items-center justify-center">
                  <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" />
                  </svg>
                </div>
              )}
              {participant.isCameraEnabled && (
                <div className="w-5 h-5 bg-gray-600 rounded flex items-center justify-center">
                  <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
