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
      className="min-h-screen bg-gray-900"
    >
      <div className="flex flex-col h-screen">
        <header className="bg-gray-800 text-white px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">{roomName}</h1>
              <p className="text-sm text-gray-400">Joined as {participantName}</p>
            </div>
            <a
              href="/"
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition-colors"
            >
              Leave Meeting
            </a>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden min-h-0">
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 p-4 min-h-0">
              <VideoGrid />
            </div>
            <div className="h-64 border-t border-gray-700">
              <TranscriptPanel roomName={roomName} />
            </div>
          </div>

          <div className="w-80 border-l border-gray-700 flex flex-col">
            <div className="h-48 border-b border-gray-700">
              <ParticipantList />
            </div>
            <div className="flex-1">
              <AIPanel roomName={roomName} />
            </div>
          </div>
        </div>
      </div>
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
