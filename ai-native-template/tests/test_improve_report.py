"""Tests for scripts/improve_report.py, the retro report."""

from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    "improve_report", ROOT / "scripts" / "improve_report.py"
)
assert spec and spec.loader
imp = importlib.util.module_from_spec(spec)
sys.modules["improve_report"] = imp
spec.loader.exec_module(imp)


def row(n: int, **overrides) -> dict:
    base = {
        "change": f"c{n:02d}",
        "date": f"2027-01-{n:02d}",
        "first_pass_check": False,
        "rework_cycles": 2,
        "review_important": 1,
        "human_corrections": 3,
        "rules_added": 0,
        "repeat_mistakes": 1,
    }
    return {**base, **overrides}


def test_row_problems_flags_missing_and_wrong_types():
    assert imp.row_problems(row(1)) == []
    bad = row(1, rework_cycles=True, first_pass_check=1)
    del bad["date"]
    problems = imp.row_problems(bad)
    assert "date should be str" in problems
    assert "rework_cycles should be int" in problems
    assert "first_pass_check should be bool" in problems


def test_too_few_changes_shows_means_not_trends():
    lines = imp.trend_lines([row(1), row(2)])
    assert "trends start at 6" in lines[0]


def test_no_changes_says_so():
    assert "No changes logged" in imp.trend_lines([])[0]


def test_trends_compare_recent_with_older():
    older = [row(n) for n in range(1, 6)]
    recent = [
        row(n, first_pass_check=True, rework_cycles=0, repeat_mistakes=3)
        for n in range(6, 11)
    ]
    text = "\n".join(imp.trend_lines(older + recent))
    assert "first_pass_check     0.00 ->   1.00  better" in text
    assert "rework_cycles        2.00 ->   0.00  better" in text
    assert "repeat_mistakes      1.00 ->   3.00  worse" in text
    assert "review_important     1.00 ->   1.00  same" in text


CLAUDE_MD = """## Things Claude gets wrong
- Uses a random split; use a time split on event_date (R1, added c01, 2027-01-01)
- Forgets uv run (R2, added c01, 2027-01-01)
- Fresh rule (R3, added c09, 2027-01-09)
"""


def test_rules_that_recur_are_sharpened():
    rows = [row(n) for n in range(1, 10)] + [row(10, rules_triggered=["R1"])]
    text = "\n".join(imp.rule_lines(CLAUDE_MD, rows))
    assert "SHARPEN R1" in text and "c10" in text
    assert "R2" not in text and "R3" not in text


def test_quiet_rules_come_up_for_review():
    rows = [row(1, date=f"2027-02-{n:02d}", change=f"q{n}") for n in range(1, 21)]
    text = "\n".join(imp.rule_lines(CLAUDE_MD, rows))
    assert "REVIEW  R1" in text and "quiet for 20 changes" in text


def test_no_rules_needing_attention():
    assert imp.rule_lines("no tags here", [row(1)]) == ["  No rule needs attention."]


def runs(overhead: float, rate: float, count: int = 12) -> list[dict]:
    return [
        {
            "success": True,
            "points": p,
            "minutes": overhead + rate * p,
            "cost_usd": 0.5 * p,
        }
        for p in [1, 2, 3, 4, 5, 6] * (count // 6)
    ]


def test_calibration_needs_enough_runs():
    assert "calibration starts at 10" in imp.calibration_lines(runs(10, 5, 6), 3)[0]


def test_calibration_suggests_the_break_even_size():
    text = "\n".join(imp.calibration_lines(runs(10, 5), 3))
    assert "Suggested POINTS_PER_AGENT = 2 (current: 3)" in text
    assert "Cost per point: $0.50" in text


def test_calibration_ignores_failed_runs_and_flat_slopes():
    flat = [{"success": True, "points": 2, "minutes": 9}] * 12
    assert "no slope" in imp.calibration_lines(flat, 3)[0]
    failed = [{**r, "success": False} for r in runs(10, 5)]
    assert "0 usable" in imp.calibration_lines(failed, 3)[0]


def test_report_end_to_end_and_flags_bad_rows(tmp_path):
    reports = tmp_path / "reports"
    reports.mkdir()
    lines = [json.dumps(row(n)) for n in range(1, 4)] + ["{not json", '{"change": "x"}']
    (reports / "sdlc_log.jsonl").write_text("\n".join(lines) + "\n")
    (tmp_path / "CLAUDE.md").write_text(CLAUDE_MD)
    text, code = imp.report(tmp_path)
    assert code == 1
    assert "== Scorecard" in text and "3 change(s) logged" in text
    assert "not JSON" in text and "x: change" not in text
    assert "x: date should be str" in text


def test_main_with_clean_logs_exits_zero(tmp_path, capsys):
    assert imp.main(["--root", str(tmp_path)]) == 0
    assert "No changes logged" in capsys.readouterr().out
