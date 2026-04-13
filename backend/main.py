"""
Invex Backend — FastAPI Application
Robo-advisory API for mutual fund portfolio recommendation.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List

from fund_data import FUND_DATA, generate_projection

app = FastAPI(
    title="Invex API",
    description="AI-powered mutual fund portfolio recommendation engine",
    version="1.0.0",
)

# Enable CORS for all origins (local development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pydantic Models ──────────────────────────────────────────────────────────

class AssessRequest(BaseModel):
    answers: List[int] = Field(
        ...,
        min_length=10,
        max_length=10,
        description="Array of 10 integer point values from the questionnaire",
    )


class AssessResponse(BaseModel):
    score: int
    profile: str
    equity_pct: int
    debt_pct: int


class RecommendRequest(BaseModel):
    profile: str = Field(
        ...,
        description="Risk profile: Conservative, Moderate, or Aggressive",
    )


class RecommendResponse(BaseModel):
    funds: list
    allocation: dict
    projection: list


# ── Profile Mapping ──────────────────────────────────────────────────────────

PROFILE_MAP = {
    "Conservative": {"equity_pct": 20, "debt_pct": 80},
    "Moderate": {"equity_pct": 60, "debt_pct": 40},
    "Aggressive": {"equity_pct": 90, "debt_pct": 10},
}


def classify_risk(score: int) -> str:
    """Map total questionnaire score to a risk profile."""
    if score <= 35:
        return "Conservative"
    elif score <= 54:
        return "Moderate"
    else:
        return "Aggressive"


# ── API Endpoints ────────────────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


@app.post("/api/assess", response_model=AssessResponse)
def assess_risk(request: AssessRequest):
    """
    Accepts 10 questionnaire answers (point values),
    sums them, and returns the risk profile classification.
    """
    score = sum(request.answers)
    profile = classify_risk(score)
    allocation = PROFILE_MAP[profile]

    return AssessResponse(
        score=score,
        profile=profile,
        equity_pct=allocation["equity_pct"],
        debt_pct=allocation["debt_pct"],
    )


@app.post("/api/recommend", response_model=RecommendResponse)
def recommend_funds(request: RecommendRequest):
    """
    Given a risk profile, returns the recommended funds,
    allocation split, and Monte Carlo projection data.
    """
    profile = request.profile.capitalize()

    # Fix casing: "aggressive" → "Aggressive"
    profile_key = None
    for key in FUND_DATA:
        if key.lower() == profile.lower():
            profile_key = key
            break

    if not profile_key:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid profile: {request.profile}. Must be Conservative, Moderate, or Aggressive.",
        )

    data = FUND_DATA[profile_key]
    projection = generate_projection(profile_key)

    return RecommendResponse(
        funds=data["funds"],
        allocation={
            "equity_pct": data["equity_pct"],
            "debt_pct": data["debt_pct"],
        },
        projection=projection,
    )


# ── Entry Point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
