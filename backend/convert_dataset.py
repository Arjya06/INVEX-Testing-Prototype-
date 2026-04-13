"""
One-time script to convert the 3 user-provided CSVs into my_funds.csv.
Run this from the backend directory:
    python convert_dataset.py
"""

import csv
import re
import os

SRC = {
    "Conservative": r"c:\Users\arjya\Desktop\invex-app\conservative_mutual_funds_2025.csv",
    "Moderate":     r"c:\Users\arjya\Desktop\invex-app\moderate_mutual_funds_2025.csv",
    "Aggressive":   r"c:\Users\arjya\Desktop\invex-app\aggressive_mutual_funds_2025.csv",
}

OUT = os.path.join(os.path.dirname(__file__), "my_funds.csv")

# ── Helpers ───────────────────────────────────────────────────────────────────

def extract_3y_return(returns_str: str) -> str:
    """Pull out the 3Y CAGR from strings like '1Y: 7.03%, 3Y: 7.13%, 5Y: 5.74%'"""
    match = re.search(r"3[Yy][:\s]+([0-9.]+%?)", returns_str)
    if match:
        val = match.group(1).strip()
        return val if "%" in val else val + "%"
    # Fallback: take first number found
    match = re.search(r"([0-9.]+)%", returns_str)
    return match.group(0) if match else "N/A"

def extract_sharpe(risk_str: str) -> float:
    """Extract Sharpe ratio to use as scoring basis."""
    match = re.search(r"[Ss]harpe[:\s]+([0-9.]+)", risk_str)
    return float(match.group(1)) if match else 0.0

def extract_alpha(risk_str: str) -> float:
    match = re.search(r"[Aa]lpha[:\s]+([-0-9.]+)", risk_str)
    return float(match.group(1)) if match else 0.0

def compute_score(expense_ratio: str, sharpe: float, alpha: float) -> int:
    """
    Simple composite score 0–100:
      - Sharpe (0–3 scale) → 0–50 pts
      - Alpha (0–10 scale) → 0–30 pts
      - Low expense ratio  → 0–20 pts
    """
    sharpe_score = min(sharpe / 3.0, 1.0) * 50

    alpha_clamped = max(min(alpha, 10.0), 0.0)
    alpha_score = (alpha_clamped / 10.0) * 30

    try:
        er = float(expense_ratio.replace("%", "").strip())
        expense_score = max(0, (1.5 - er) / 1.5) * 20
    except ValueError:
        expense_score = 10

    return round(sharpe_score + alpha_score + expense_score)

def map_risk_level(category: str, sharpe: float) -> str:
    cat = category.lower()
    if "liquid" in cat or "short duration" in cat or "corporate bond" in cat:
        return "Low to Moderate"
    if "conservative hybrid" in cat:
        return "Moderate"
    if "large cap" in cat:
        return "Very High"
    if "flexi" in cat or "aggressive hybrid" in cat:
        return "Very High"
    if "mid cap" in cat or "mid-cap" in cat:
        return "Very High"
    if "small cap" in cat or "small-cap" in cat:
        return "Very High"
    if "sectoral" in cat or "technology" in cat or "infrastructure" in cat:
        return "Very High"
    return "High"

def clean_expense(expense: str) -> str:
    return expense.strip() if expense.strip().endswith("%") else expense.strip() + "%"

# ── Main conversion ──────────────────────────────────────────────────────────

rows_out = []

for profile, src_path in SRC.items():
    if not os.path.exists(src_path):
        print(f"[SKIP] File not found: {src_path}")
        continue

    with open(src_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            name     = row.get("Fund Name", "").strip()
            amc      = row.get("AMC", "").strip()
            category = row.get("Category", "").strip()
            expense  = clean_expense(row.get("Expense Ratio", "0%"))
            returns  = row.get("Historical Returns (CAGR)", "")
            risk_str = row.get("Risk Ratios", "")

            if not name:
                continue

            return_3y  = extract_3y_return(returns)
            sharpe     = extract_sharpe(risk_str)
            alpha      = extract_alpha(risk_str)
            score      = compute_score(expense, sharpe, alpha)
            risk_level = map_risk_level(category, sharpe)

            rows_out.append({
                "name":          name,
                "amc":           amc,
                "category":      category,
                "return_3y":     return_3y,
                "expense_ratio": expense,
                "score":         score,
                "risk_level":    risk_level,
                "profile":       profile,
            })

    print(f"[OK] {profile}: read {src_path}")

# Write output
with open(OUT, "w", newline="", encoding="utf-8") as f:
    fieldnames = ["name","amc","category","return_3y","expense_ratio","score","risk_level","profile"]
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows_out)

print(f"\n✅ Done! Wrote {len(rows_out)} funds to:\n   {OUT}")

# Print summary
from collections import Counter
counts = Counter(r["profile"] for r in rows_out)
for p, n in counts.items():
    print(f"   {p}: {n} funds")
