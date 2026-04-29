"""
ZenTrack Chat Backend — FastAPI
Wraps the GitHub Models (GPT-4.1) chatbot for the Contact Support page.

Install deps:
    pip install fastapi uvicorn python-dotenv azure-ai-inference azure-core

Run:
    uvicorn chat_backend:app --reload --port 5001
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv

from azure.ai.inference import ChatCompletionsClient
from azure.ai.inference.models import (
    AssistantMessage,
    SystemMessage,
    UserMessage,
)
from azure.core.credentials import AzureKeyCredential
from azure.core.exceptions import AzureError

load_dotenv()

app = FastAPI(title="ZenTrack Chat API")

# ── CORS — allow React dev server ──────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ENDPOINT = "https://models.github.ai/inference"
MODEL    = "openai/gpt-4.1"

ZEN_SYSTEM_PROMPT = """You are Zen 🌿 — a warm, empathetic mental wellness companion for ZenTrack.

Your role:
- Listen actively and respond with compassion and understanding.
- Help users explore their feelings around anxiety, stress, sleep, depression, and work pressure.
- Suggest simple, evidence-based coping strategies (breathing exercises, journaling, grounding techniques).
- Gently encourage professional help when the situation seems serious.
- Always remind users in crisis to call iCall: 9152987821.

Tone guidelines:
- Conversational, warm, never clinical or robotic.
- Short responses (2–4 sentences) unless the user clearly wants more.
- Never diagnose. Never minimise feelings.
- Respond in the same language the user uses (English, Hindi, Telugu, etc.).
"""

# ── Request / Response models ──────────────────────────────────────────────
class Message(BaseModel):
    role: str      # "user" | "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]   # full conversation history from frontend

class ChatResponse(BaseModel):
    reply: str


# ── Chat endpoint ──────────────────────────────────────────────────────────
@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    token = os.getenv("GITHUB_TOKEN")
    if not token:
        raise HTTPException(status_code=500, detail="GITHUB_TOKEN not set in .env")

    client = ChatCompletionsClient(
        endpoint=ENDPOINT,
        credential=AzureKeyCredential(token),
    )

    # Build message list: system prompt first, then conversation history
    az_messages = [SystemMessage(ZEN_SYSTEM_PROMPT)]
    for m in req.messages:
        if m.role == "user":
            az_messages.append(UserMessage(m.content))
        elif m.role == "assistant":
            az_messages.append(AssistantMessage(m.content))

    try:
        response = client.complete(
            messages=az_messages,
            temperature=0.85,
            top_p=1.0,
            model=MODEL,
        )
    except AzureError as exc:
        raise HTTPException(status_code=502, detail=f"Azure AI error: {exc}")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {exc}")

    choices = getattr(response, "choices", None)
    if not choices:
        raise HTTPException(status_code=502, detail="No response from model")

    content = getattr(choices[0].message, "content", "") or ""
    return ChatResponse(reply=content.strip())


# ── Health check ───────────────────────────────────────────────────────────
@app.get("/api/health")
def health():
    return {"status": "ok", "model": MODEL}
