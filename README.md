# LiveKit AI Meeting Platform

A production-grade portfolio demo of a real-time video meeting platform built with LiveKit, featuring AI-powered capabilities for transcription, summarization, action item extraction, and intelligent Q&A.

## Features

- **Real-time Video/Audio**: Multi-party video conferencing using LiveKit
- **Participant Management**: Live participant list with connection states
- **Live Transcription**: Real-time meeting transcription
- **AI Meeting Assistant**:
  - Automatic rolling summaries
  - Action item extraction
  - Q&A based on meeting transcript history
  - Safety filtering for AI-generated content

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **TypeScript**
- **LiveKit React SDK**
- **Tailwind CSS**

### Backend
- **FastAPI** (Python)
- **LiveKit Server SDK**
- **LangChain + LangGraph** for AI workflows
- **OpenAI GPT-4** for language processing

## Architecture

### AI Workflow (LangGraph)

The AI system uses a LangGraph-based workflow with 5 nodes:

1. **Transcription Ingestion**: Receives and stores transcript chunks
2. **Chunking + Context Windowing**: Manages context window (last 50 chunks)
3. **Summarization**: Generates rolling meeting summaries
4. **Action Item Extraction**: Identifies actionable items from discussion
5. **Safety Filter**: Basic content moderation before displaying outputs

All AI state is session-scoped and stored in-memory (no database).

### LiveKit Flow

1. User creates/joins room via frontend
2. Frontend requests access token from backend
3. Backend generates JWT token using LiveKit API credentials
4. Frontend connects to LiveKit server with token
5. Real-time video/audio streaming begins
6. Transcripts are sent to backend for AI processing

## Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI application & API endpoints
│   ├── ai_workflow.py       # LangGraph AI workflow definitions
│   ├── session_store.py     # In-memory session storage
│   ├── config.py            # Configuration management
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variables template
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Home page (create/join room)
│   │   ├── room/page.tsx    # Meeting room page
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles
│   ├── components/
│   │   ├── MeetingRoom.tsx  # Main meeting container
│   │   ├── VideoGrid.tsx    # Video participant grid
│   │   ├── ParticipantList.tsx  # Participant list with states
│   │   ├── TranscriptPanel.tsx  # Live transcript display
│   │   └── AIPanel.tsx      # AI assistant interface
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── .env.local.example
│
└── README.md
```

## Setup Instructions

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.9+
- **LiveKit Server** (local or cloud)
- **OpenAI API Key**

### 1. LiveKit Server Setup

#### Option A: Local LiveKit Server (Development)

```bash
# Using Docker
docker run --rm -p 7880:7880 -p 7881:7881 -p 7882:7882/udp \
  -e LIVEKIT_KEYS="devkey: secret" \
  livekit/livekit-server --dev
```

This starts LiveKit with:
- WebSocket: `ws://localhost:7880`
- API Key: `devkey`
- API Secret: `secret`

#### Option B: LiveKit Cloud

Sign up at [https://cloud.livekit.io](https://cloud.livekit.io) and get your credentials.

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# LIVEKIT_API_KEY=devkey
# LIVEKIT_API_SECRET=secret
# LIVEKIT_URL=ws://localhost:7880
# OPENAI_API_KEY=your_openai_api_key
```

**Start the backend:**

```bash
python main.py
```

Backend will run on `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.local.example .env.local

# Edit .env.local (default should work):
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Start the frontend:**

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Usage

1. **Open Browser**: Navigate to `http://localhost:3000`

2. **Create/Join Room**:
   - Enter a room name (e.g., "my-meeting")
   - Enter your name
   - Click "Join Meeting"

3. **Grant Permissions**: Allow camera and microphone access when prompted

4. **Meeting Features**:
   - **Video Grid**: See all participants
   - **Participant List**: View connection states (top right)
   - **Transcript Panel**: Type messages to simulate transcription (bottom)
   - **AI Assistant**: Switch between Summary, Actions, and Q&A tabs (right side)

5. **Test AI Features**:
   - Type several messages in the transcript panel
   - Watch the Summary tab update automatically
   - Check the Actions tab for extracted action items
   - Ask questions in the Q&A tab

## API Endpoints

### Backend API (http://localhost:8000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/token` | POST | Generate LiveKit access token |
| `/transcription` | POST | Ingest transcription chunk |
| `/summary/{room_name}` | GET | Get current meeting summary |
| `/action-items/{room_name}` | GET | Get extracted action items |
| `/transcript/{room_name}` | GET | Get full meeting transcript |
| `/question` | POST | Ask question about meeting |

## How It Works

### Token Generation

1. Frontend sends room name + participant name to `/token`
2. Backend creates JWT token with LiveKit API credentials
3. Token includes grants: `room_join`, `can_publish`, `can_subscribe`
4. Frontend uses token to connect to LiveKit server

### Transcription Flow

1. User types message in transcript panel (simulating speech-to-text)
2. Message sent to `/transcription` endpoint
3. Backend stores transcript in session
4. AI workflow processes transcript:
   - Ingests new data
   - Updates context window
   - Generates new summary
   - Extracts action items
   - Applies safety filter
5. Frontend polls endpoints to display updated AI results

### Q&A Flow

1. User asks question in AI panel
2. Question sent to `/question` endpoint with room name
3. Backend runs QA workflow:
   - Retrieves meeting transcript history
   - Uses context window
   - GPT-4 answers based on transcript
   - Safety check applied
4. Answer returned and displayed

## Data & State Management

- **No Authentication**: Open access for demo purposes
- **No Database**: All data stored in-memory
- **Session-Scoped**: Each room maintains separate state
- **Ephemeral**: Data cleared when backend restarts

## Limitations & Notes

- **Transcription Simulation**: For demo purposes, transcription is simulated via manual input. In production, integrate a real speech-to-text service (e.g., LiveKit's transcription service, Google Speech-to-Text, AssemblyAI)
- **In-Memory Storage**: All session data is volatile and lost on restart
- **No Persistence**: Meeting history is not saved
- **Single Server**: Not designed for horizontal scaling
- **Basic Safety Filter**: Production systems need comprehensive content moderation

## Production Considerations

For a production deployment, consider:

1. **Real Transcription**: Integrate LiveKit transcription service or third-party STT
2. **Database**: Add PostgreSQL/MongoDB for persistent storage
3. **Authentication**: Implement user auth (JWT, OAuth)
4. **Recording**: Add meeting recording capabilities
5. **Scaling**: Use Redis for session storage, load balancers
6. **Monitoring**: Add logging, metrics, error tracking
7. **Security**: Rate limiting, input validation, HTTPS
8. **Advanced AI**: Fine-tuned models, custom prompts, multi-language support

## Troubleshooting

### Backend won't start
- Check `.env` file exists and contains valid credentials
- Verify OpenAI API key is valid
- Ensure port 8000 is not in use

### Frontend can't connect
- Verify backend is running on port 8000
- Check `.env.local` has correct `NEXT_PUBLIC_API_URL`
- Check browser console for CORS errors

### No video/audio
- Verify LiveKit server is running
- Check browser permissions for camera/microphone
- Verify LiveKit URL in backend `.env` is correct
- Check browser console for WebSocket errors

### AI not working
- Verify OpenAI API key is valid and has credits
- Check backend logs for errors
- Ensure transcripts are being sent (check Network tab)

## License

MIT

## Contributing

This is a portfolio demo project. Feel free to fork and customize for your needs.
