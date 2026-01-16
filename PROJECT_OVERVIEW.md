# Project Overview

## Complete File Structure

```
AI-Augmented LiveKit Video Platform/
│
├── README.md                    # Main documentation
├── SETUP.md                     # Quick setup guide
├── PROJECT_OVERVIEW.md          # This file
├── .gitignore                   # Git ignore rules
│
├── backend/                     # Python FastAPI backend
│   ├── main.py                  # FastAPI app + API endpoints
│   ├── ai_workflow.py           # LangGraph workflow (5 nodes)
│   ├── session_store.py         # In-memory session storage
│   ├── config.py                # Settings management
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example             # Environment template
│   ├── start.sh                 # Unix startup script
│   └── start.bat                # Windows startup script
│
└── frontend/                    # Next.js React frontend
    ├── package.json             # Node dependencies
    ├── tsconfig.json            # TypeScript config
    ├── tailwind.config.ts       # Tailwind CSS config
    ├── postcss.config.js        # PostCSS config
    ├── next.config.js           # Next.js config
    ├── .env.local.example       # Environment template
    │
    ├── app/                     # Next.js App Router
    │   ├── layout.tsx           # Root layout
    │   ├── page.tsx             # Home page (create/join)
    │   ├── globals.css          # Global styles
    │   └── room/
    │       └── page.tsx         # Meeting room page
    │
    └── components/              # React components
        ├── MeetingRoom.tsx      # Main meeting container
        ├── VideoGrid.tsx        # Participant video grid
        ├── ParticipantList.tsx  # Participant sidebar
        ├── TranscriptPanel.tsx  # Live transcript display
        └── AIPanel.tsx          # AI assistant interface
```

## Key Components Explained

### Backend Files

**main.py** (230 lines)
- FastAPI application setup
- CORS configuration
- 7 API endpoints:
  - POST /token - Generate LiveKit access token
  - POST /transcription - Ingest transcript chunks
  - GET /summary/{room_name} - Get meeting summary
  - GET /action-items/{room_name} - Get action items
  - GET /transcript/{room_name} - Get full transcript
  - POST /question - Answer questions about meeting

**ai_workflow.py** (180 lines)
- LangGraph workflow definitions
- 5 AI processing nodes:
  1. Transcription ingestion
  2. Chunking + context windowing
  3. Summarization (rolling)
  4. Action item extraction
  5. Safety filter
- Uses OpenAI GPT-4o-mini
- Separate workflows for summary and Q&A

**session_store.py** (50 lines)
- In-memory session storage
- Dataclasses for TranscriptChunk and MeetingSession
- SessionStore singleton for managing room data

**config.py** (15 lines)
- Pydantic settings management
- Loads environment variables
- Validates configuration

### Frontend Files

**app/page.tsx** (Home Page)
- Room creation/join form
- Input fields for room name and participant name
- Feature list display
- Navigation to meeting room

**app/room/page.tsx** (Meeting Room Page)
- Extracts URL parameters (room, name)
- Renders MeetingRoom component
- Error handling for missing parameters

**components/MeetingRoom.tsx**
- Main meeting container
- Fetches LiveKit access token from backend
- Initializes LiveKitRoom connection
- Layout with 4 main sections:
  - Header (room info, leave button)
  - Video grid (main area)
  - Transcript panel (bottom)
  - Sidebar (participants + AI assistant)

**components/VideoGrid.tsx**
- Displays all participants in a grid
- Responsive grid layout (1-4+ participants)
- Shows video tracks with LiveKit VideoTrack component
- Audio playback with AudioTrack component
- Participant name and mic/camera status indicators

**components/ParticipantList.tsx**
- Shows all participants with connection states
- Color-coded status indicators (green/yellow/red)
- Displays mic and camera states
- Highlights local participant

**components/TranscriptPanel.tsx**
- Displays live meeting transcript
- Manual input for demo (simulates speech-to-text)
- Auto-scrolls to latest message
- Sends transcripts to backend for AI processing
- Polls backend every 2 seconds for updates

**components/AIPanel.tsx**
- Tabbed interface (Summary, Actions, Q&A)
- Summary tab: Shows AI-generated meeting summary
- Actions tab: Lists extracted action items
- Q&A tab: Question input + answer display
- Polls backend every 3 seconds for AI updates
- Loading states for async operations

## Data Flow

### Joining a Meeting

```
User → Home Page → Enter room/name → Room Page
  → Fetch token from backend
  → Backend generates JWT with LiveKit credentials
  → Frontend connects to LiveKit server
  → Video/audio streaming begins
```

### Transcription to AI

```
User types message → TranscriptPanel
  → POST /transcription
  → Backend stores in session_store
  → AI workflow triggered:
      1. Ingest transcript
      2. Chunk context (last 50 items)
      3. Generate summary
      4. Extract action items
      5. Apply safety filter
  → Results stored in session
  → Frontend polls and displays updates
```

