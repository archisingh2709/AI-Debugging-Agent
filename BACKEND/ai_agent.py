import os
import json
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from .env file")

client = genai.Client(api_key=API_KEY)


def analyze_error(language: str, code: str, error: str):

    prompt = f"""
You are DebugAI, an expert software debugging agent.

Analyze this programming error.

Language:
{language}

Code:
{code}

Error:
{error}

Return ONLY valid JSON.

Do not use markdown.
Do not use ```.

Use exactly this structure:

{{
  "error_type": "string",
  "severity": "Low",
  "root_cause": "string",
  "problem_location": "string",
  "explanation": "string",
  "recommended_fix": "string",
  "fixed_code": "string",
  "prevention_tips": [
    "string",
    "string",
    "string"
  ]
}}

Rules:
- error_type should contain the actual error.
- severity must be exactly one of: Low, Medium, High, Critical.
- root_cause should explain why the error happened.
- problem_location should identify the relevant line or code.
- explanation should be easy to understand.
- recommended_fix should explain how to solve it.
- fixed_code must contain the complete corrected source code.
- prevention_tips must contain exactly 3 useful tips.
- Return valid JSON only.
"""

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    text = response.text.strip()

    # Remove accidental markdown fences if Gemini adds them
    if text.startswith("```"):
        text = text.replace("```json", "", 1)
        text = text.replace("```", "")
        text = text.strip()

    try:
        result = json.loads(text)
    except json.JSONDecodeError:
        return {
            "error_type": "Analysis Error",
            "severity": "Unknown",
            "root_cause": "AI returned an invalid response format.",
            "problem_location": "Unknown",
            "explanation": text,
            "recommended_fix": "Please run the analysis again.",
            "fixed_code": "",
            "prevention_tips": []
        }

    return result