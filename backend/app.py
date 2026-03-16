from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # allow the React dev server to call us


def _parse_date(date_str: Optional[str]) -> datetime:
    if not date_str:
        return datetime.now()
    try:
        return datetime.fromisoformat(date_str)
    except ValueError:
        return datetime.now()


def _build_plan(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Very lightweight planner that uses provided events/tasks and fills the gaps
    with focus blocks and recaps. In production, swap this for an LLM-backed
    planner with user preferences and real calendar/email data.
    """
    now = _parse_date(data.get("date"))
    tz = data.get("timezone", "UTC")
    day_label = now.strftime("%A, %B %d")

    # Input hints
    events: List[Dict[str, Any]] = data.get("events", [])
    tasks: List[Dict[str, Any]] = data.get("tasks", [])
    focus_minutes = int(data.get("focus_minutes", 90))

    # Seed blocks with provided events in chronological order
    blocks: List[Dict[str, Any]] = []
    sorted_events = sorted(events, key=lambda e: e.get("start", ""))
    for event in sorted_events:
        blocks.append(
            {
                "time": event.get("start_label", event.get("start", "")),
                "title": event.get("title", "Event"),
                "desc": event.get("note", "Scheduled"),
                "highlight": False,
            }
        )

    # Add a focus block mid-morning
    focus_start = now.replace(hour=11, minute=0, second=0, microsecond=0)
    blocks.append(
        {
            "time": focus_start.strftime("%H:%M"),
            "title": "Deep work block",
            "desc": f"Focus mode for {focus_minutes} minutes on your top task.",
            "highlight": True,
        }
    )

    # Add two task-driven actions
    top_tasks = tasks[:2] if tasks else [
        {"title": "Reply to investor thread", "desc": "Draft in approval mode."},
        {"title": "Reschedule cardio to tomorrow", "desc": "Adjust calendar and notify partner."},
    ]
    for idx, task in enumerate(top_tasks):
        time_label = (now.replace(hour=9, minute=30, second=0, microsecond=0) + timedelta(hours=idx)).strftime("%H:%M")
        blocks.append(
            {
                "time": time_label,
                "title": task.get("title", "Task"),
                "desc": task.get("desc", "Auto-generated task"),
                "highlight": False,
            }
        )

    # Add wrap-up
    wrap = now.replace(hour=18, minute=30, second=0, microsecond=0)
    blocks.append(
        {
            "time": wrap.strftime("%H:%M"),
            "title": "Wrap + recap",
            "desc": "Log wins, queue follow-ups, and set first task for tomorrow.",
            "highlight": False,
        }
    )

    # Make the list stable for UI (sorted by time label where possible)
    def time_key(block: Dict[str, Any]) -> Any:
        try:
            return datetime.strptime(block["time"], "%H:%M").time()
        except Exception:
            return block["time"]

    blocks = sorted(blocks, key=time_key)

    stats = {
        "auto_resolved": data.get("stat_auto_resolved", "92%"),
        "hours_saved": data.get("stat_hours_saved", "3.1h"),
        "footprint": data.get("stat_footprint", "48"),
    }

    return {
        "date": day_label,
        "timezone": tz,
        "blocks": blocks,
        "voice_prompt": 'Say: "Atlas, push my 1:1 to after lunch and draft a polite note."',
        "stats": stats,
    }


def _summarize_email(text: str) -> str:
    """
    Placeholder summarizer: first 40 words and a count. Swap with LLM in prod.
    """
    words = text.split()
    summary = " ".join(words[:40])
    if len(words) > 40:
        summary += f"... (+{len(words) - 40} words)"
    return summary or "No content provided."


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "atlas-backend"})


@app.post("/api/plan")
def plan():
    data = request.get_json(force=True, silent=True) or {}
    payload = _build_plan(data)
    return jsonify(payload)


@app.post("/api/summarize")
def summarize():
    data = request.get_json(force=True, silent=True) or {}
    text = data.get("text", "")
    return jsonify({"summary": _summarize_email(text)})


@app.post("/api/intent")
def intent():
    """
    Mock voice/intent endpoint that turns a natural request into a structured action.
    """
    data = request.get_json(force=True, silent=True) or {}
    utterance = data.get("utterance", "")
    action = {
        "type": "reschedule",
        "target": "meeting",
        "new_time": "after lunch",
        "note": "Drafted a polite update; awaiting your confirmation.",
    }
    return jsonify({"heard": utterance, "action": action})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
