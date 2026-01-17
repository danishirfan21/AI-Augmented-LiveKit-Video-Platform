from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from livekit import api
from datetime import timedelta
import os
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

from config import settings
from session_store import session_store
from ai_workflow import ai_workflow, qa_workflow

app = FastAPI(title="LiveKit AI Meeting Platform")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set OpenAI API key
os.environ["OPENAI_API_KEY"] = settings.openai_api_key

# Request models
class TokenRequest(BaseModel):
    room_name: str
    participant_name: str

class TranscriptRequest(BaseModel):
    room_name: str
    speaker: str
    text: str

class QuestionRequest(BaseModel):
    room_name: str
    question: str

# API Endpoints
@app.get("/")
def read_root():
    return {"message": "LiveKit AI Meeting Platform API"}

@app.post("/token")
async def create_token(request: TokenRequest):
    """Generate LiveKit access token for a participant"""
    try:
        token = api.AccessToken(settings.livekit_api_key, settings.livekit_api_secret)
        token.with_identity(request.participant_name)
        token.with_name(request.participant_name)
        token.with_grants(api.VideoGrants(
            room_join=True,
            room=request.room_name,
            can_publish=True,
            can_subscribe=True,
        ))
        token.with_ttl(timedelta(hours=2))

        jwt_token = token.to_jwt()

        return {
            "token": jwt_token,
            "url": settings.livekit_url,
            "room_name": request.room_name,
            "participant_name": request.participant_name
        }
    except Exception as e:
        logger.error(f"Token generation failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Token generation failed: {str(e)}")

@app.post("/transcription")
async def ingest_transcription(request: TranscriptRequest):
    """Ingest transcription chunk and trigger AI processing"""
    try:
        # Store transcript
        session_store.add_transcript(request.room_name, request.speaker, request.text)

        # Get session and prepare AI state
        session = session_store.get_session(request.room_name)
        transcript_texts = [f"{t.speaker}: {t.text}" for t in session.transcripts]

        # Run AI workflow
        ai_state = {
            "transcripts": transcript_texts,
            "chunked_context": "",
            "summary": session.summary,
            "action_items": session.action_items,
            "safety_check": True,
            "user_question": "",
            "answer": ""
        }

        result = ai_workflow.invoke(ai_state)

        # Update session with AI results
        if result.get("safety_check", True):
            session_store.update_summary(request.room_name, result.get("summary", ""))
            session_store.update_action_items(request.room_name, result.get("action_items", []))

        return {
            "status": "success",
            "message": "Transcription processed"
        }
    except Exception as e:
        logger.error(f"Transcription processing failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Transcription processing failed: {str(e)}")

@app.get("/summary/{room_name}")
async def get_summary(room_name: str):
    """Get current meeting summary"""
    try:
        session = session_store.get_session(room_name)
        return {
            "room_name": room_name,
            "summary": session.summary
        }
    except Exception as e:
        logger.error(f"Failed to get summary for {room_name}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to get summary: {str(e)}")

@app.get("/action-items/{room_name}")
async def get_action_items(room_name: str):
    """Get extracted action items"""
    try:
        session = session_store.get_session(room_name)
        return {
            "room_name": room_name,
            "action_items": session.action_items
        }
    except Exception as e:
        logger.error(f"Failed to get action items for {room_name}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to get action items: {str(e)}")

@app.get("/transcript/{room_name}")
async def get_transcript(room_name: str):
    """Get full meeting transcript"""
    try:
        session = session_store.get_session(room_name)
        transcripts = [
            {
                "speaker": t.speaker,
                "text": t.text,
                "timestamp": t.timestamp.isoformat()
            }
            for t in session.transcripts
        ]
        return {
            "room_name": room_name,
            "transcripts": transcripts
        }
    except Exception as e:
        logger.error(f"Failed to get transcript for {room_name}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to get transcript: {str(e)}")

@app.post("/question")
async def ask_question(request: QuestionRequest):
    """Answer question based on meeting transcript"""
    try:
        session = session_store.get_session(request.room_name)
        transcript_texts = [f"{t.speaker}: {t.text}" for t in session.transcripts]

        # Run QA workflow
        qa_state = {
            "transcripts": transcript_texts,
            "chunked_context": "",
            "summary": "",
            "action_items": [],
            "safety_check": True,
            "user_question": request.question,
            "answer": ""
        }

        result = qa_workflow.invoke(qa_state)

        if not result.get("safety_check", True):
            return {
                "question": request.question,
                "answer": "Unable to answer - content filtered for safety."
            }

        return {
            "question": request.question,
            "answer": result.get("answer", "No answer available.")
        }
    except Exception as e:
        logger.error(f"Question processing failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Question processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
