"use client";

import { useParticipants, VideoTrack, AudioTrack, useLocalParticipant } from "@livekit/components-react";
import { Track } from "livekit-client";

export default function VideoGrid() {
  const participants = useParticipants();
  const { isMicrophoneEnabled, isCameraEnabled, localParticipant } = useLocalParticipant();

  const toggleMicrophone = async () => {
    await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const toggleCamera = async () => {
    await localParticipant.setCameraEnabled(!isCameraEnabled);
  };

  return (
    <div className="h-full relative flex flex-col">
      <div className="flex-1 grid gap-4 mb-4" style={{
        gridTemplateColumns: participants.length === 1 ? '1fr' : participants.length === 2 ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))'
      }}>
        {participants.map((participant) => (
          <div
            key={participant.identity}
            className={`relative bg-[#1A1D24] rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
              participant.isSpeaking ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]' : 'border-white/5'
            }`}
          >
            <VideoTrack
              trackRef={{
                participant: participant,
                source: Track.Source.Camera,
                publication: participant.getTrackPublication(Track.Source.Camera)
              } as any}
              className="w-full h-full object-cover"
            />
            <AudioTrack
              trackRef={{
                participant: participant,
                source: Track.Source.Microphone,
                publication: participant.getTrackPublication(Track.Source.Microphone)
              } as any}
            />

            {/* Participant Name Overlay */}
            <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-white text-xs font-semibold tracking-wide">
                  {participant.name || participant.identity}
                  {participant.isLocal && " (You)"}
                </span>
                {!participant.isMicrophoneEnabled && (
                  <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>

            {/* Speaking Animation */}
            {participant.isSpeaking && (
              <div className="absolute top-4 right-4 flex gap-1 items-end h-4">
                <div className="w-1 bg-blue-500 animate-[bounce_0.6s_infinite] h-full" />
                <div className="w-1 bg-blue-500 animate-[bounce_0.8s_infinite] h-2/3" />
                <div className="w-1 bg-blue-500 animate-[bounce_1s_infinite] h-full" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Floating Control Bar */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-[#1A1D24]/80 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white/10 shadow-2xl z-20">
        <button
          onClick={toggleMicrophone}
          className={`p-4 rounded-2xl transition-all duration-200 ${
            isMicrophoneEnabled ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
          }`}
        >
          {isMicrophoneEnabled ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" strokeDasharray="5,5" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          )}
        </button>

        <button
          onClick={toggleCamera}
          className={`p-4 rounded-2xl transition-all duration-200 ${
            isCameraEnabled ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
          }`}
        >
          {isCameraEnabled ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          )}
        </button>

        <div className="w-px h-8 bg-white/10 mx-2" />

        <a
          href="/"
          className="bg-red-500 hover:bg-red-600 text-white p-4 rounded-2xl transition-all duration-200 shadow-lg shadow-red-500/20"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </a>
      </div>
    </div>
  );
}
