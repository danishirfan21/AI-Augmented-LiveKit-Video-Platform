"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import MeetingRoom from "@/components/MeetingRoom";

function RoomContent() {
  const searchParams = useSearchParams();
  const roomName = searchParams.get("room") || "";
  const participantName = searchParams.get("name") || "";

  if (!roomName || !participantName) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Missing Parameters</h1>
          <p className="text-gray-600">Room name and participant name are required.</p>
          <a href="/" className="text-blue-600 hover:underline mt-4 block">
            Go back to home
          </a>
        </div>
      </div>
    );
  }

  return <MeetingRoom roomName={roomName} participantName={participantName} />;
}

export default function RoomPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <RoomContent />
    </Suspense>
  );
}
