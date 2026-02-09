"use client";

import VideoGrid from "../../components/VideoGrid";
import ParticipantList from "../../components/ParticipantList";
import TranscriptPanel from "../../components/TranscriptPanel";
import AIPanel from "../../components/AIPanel";

// Mocking the LiveKit hooks and components might be hard if they rely on context
// But let's see if we can at least render the layout shell.

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-[#0F1115] text-white overflow-hidden">
      <div className="flex flex-col h-screen overflow-hidden">
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-[0.7] flex flex-col min-w-0 bg-[#0F1115] relative">
            <div className="absolute top-6 left-6 z-10 pointer-events-none">
              <h1 className="text-lg font-bold text-white/90 drop-shadow-md">Test Room</h1>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <p className="text-xs text-white/60 font-medium uppercase tracking-wider">Live • Danish</p>
              </div>
            </div>

            <div className="flex-1 p-6 min-h-0 flex items-center justify-center border-2 border-dashed border-white/10 m-4 rounded-3xl">
              <p className="text-white/20 font-bold uppercase tracking-widest">Video Grid Area</p>
              {/* We can't easily render VideoGrid without LiveKit context,
                  but we can see the layout shell around it. */}
            </div>

            <div className="h-48 px-6 pb-6 mt-auto">
              <div className="h-full bg-[#1A1D24]/50 backdrop-blur-md rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
                 <div className="p-6 text-white/40 uppercase text-xs font-bold tracking-widest">Transcript Panel Mock</div>
              </div>
            </div>
          </div>

          <div className="flex-[0.3] min-w-[320px] max-w-[450px] flex flex-col bg-[#161920] border-l border-white/5 shadow-2xl">
            <div className="flex-[0.35] border-b border-white/5 flex flex-col min-h-0 p-6">
               <h2 className="text-white font-bold text-lg tracking-tight mb-4">Participants</h2>
               <div className="space-y-3">
                  <div className="bg-white/5 p-3 rounded-2xl border border-white/5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold">D</div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">Danish (You)</span>
                      <span className="text-[10px] text-blue-400 font-bold uppercase">Speaking...</span>
                    </div>
                  </div>
               </div>
            </div>

            <div className="flex-[0.65] flex flex-col min-h-0 p-6">
               <h2 className="text-white font-bold text-lg tracking-tight mb-6">AI Assistant</h2>
               <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5 mb-6">
                  <button className="flex-1 py-2 text-xs font-bold uppercase bg-blue-600 rounded-xl shadow-lg shadow-blue-600/20">Summary</button>
                  <button className="flex-1 py-2 text-xs font-bold uppercase text-white/40">Actions</button>
                  <button className="flex-1 py-2 text-xs font-bold uppercase text-white/40">Q&A</button>
               </div>
               <div className="bg-white/5 rounded-3xl p-5 border border-white/5 shadow-xl flex-1">
                  <h3 className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">Rolling Summary</h3>
                  <p className="text-sm text-white/80 leading-relaxed">This is a mock of the new AI Assistant interface with the card-based layout and pill tabs.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
