import json
import re

import google.generativeai as genai

from app.core.config import settings


def get_match_analysis(
    candidate_skills: list[str],
    candidate_resume_text: str,
    job_title: str,
    job_description: str,
    required_skills: list[str],
) -> dict:
    """Evaluate candidate-to-job fit using Gemini and return a structured match dict."""
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = (
            "You are evaluating how well a candidate matches a job. "
            "Return ONLY valid JSON with this exact shape: "
            '{"match_percentage": <number 0-100>, "matching_skills": [...], "missing_skills": [...], "explanation": "<2-3 sentence explanation>"}'
            "\n\nCandidate skills: "
            f"{candidate_skills}\n"
            "Candidate resume text: "
            f"{candidate_resume_text}\n\n"
            "Job title: "
            f"{job_title}\n"
            "Job description: "
            f"{job_description}\n"
            "Required skills: "
            f"{required_skills}"
        )

        response = model.generate_content(prompt)
        raw_text = response.text.strip()

        cleaned = re.sub(r"```(?:json)?\s*", "", raw_text)
        cleaned = cleaned.replace("```", "").strip()

        parsed = json.loads(cleaned)
        return parsed
    except Exception:
        return {
            "match_percentage": 0,
            "matching_skills": [],
            "missing_skills": [],
            "explanation": "AI matching temporarily unavailable, please try again.",
        }
