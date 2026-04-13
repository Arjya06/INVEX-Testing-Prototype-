"""
Mutual fund data loader — reads from my_funds.csv in the same directory.

CSV columns required:
  name, amc, category, return_3y, expense_ratio, score, risk_level, profile

The `profile` column must be one of: Conservative, Moderate, Aggressive
"""

import csv
import os

# ── Config ────────────────────────────────────────────────────────────────────

# Path to your CSV file (must be in the same folder as this file)
CSV_PATH = os.path.join(os.path.dirname(__file__), "my_funds.csv")

# Equity / Debt allocation per profile (you can change these)
ALLOCATION = {
    "Conservative": {"equity_pct": 20, "debt_pct": 80},
    "Moderate":     {"equity_pct": 60, "debt_pct": 40},
    "Aggressive":   {"equity_pct": 90, "debt_pct": 10},
}

# ── Loader ────────────────────────────────────────────────────────────────────

def _load_from_csv(path: str) -> dict:
    """
    Read my_funds.csv and group funds by profile.
    Returns a dict shaped like FUND_DATA below.
    """
    result = {
        "Conservative": {"equity_pct": 20, "debt_pct": 80, "funds": []},
        "Moderate":     {"equity_pct": 60, "debt_pct": 40, "funds": []},
        "Aggressive":   {"equity_pct": 90, "debt_pct": 10, "funds": []},
    }

    if not os.path.exists(path):
        print(f"[fund_data] WARNING: {path} not found — using empty dataset.")
        return result

    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            # Strip whitespace from all values
            row = {k.strip(): v.strip() for k, v in row.items()}

            profile = row.get("profile", "").strip().capitalize()
            # Accept "conservative" / "CONSERVATIVE" etc.
            matched = None
            for key in result:
                if key.lower() == profile.lower():
                    matched = key
                    break

            if not matched:
                print(f"[fund_data] Skipping row — unknown profile '{profile}': {row}")
                continue

            fund = {
                "name":          row.get("name", "Unknown Fund"),
                "amc":           row.get("amc", ""),
                "category":      row.get("category", ""),
                "return_3y":     row.get("return_3y", "N/A"),
                "expense_ratio": row.get("expense_ratio", "N/A"),
                "score":         _safe_int(row.get("score", "0")),
                "risk_level":    row.get("risk_level", ""),
            }
            result[matched]["funds"].append(fund)

    # Optionally sort by score descending so top funds appear first
    for profile_data in result.values():
        profile_data["funds"].sort(key=lambda f: f["score"], reverse=True)

    print(f"[fund_data] Loaded from CSV:")
    for profile, data in result.items():
        print(f"  {profile}: {len(data['funds'])} funds")

    return result


def _safe_int(value: str) -> int:
    try:
        return int(float(value))
    except (ValueError, TypeError):
        return 0


# ── Load data at import time ──────────────────────────────────────────────────

FUND_DATA = _load_from_csv(CSV_PATH)


# ── Monte Carlo projection parameters ────────────────────────────────────────

MONTE_CARLO_PARAMS = {
    "Conservative": {
        "optimistic_cagr":    0.09,
        "median_cagr":        0.08,
        "conservative_cagr":  0.07,
    },
    "Moderate": {
        "optimistic_cagr":    0.14,
        "median_cagr":        0.12,
        "conservative_cagr":  0.10,
    },
    "Aggressive": {
        "optimistic_cagr":    0.18,
        "median_cagr":        0.155,
        "conservative_cagr":  0.13,
    },
}


def generate_projection(profile: str, initial_investment: float = 100000) -> list:
    """Generate a 10-year Monte Carlo projection for the given risk profile."""
    params = MONTE_CARLO_PARAMS.get(profile, MONTE_CARLO_PARAMS["Moderate"])
    return [
        {
            "year": year,
            "optimistic":    round(initial_investment * (1 + params["optimistic_cagr"]) ** year),
            "median":        round(initial_investment * (1 + params["median_cagr"]) ** year),
            "conservative":  round(initial_investment * (1 + params["conservative_cagr"]) ** year),
        }
        for year in range(0, 11)
    ]
