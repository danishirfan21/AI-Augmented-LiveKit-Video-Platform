"use client";

import { useEffect, useState } from "react";
import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles";
import VideoGrid from "./VideoGrid";
import ParticipantList from "./ParticipantList";
import TranscriptPanel from "./TranscriptPanel";
import AIPanel from "./AIPanel";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface MeetingRoomProps {
  roomName: string;
  participantName: string;
}

export default function MeetingRoom({ roomName, participantName }: MeetingRoomProps) {
  const [token, setToken] = useState<string>("");
  const [serverUrl, setServerUrl] = useState<string>("");

  useEffect(() => {
    async function fetchToken() {
      try {
        const response = await fetch(`${API_URL}/token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            room_name: roomName,
            participant_name: participantName,
          }),
        });

        const data = await response.json();
        setToken(data.token);
        setServerUrl(data.url);
      } catch (error) {
        console.error("Failed to fetch token:", error);
      }
    }

    fetchToken();
  }, [roomName, participantName]);

  if (!token || !serverUrl) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Connecting to room...</p>
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      connect={true}
      audio={true}
      video={true}
      className="min-h-screen bg-[#0F1115] text-white"
    >
      <div className="flex flex-col h-screen overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Section: Video and Transcript */}
          <div className="flex-[0.7] flex flex-col min-w-0 bg-[#0F1115] relative">
            {/* Room Info Overlay (Top Left) */}
            <div className="absolute top-6 left-6 z-10 pointer-events-none">
              <h1 className="text-lg font-bold text-white/90 drop-shadow-md">{roomName}</h1>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <p className="text-xs text-white/60 font-medium uppercase tracking-wider">Live • {participantName}</p>
              </div>
            </div>

            {/* Video Grid Area */}
            <div className="flex-1 p-6 min-h-0">
              <VideoGrid />
            </div>

            {/* Transcript Area (Slimmer Bottom) */}
            <div className="h-48 px-6 pb-6 mt-auto">
              <div className="h-full bg-[#1A1D24]/50 backdrop-blur-md rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
                <TranscriptPanel roomName={roomName} />
              </div>
            </div>
          </div>

          {/* Right Section: Sidebar (Participants & AI) */}
          <div className="flex-[0.3] min-w-[320px] max-w-[450px] flex flex-col bg-[#161920] border-l border-white/5 shadow-2xl">
            {/* Participants Stacked on Top */}
            <div className="flex-[0.35] border-b border-white/5 flex flex-col min-h-0">
              <ParticipantList />
            </div>

            {/* AI Assistant Takes Remaining Space */}
            <div className="flex-[0.65] flex flex-col min-h-0">
              <AIPanel roomName={roomName} />
            </div>
          </div>
        </div>
      </div>
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
