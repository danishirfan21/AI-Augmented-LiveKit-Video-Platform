from typing import Dict, List
from dataclasses import dataclass, field
from datetime import datetime

@dataclass
class TranscriptChunk:
    speaker: str
    text: str
    timestamp: datetime

@dataclass
class MeetingSession:
    room_name: str
    transcripts: List[TranscriptChunk] = field(default_factory=list)
    summary: str = ""
    action_items: List[str] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.now)

class SessionStore:
    def __init__(self):
        self.sessions: Dict[str, MeetingSession] = {}

    def get_or_create_session(self, room_name: str) -> MeetingSession:
        if room_name not in self.sessions:
            self.sessions[room_name] = MeetingSession(room_name=room_name)
        return self.sessions[room_name]

    def add_transcript(self, room_name: str, speaker: str, text: str):
        session = self.get_or_create_session(room_name)
        chunk = TranscriptChunk(speaker=speaker, text=text, timestamp=datetime.now())
        session.transcripts.append(chunk)

    def update_summary(self, room_name: str, summary: str):
        session = self.get_or_create_session(room_name)
        session.summary = summary

    def update_action_items(self, room_name: str, action_items: List[str]):
        session = self.get_or_create_session(room_name)
        session.action_items = action_items

    def get_session(self, room_name: str) -> MeetingSession:
        return self.get_or_create_session(room_name)

session_store = SessionStore()
