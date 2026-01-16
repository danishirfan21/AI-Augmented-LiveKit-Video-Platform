# Quick Setup Guide

Follow these steps to get the LiveKit AI Meeting Platform running locally.

## Step 1: Start LiveKit Server

Open a terminal and run:

```bash
docker run --rm -p 7880:7880 -p 7881:7881 -p 7882:7882/udp \
  -e LIVEKIT_KEYS="devkey: secret" \
  livekit/livekit-server --dev
```

**Note**: If you don't have Docker, install it from [https://docker.com](https://docker.com)

## Step 2: Configure Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env  # Windows
# cp .env.example .env  # macOS/Linux
```

Edit `backend/.env`:
```
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
LIVEKIT_URL=ws://localhost:7880
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

**Get OpenAI API Key**: https://platform.openai.com/api-keys

## Step 3: Start Backend

In the `backend` directory:

```bash
python main.py
```

You should see: `Uvicorn running on http://0.0.0.0:8000`

## Step 4: Configure Frontend

Open a NEW terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
copy .env.local.example .env.local  # Windows
# cp .env.local.example .env.local  # macOS/Linux
```

The default `.env.local` should work:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Step 5: Start Frontend

In the `frontend` directory:

```bash
npm run dev
```

You should see: `Ready on http://localhost:3000`

## Step 6: Test the Application

1. Open browser: http://localhost:3000
2. Enter room name: "test-room"
3. Enter your name: "Your Name"
4. Click "Join Meeting"
5. Allow camera/microphone access
6. Type messages in transcript panel to test AI features

## Expected Terminal Output

You should have 3 terminals running:

**Terminal 1 - LiveKit Server:**
```
INFO    Starting LiveKit server...
INFO    WebSocket server listening on port 7880
```

**Terminal 2 - Backend:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**Terminal 3 - Frontend:**
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

## Troubleshooting

**Port already in use?**
```bash
# Check what's using the port (Windows)
netstat -ano | findstr :8000
netstat -ano | findstr :3000

# Kill the process or use different ports
```

**Backend errors?**
- Check your OpenAI API key is valid
- Verify LiveKit server is running
- Check backend/.env file

**Frontend errors?**
- Try deleting `node_modules` and running `npm install` again
- Clear Next.js cache: `rm -rf .next`

**No video?**
- Check browser console for errors
- Verify camera permissions
- Try a different browser (Chrome recommended)

## Quick Test Checklist

- [ ] LiveKit server running (port 7880)
- [ ] Backend running (port 8000)
- [ ] Frontend running (port 3000)
- [ ] Can access http://localhost:3000
- [ ] Can create/join room
- [ ] Camera/mic permissions granted
- [ ] Video appears in meeting room
- [ ] Can type in transcript panel
- [ ] AI summary updates after typing
- [ ] Can ask questions in Q&A tab

## Need Help?

Check the main README.md for detailed documentation and troubleshooting.
