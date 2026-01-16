# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Next.js Frontend (Port 3000)                  │  │
│  │                                                             │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │  │
│  │  │  Video   │  │Participant│  │Transcript│  │    AI    │  │  │
│  │  │   Grid   │  │   List    │  │  Panel   │  │  Panel   │  │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         │                                              │
         │ WebRTC (Video/Audio)                        │ HTTP/REST
         │                                              │
         ▼                                              ▼
┌──────────────────────┐                    ┌──────────────────────┐
│   LiveKit Server     │                    │   FastAPI Backend    │
│    (Port 7880)       │                    │    (Port 8000)       │
│                      │                    │                      │
│  • WebRTC SFU        │                    │  • Token Generation  │
│  • Room Management   │                    │  • API Endpoints     │
│  • Media Routing     │                    │  • Session Store     │
│                      │                    │  • AI Workflows      │
└──────────────────────┘                    └──────────────────────┘
                                                       │
                                                       │ API Calls
                                                       ▼
                                            ┌──────────────────────┐
                                            │   OpenAI API         │
                                            │                      │
                                            │  • GPT-4o-mini       │
                                            │  • Summarization     │
                                            │  • Q&A               │
                                            └──────────────────────┘
```

## Component Interaction Flow

### 1. Room Join Flow

```
User
 │
 │ 1. Enter room name + participant name
 ▼
Home Page (/)
 │
 │ 2. Navigate to /room?room=X&name=Y
 ▼
Room Page
 │
 │ 3. POST /token {room_name, participant_name}
 ▼
FastAPI Backend
 │
 │ 4. Generate JWT token using LiveKit API credentials
 ▼
Return {token, url}
 │
 │ 5. Connect with token
 ▼
LiveKit Server
 │
 │ 6. WebRTC negotiation
 ▼
Video/Audio Streaming Active
```

### 2. Transcription & AI Flow

```
User types message in TranscriptPanel
 │
 │ 1. POST /transcription {room_name, speaker, text}
 ▼
FastAPI Backend
 │
 │ 2. Store in session_store
 ▼
Session Store (In-Memory)
 │
 │ 3. Trigger AI workflow
 ▼
LangGraph AI Workflow
 │
 ├─► Node 1: Transcription Ingestion
 │     │
 │     ├─► Node 2: Chunking + Context Windowing
 │           │
 │           ├─► Node 3: Summarization
 │                 │
 │                 ├─► Node 4: Action Item Extraction
 │                       │
 │                       ├─► Node 5: Safety Filter
 │                             │
 │                             ▼
 │                      OpenAI API (GPT-4o-mini)
 │                             │
 │                             ▼
 │                      Return: {summary, action_items}
 ▼
Update Session Store
 │
 │ 4. Frontend polls GET /summary/{room_name}
 │    and GET /action-items/{room_name}
 ▼
Display in AIPanel
```

### 3. Question & Answer Flow

```
User asks question in AIPanel
 │
 │ 1. POST /question {room_name, question}
 ▼
FastAPI Backend
 │
 │ 2. Retrieve transcript history from session_store
 ▼
LangGraph QA Workflow
 │
 ├─► Node 1: Transcription Ingestion
 │     │
 │     ├─► Node 2: Chunking + Context Windowing
 │           │
 │           ├─► Node 3: Question Answering
 │                 │
 │                 ├─► Node 4: Safety Filter
 │                       │
 │                       ▼
 │                  OpenAI API (GPT-4o-mini)
 │                       │
 │                       ▼
 │                  Return: {answer}
 ▼
Return answer to frontend
 │
 ▼
Display in AIPanel Q&A tab
```

## Data Models

### Session Store Structure

```python
SessionStore
├── sessions: Dict[room_name, MeetingSession]
│
└── MeetingSession
    ├── room_name: str
    ├── transcripts: List[TranscriptChunk]
    │   └── TranscriptChunk
    │       ├── speaker: str
    │       ├── text: str
    │       └── timestamp: datetime
    ├── summary: str
    ├── action_items: List[str]
    └── created_at: datetime
```

### AI Workflow State

```python
AIState (TypedDict)
├── transcripts: List[str]          # All transcript chunks
├── chunked_context: str            # Last 50 chunks (context window)
├── summary: str                    # Rolling summary
├── action_items: List[str]         # Extracted action items
├── safety_check: bool              # Safety filter result
├── user_question: str              # For Q&A workflow
└── answer: str                     # Q&A answer
```

## API Endpoints

### Backend REST API

```
POST   /token
       Body: {room_name: str, participant_name: str}
       Response: {token: str, url: str, room_name: str, participant_name: str}

POST   /transcription
       Body: {room_name: str, speaker: str, text: str}
       Response: {status: str, message: str}

GET    /summary/{room_name}
       Response: {room_name: str, summary: str}

GET    /action-items/{room_name}
       Response: {room_name: str, action_items: List[str]}

GET    /transcript/{room_name}
       Response: {room_name: str, transcripts: List[TranscriptChunk]}

POST   /question
       Body: {room_name: str, question: str}
       Response: {question: str, answer: str}