### Asking Questions

```
User asks question → AIPanel Q&A tab
  → POST /question
  → Backend runs QA workflow:
      1. Get transcript history
      2. Chunk context
      3. GPT-4 generates answer
      4. Safety check
  → Answer returned to frontend
  → Displayed in AIPanel
```

## Technology Decisions

### Why LiveKit?
- Production-ready WebRTC infrastructure
- Official SDKs for React and Python
- Easy token-based authentication
- Scalable architecture

### Why LangGraph?
- Clear workflow visualization
- Node-based AI processing
- Easy to extend and modify
- Built on LangChain ecosystem

### Why Next.js App Router?
- Server and client components
- Built-in routing
- Great TypeScript support
- Modern React patterns

### Why FastAPI?
- Fast async Python framework
- Automatic API documentation
- Great type validation with Pydantic
- Easy to deploy

### Why In-Memory Storage?
- Simplicity for portfolio demo
- No database setup required
- Fast access times
- Session-scoped data naturally handled

## Extending the Platform

### Add Real Transcription
Replace manual input in TranscriptPanel with:
- LiveKit transcription service
- Google Speech-to-Text
- AssemblyAI
- Deepgram

### Add Persistence
Replace session_store with:
- PostgreSQL for structured data
- MongoDB for flexible schema
- Redis for fast session storage

### Add Authentication
- NextAuth.js for frontend
- JWT tokens for API
- OAuth providers (Google, GitHub)
- User profiles and room ownership

### Add Recording
- LiveKit Egress for recording
- S3/Cloud Storage for storage
- Playback interface
- Recording management

### Enhanced AI Features
- Multi-language support
- Custom AI prompts per meeting
- Meeting insights and analytics
- Sentiment analysis
- Topic detection
- Speaker diarization

## Performance Considerations

### Current Implementation
- Single server architecture
- In-memory storage (lost on restart)
- No caching layer
- Direct database queries
- Polling for updates

### Production Optimizations
- Horizontal scaling with load balancer
- Redis for distributed session storage
- WebSocket for real-time updates (no polling)
- CDN for static assets
- Database connection pooling
- Rate limiting
- Caching layer (Redis/Memcached)

## Security Considerations

### Current Implementation
- No authentication
- Basic safety filtering
- CORS enabled for localhost
- No rate limiting
- No input sanitization

### Production Requirements
- User authentication and authorization
- HTTPS/TLS encryption
- Rate limiting per user/IP
- Input validation and sanitization
- Content Security Policy (CSP)
- XSS protection
- SQL injection prevention
- API key rotation
- Comprehensive content moderation
- Audit logging

## Testing Strategy

### Unit Tests
- Backend: pytest for API endpoints
- Frontend: Jest + React Testing Library
- AI workflow: Test each node independently

### Integration Tests
- Full flow from UI to backend
- LiveKit connection testing
- AI workflow end-to-end

### E2E Tests
- Playwright/Cypress for user flows
- Multi-participant scenarios
- Cross-browser testing

## Deployment Guide

### Backend Deployment
- Docker container
- Deploy to: Railway, Render, Fly.io, AWS ECS
- Environment variables configured
- Health check endpoint
- Logging and monitoring

### Frontend Deployment
- Vercel (recommended for Next.js)
- Netlify, Cloudflare Pages
- Static export if needed
- Environment variables in platform settings

### LiveKit
- Use LiveKit Cloud for production
- Or self-host on Kubernetes
- Configure TURN servers for NAT traversal

## Estimated Costs (Monthly)

### Development/Demo
- LiveKit Cloud Free Tier: $0
- OpenAI API (light usage): $5-10
- Hosting (Railway/Vercel): $0 (free tier)
- **Total: ~$10/month**

### Small Production
- LiveKit Cloud: $99/month
- OpenAI API: $50-100
- Database (PlanetScale/MongoDB): $25
- Backend Hosting: $20
- Frontend (Vercel): $20
- **Total: ~$250/month**

### Medium Production
- LiveKit Enterprise: $500+
- OpenAI API: $500+
- Database: $100+
- Infrastructure: $200+
- CDN: $50+
- **Total: ~$1500+/month**

## Development Workflow

1. Start LiveKit server (Docker)
2. Start backend (Python)
3. Start frontend (npm run dev)
4. Make changes
5. Test in browser
6. Commit to git
7. Deploy to staging
8. Test production build
9. Deploy to production

## Resources

- LiveKit Docs: https://docs.livekit.io
- LangChain Docs: https://python.langchain.com
- Next.js Docs: https://nextjs.org/docs
- FastAPI Docs: https://fastapi.tiangolo.com
- Tailwind CSS: https://tailwindcss.com

## License

MIT - Free to use, modify, and distribute.
