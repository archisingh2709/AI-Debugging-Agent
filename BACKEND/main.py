import json

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from BACKEND.ai_agent import analyze_error
from BACKEND.database import (
    init_db,
    save_debugging_session,
    get_debugging_history,
)


app = FastAPI(
    title="DebugAI",
    description="AI-Powered Code Debugging Agent",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DebugRequest(BaseModel):
    language: str
    code: str
    error: str


# Initialize database
init_db()


@app.get("/")
def home():
    return {
        "project": "DebugAI",
        "message": "AI Debugging Agent is running 🚀",
        "status": "online",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/debug")
def debug_code(request: DebugRequest):

    # Ask Gemini to analyze the code
    analysis = analyze_error(
        request.language,
        request.code,
        request.error,
    )

    # Save JSON analysis in SQLite
    save_debugging_session(
        request.language,
        request.code,
        request.error,
        json.dumps(analysis, ensure_ascii=False),
    )

    # Send structured JSON to frontend
    return {
        "success": True,
        "analysis": analysis,
    }


@app.get("/history")
def history():

    sessions = get_debugging_history()

    result = []

    for session in sessions:

        analysis_text = session[4]

        # Convert saved JSON string back into an object
        try:
            analysis = json.loads(analysis_text)

        except (json.JSONDecodeError, TypeError):

            # Support your old session that was saved
            # before we changed to JSON format.
            analysis = {
                "error_type": "Previous Analysis",
                "severity": "Unknown",
                "root_cause": "",
                "problem_location": "",
                "explanation": analysis_text,
                "recommended_fix": "",
                "fixed_code": "",
                "prevention_tips": [],
            }

        result.append(
            {
                "id": session[0],
                "language": session[1],
                "code": session[2],
                "error": session[3],
                "analysis": analysis,
                "created_at": session[5],
            }
        )

    return {
        "success": True,
        "count": len(result),
        "sessions": result,
    }