```

## State Management

### Frontend State
- **LiveKit State**: Managed by LiveKit React SDK
  - Participants
  - Connection states
  - Audio/Video tracks

- **Application State**: React useState hooks
  - Token and server URL
  - Transcripts (polled from backend)
  - AI summary (polled from backend)
  - Action items (polled from backend)
  - Q&A question/answer

### Backend State
- **Session Store**: In-memory Python dictionary
  - Room sessions
  - Transcripts per room
  - AI-generated content per room

- **No Persistence**: All state lost on restart

## Security Model

### Current Implementation (Demo)
```
User → Frontend → Backend → LiveKit/OpenAI
  ↑        ↑         ↑
  │        │         └─ API keys in .env
  │        └─ CORS: localhost only
  └─ No authentication
```

### Production Recommendation
```
User → [Auth] → Frontend → [JWT] → Backend → [API Keys] → LiveKit/OpenAI
  ↑              ↑                    ↑
  │              │                    └─ Rate limiting, validation
  │              └─ HTTPS, CSP         Secrets management
  └─ Login required                    Audit logging
```

## Scaling Considerations

### Current (Single Server)
```
1 Frontend Instance (Next.js)
1 Backend Instance (FastAPI)
1 LiveKit Server (local/cloud)
In-Memory Session Store
```

### Production (Multi-Server)
```
                    ┌─────────────┐
                    │ Load Balancer│
                    └──────┬──────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌─────────┐      ┌─────────┐      ┌─────────┐
    │Frontend │      │Frontend │      │Frontend │
    │Instance │      │Instance │      │Instance │
    └─────────┘      └─────────┘      └─────────┘
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                    ┌─────────────┐
                    │ Load Balancer│
                    └──────┬──────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌─────────┐      ┌─────────┐      ┌─────────┐
    │ Backend │      │ Backend │      │ Backend │
    │Instance │      │Instance │      │Instance │
    └─────────┘      └─────────┘      └─────────┘
          │                │                │
          └────────────────┼────────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌─────────┐      ┌─────────┐      ┌─────────┐
    │  Redis  │      │LiveKit  │      │ OpenAI  │
    │ (State) │      │ Cloud   │      │   API   │
    └─────────┘      └─────────┘      └─────────┘
```

## Performance Characteristics

### Latency Targets
- Token generation: <100ms
- LiveKit connection: <500ms
- Transcript processing: <200ms
- AI summary generation: 2-5s
- Q&A response: 2-5s

### Throughput Limits (Current)
- Concurrent rooms: ~10-20 (single server)
- Participants per room: 4-8 (optimal), up to 50
- Transcript updates: Every 2s (polling)
- AI updates: Every 3s (polling)

### Bottlenecks
1. **OpenAI API**: Rate limits, latency
2. **In-memory storage**: Not distributed
3. **Polling**: Inefficient, increases server load
4. **Single server**: No horizontal scaling

### Optimizations
1. **WebSocket**: Replace polling with real-time updates
2. **Redis**: Distributed session storage
3. **Caching**: Cache AI responses for similar queries
4. **Rate limiting**: Prevent abuse
5. **CDN**: Static asset delivery
6. **Database**: Persistent storage with indexing

## Monitoring Points

### Key Metrics to Track
- LiveKit connection success rate
- Video/audio quality metrics
- API endpoint response times
- OpenAI API latency and errors
- Session count and duration
- Transcript processing rate
- AI workflow execution time
- Error rates per endpoint

### Logging
- User joins/leaves
- Transcription events
- AI workflow executions
- API errors
- OpenAI API calls and costs

### Alerts
- High error rate
- Slow API responses
- OpenAI API failures
- LiveKit connection failures
- High memory usage

## Technology Stack Summary

```
┌─────────────────────────────────────┐
│          Frontend Layer              │
│  • Next.js 14 (App Router)          │
│  • React 18                          │
│  • TypeScript                        │
│  • Tailwind CSS                      │
│  • LiveKit React SDK                 │
└─────────────────────────────────────┘
                 │
                 │ HTTP/REST
                 ▼
┌─────────────────────────────────────┐
│          Backend Layer               │
│  • Python 3.9+                      │
│  • FastAPI                           │
│  • Uvicorn (ASGI server)            │
│  • Pydantic (validation)            │
└─────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        ▼                 ▼
┌──────────────┐  ┌──────────────────┐
│   AI Layer   │  │   Media Layer    │
│              │  │                  │
│ • LangChain  │  │ • LiveKit SDK    │
│ • LangGraph  │  │ • WebRTC         │
│ • OpenAI API │  │                  │
└──────────────┘  └──────────────────┘
```

## Deployment Architecture

### Development
```
localhost:3000 (Frontend)
localhost:8000 (Backend)
localhost:7880 (LiveKit - Docker)
```

### Production
```
app.yourdomain.com (Frontend - Vercel)
api.yourdomain.com (Backend - Railway/Render)
LiveKit Cloud (cloud.livekit.io)
OpenAI API (api.openai.com)
```

## Next Steps for Production

1. **Add Database**: PostgreSQL or MongoDB
2. **Add Redis**: For distributed sessions
3. **Add WebSocket**: Real-time updates
4. **Add Authentication**: User system
5. **Add Monitoring**: Sentry, DataDog, etc.
6. **Add CI/CD**: GitHub Actions
7. **Add Tests**: Unit, integration, E2E
8. **Add Logging**: Structured logging
9. **Add Rate Limiting**: Protect APIs
10. **Add Real Transcription**: Speech-to-text service
