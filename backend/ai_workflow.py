from typing import TypedDict, List, Annotated
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
import re

class AIState(TypedDict):
    transcripts: List[str]
    chunked_context: str
    summary: str
    action_items: List[str]
    safety_check: bool
    user_question: str
    answer: str

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)

def transcription_ingestion(state: AIState) -> AIState:
    """Node 1: Transcription ingestion - receives transcript chunks"""
    return state

def chunking_and_context(state: AIState) -> AIState:
    """Node 2: Chunking + context windowing - prepares context for AI processing"""
    transcripts = state.get("transcripts", [])

    # Keep last 50 transcript chunks for context window
    recent_transcripts = transcripts[-50:] if len(transcripts) > 50 else transcripts
    chunked_context = "\n".join(recent_transcripts)

    return {**state, "chunked_context": chunked_context}

def summarization(state: AIState) -> AIState:
    """Node 3: Summarization - generates rolling summary"""
    chunked_context = state.get("chunked_context", "")
    previous_summary = state.get("summary", "")

    if not chunked_context:
        return state

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a meeting assistant. Generate a concise, rolling summary of the meeting discussion."),
        ("user", "Previous summary: {previous_summary}\n\nNew transcript:\n{chunked_context}\n\nGenerate an updated summary that incorporates new information:")
    ])

    chain = prompt | llm
    response = chain.invoke({"previous_summary": previous_summary, "chunked_context": chunked_context})
    summary = response.content

    return {**state, "summary": summary}

def action_item_extraction(state: AIState) -> AIState:
    """Node 4: Action item extraction - extracts action items from discussion"""
    chunked_context = state.get("chunked_context", "")

    if not chunked_context:
        return state

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a meeting assistant. Extract clear, actionable items from the meeting transcript. Return only definitive action items, not general discussion points."),
        ("user", "Transcript:\n{chunked_context}\n\nExtract action items (one per line, starting with '-'):")
    ])

    chain = prompt | llm
    response = chain.invoke({"chunked_context": chunked_context})

    # Parse action items
    action_items = []
    for line in response.content.split("\n"):
        line = line.strip()
        if line.startswith("-") or line.startswith("*"):
            action_items.append(line.lstrip("-*").strip())

    return {**state, "action_items": action_items}

def safety_filter(state: AIState) -> AIState:
    """Node 5: Safety filter - basic content checks before displaying AI output"""
    summary = state.get("summary", "")
    action_items = state.get("action_items", [])

    # Basic safety checks
    unsafe_patterns = [
        r"(^|\s)(kill|harm|attack|violence)(\s|$)",
        r"(^|\s)(hack|exploit|breach)(\s|$)",
    ]

    safety_check = True
    content_to_check = summary + " ".join(action_items)

    for pattern in unsafe_patterns:
        if re.search(pattern, content_to_check, re.IGNORECASE):
            safety_check = False
            break

    if not safety_check:
        return {
            **state,
            "summary": "Content filtered for safety.",
            "action_items": [],
            "safety_check": False
        }

    return {**state, "safety_check": True}

def answer_question(state: AIState) -> AIState:
    """Answers user questions based on meeting transcript history"""
    user_question = state.get("user_question", "")
    chunked_context = state.get("chunked_context", "")

    if not user_question:
        return state

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a meeting assistant. Answer questions based only on the meeting transcript provided. If the answer is not in the transcript, say so."),
        ("user", "Meeting transcript:\n{chunked_context}\n\nQuestion: {user_question}\n\nAnswer:")
    ])

    chain = prompt | llm
    response = chain.invoke({"chunked_context": chunked_context, "user_question": user_question})

    return {**state, "answer": response.content}

# Build the LangGraph workflow
def create_ai_workflow():
    workflow = StateGraph(AIState)

    # Add nodes
    workflow.add_node("ingestion_node", transcription_ingestion)
    workflow.add_node("chunking_node", chunking_and_context)
    workflow.add_node("summarization_node", summarization)
    workflow.add_node("action_items_node", action_item_extraction)
    workflow.add_node("safety_node", safety_filter)

    # Define the flow
    workflow.set_entry_point("ingestion_node")
    workflow.add_edge("ingestion_node", "chunking_node")
    workflow.add_edge("chunking_node", "summarization_node")
    workflow.add_edge("summarization_node", "action_items_node")
    workflow.add_edge("action_items_node", "safety_node")
    workflow.add_edge("safety_node", END)

    return workflow.compile()

# Create question-answering workflow
def create_qa_workflow():
    workflow = StateGraph(AIState)

    workflow.add_node("ingestion_node", transcription_ingestion)
    workflow.add_node("chunking_node", chunking_and_context)
    workflow.add_node("qa_node", answer_question)
    workflow.add_node("safety_node", safety_filter)

    workflow.set_entry_point("ingestion_node")
    workflow.add_edge("ingestion_node", "chunking_node")
    workflow.add_edge("chunking_node", "qa_node")
    workflow.add_edge("qa_node", "safety_node")
    workflow.add_edge("safety_node", END)

    return workflow.compile()

ai_workflow = create_ai_workflow()
qa_workflow = create_qa_workflow()
