"""Tests for scripts/orchestrate.py: plan parsing, team sizing and ownership.

These pin the sizing rule. If you recalibrate a constant (IMPROVE.md, Retro),
change the expected values here in the same change, on purpose.
"""

from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _load(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / f"{name}.py")
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


orc = _load("orchestrate")
Package = orc.Package


def pkg(pid: str, size: str = "M", deps: tuple[str, ...] = (), owns=None):
    return Package(pid, tuple(owns or [f"src/{pid}.py"]), deps, size)


PLAN = """# Plan
## Order of work
| not | this | table | at all |
|---|---|---|---|
| X | `a.py` | – | L |

## Work packages
<!--
| P9 | `ignored.py` | – | L | |
-->
| ID | Owns (files) | Depends on | Size | Skill |
|---|---|---|---|---|
| P0 | `src/pkg/common.py` | – | S | – |
| P1 | `src/pkg/features.py`, `tests/test_f.py` | P0 | M | `ds-modeling-standards` |
| P2 | `src/pkg/report.py` | P0 | l | |

## Risks
- none
"""


def test_parse_reads_only_the_work_packages_table():
    packages = orc.parse_packages(PLAN)
    assert [p.id for p in packages] == ["P0", "P1", "P2"]
    assert packages[1].owns == ("src/pkg/features.py", "tests/test_f.py")
    assert packages[1].depends_on == ("P0",)
    assert packages[1].skill == "ds-modeling-standards"
    assert packages[0].depends_on == ()
    assert packages[2].size == "L"


def test_parse_with_no_table_means_no_packages():
    assert orc.parse_packages("# Plan\n## Order of work\n1. step\n") == []


def test_parse_refuses_a_bad_size():
    bad = "## Work packages\n| ID | Owns | Dep | Size |\n|---|---|---|---|\n"
    bad += "| P1 | `a.py` | – | XL? |\n"
    with pytest.raises(orc.PlanError, match="size must be"):
        orc.parse_packages(bad)


@pytest.mark.parametrize(
    ("packages", "message"),
    [
        ([pkg("P1"), pkg("P1")], "duplicate"),
        ([pkg("P1", deps=("P7",))], "unknown"),
        ([pkg("P1", owns=["a.py"]), pkg("P2", owns=["a.py"])], "prepare package"),
        ([Package("P1", (), (), "S")], "owns no files"),
    ],
)
def test_validate_refuses_plans_builders_would_trip_over(packages, message):
    with pytest.raises(orc.PlanError, match=message):
        orc.validate(packages)


def test_waves_follow_dependencies():
    packages = [pkg("P2", deps=("P1",)), pkg("P1"), pkg("P3")]
    assert [[p.id for p in w] for w in orc.waves(packages)] == [["P1", "P3"], ["P2"]]


def test_waves_refuse_a_cycle():
    with pytest.raises(orc.PlanError, match="cycle"):
        orc.waves([pkg("P1", deps=("P2",)), pkg("P2", deps=("P1",))])


def test_small_change_runs_solo():
    team = orc.team_plan([pkg("P1", "S"), pkg("P2", "M")])  # 3 points
    assert team["mode"] == "solo"
    assert team["peak_builders"] == 0
    assert [len(w["builders"]) for w in team["waves"]] == [1]


def test_one_package_runs_solo_however_big():
    assert orc.team_plan([pkg("P1", "L")])["mode"] == "solo"


def test_no_packages_runs_solo():
    team = orc.team_plan([])
    assert team["mode"] == "solo"
    assert team["waves"] == []


def test_one_builder_per_three_points_per_wave():
    team = orc.team_plan([pkg("P1", "M"), pkg("P2", "M")])  # 4 points -> 2
    assert team["mode"] == "team"
    assert team["peak_builders"] == 2


def test_builders_are_capped_at_three():
    team = orc.team_plan([pkg(f"P{i}", "L") for i in range(6)])  # 18 points
    assert team["peak_builders"] == 3
    loads = [b["points"] for b in team["waves"][0]["builders"]]
    assert loads == [6, 6, 6]


def test_never_more_builders_than_packages():
    assert orc.builders_for([pkg("P1", "L"), pkg("P2", "L")], 1, 3) == 2


def test_a_prepare_package_runs_alone_first():
    team = orc.team_plan(orc.parse_packages(PLAN))
    first, second = team["waves"]
    assert [b["packages"] for b in first["builders"]] == [["P0"]]
    assert sorted(p for b in second["builders"] for p in b["packages"]) == [
        "P1",
        "P2",
    ]
    assert team["peak_builders"] == 2


def test_assign_balances_largest_first():
    wave = [pkg("A", "L"), pkg("B", "M"), pkg("C", "M"), pkg("D", "S")]
    groups = orc.assign(wave, 2)
    assert sorted(sum(p.points for p in g) for g in groups) == [4, 4]


def test_builder_lists_its_skills_and_files():
    team = orc.team_plan(orc.parse_packages(PLAN))
    builders = {b["name"]: b for w in team["waves"] for b in w["builders"]}
    with_skill = [b for b in builders.values() if "P1" in b["packages"]][0]
    assert with_skill["skills"] == ["ds-modeling-standards"]
    assert "tests/test_f.py" in with_skill["owns"]


@pytest.mark.parametrize(
    ("rel", "owned"),
    [
        ("src/a.py", True),
        ("src/sub/b.py", True),
        ("tests/test_a.py", True),
        ("src/c.txt", False),
        ("docs/spec.md", False),
    ],
)
def test_owns_path_exact_glob_and_folder(rel, owned):
    owns = ["src/a.py", "src/*.py", "tests/"]
    assert orc.owns_path(rel, owns) is owned


def test_outside_package_lists_stray_files():
    assert orc.outside_package(["a.py", "b.py", ""], ["a.py"]) == ["b.py"]


def _worktree(tmp_path: Path, owns: str) -> Path:
    (tmp_path / ".claude").mkdir()
    (tmp_path / ".claude" / "PACKAGE").write_text(owns)
    return tmp_path


def test_ownership_allows_owned_file(tmp_path):
    root = _worktree(tmp_path, "src/a.py\n")
    assert orc.ownership_error(str(root / "src" / "a.py")) is None


def test_ownership_blocks_other_files(tmp_path):
    root = _worktree(tmp_path, "src/a.py\n")
    error = orc.ownership_error(str(root / "src" / "b.py"))
    assert error and "isn't in this builder's package" in error


def test_ownership_blocks_editing_the_package_itself(tmp_path):
    root = _worktree(tmp_path, ".claude/*\n")
    error = orc.ownership_error(str(root / ".claude" / "PACKAGE"))
    assert error and "own package" in error


def test_ownership_blocks_files_outside_any_worktree(tmp_path):
    error = orc.ownership_error(str(tmp_path / "src" / "a.py"))
    assert error and "own worktree" in error


def test_ownership_resolves_relative_paths(tmp_path):
    root = _worktree(tmp_path, "src/a.py\n")
    assert orc.ownership_error("src/a.py", cwd=str(root)) is None


def test_hook_exit_codes(tmp_path, monkeypatch, capsys):
    root = _worktree(tmp_path, "src/a.py\n")
    for name, code in [("a.py", 0), ("b.py", 2)]:
        payload = {"tool_input": {"file_path": str(root / "src" / name)}}
        monkeypatch.setattr("sys.stdin", _Stdin(json.dumps(payload)))
        assert orc.hook_owned() == code
    assert "Blocked" in capsys.readouterr().err


class _Stdin:
    def __init__(self, text: str):
        self.text = text

    def read(self, *_):
        return self.text


def test_brief_names_the_worktree_files_and_skills():
    builder = {
        "name": "w1b1",
        "packages": ["P1"],
        "points": 2,
        "owns": ["src/a.py"],
        "skills": ["ds-modeling-standards"],
    }
    text = orc.brief(builder, Path("/tmp/wt"), "churn")
    assert "/tmp/wt" in text and "- src/a.py" in text
    assert "ds-modeling-standards" in text and "uv sync" in text


def test_brief_uses_bun_install_in_a_bun_project(tmp_path, monkeypatch):
    (tmp_path / "bun.lock").write_text("")
    monkeypatch.chdir(tmp_path)
    builder = {
        "name": "w1b1",
        "packages": ["P1"],
        "points": 1,
        "owns": ["src/a.ts"],
        "skills": [],
    }
    text = orc.brief(builder, Path("/tmp/wt"), "fix")
    assert "`bun install`" in text and "uv sync" not in text


def test_agent_instructions_drop_frontmatter(tmp_path, monkeypatch):
    agents = tmp_path / ".claude" / "agents"
    agents.mkdir(parents=True)
    (agents / "builder.md").write_text("---\nname: builder\n---\nDo the work.\n")
    monkeypatch.chdir(tmp_path)
    assert orc.agent_instructions("builder") == "Do the work.\n"


# --- prepare and finish, against a real throwaway git repo -------------------

TEAM_PLAN = """## Work packages
| ID | Owns | Depends on | Size | Skill |
|---|---|---|---|---|
| P1 | `src/a.py` | – | M | |
| P2 | `src/b.py` | – | M | |
"""


def _run(*args: str, cwd: Path) -> None:
    subprocess.run(args, cwd=cwd, check=True, capture_output=True)


@pytest.fixture
def repo(tmp_path, monkeypatch):
    _run("git", "init", "-q", "-b", "main", cwd=tmp_path)
    _run("git", "config", "user.email", "t@example.com", cwd=tmp_path)
    _run("git", "config", "user.name", "Test", cwd=tmp_path)
    (tmp_path / ".gitignore").write_text(".claude/worktrees/\nreports/\n")
    plan = tmp_path / "docs" / "changes" / "feat" / "plan.md"
    plan.parent.mkdir(parents=True)
    plan.write_text(TEAM_PLAN)
    _run("git", "add", "-A", cwd=tmp_path)
    _run("git", "commit", "-qm", "Setup", cwd=tmp_path)
    _run("git", "checkout", "-qb", "feat", cwd=tmp_path)
    monkeypatch.chdir(tmp_path)
    return tmp_path


def test_change_branch_refuses_main(repo):
    _run("git", "checkout", "-q", "main", cwd=repo)
    with pytest.raises(RuntimeError, match="change branch"):
        orc.change_branch()


def test_prepare_refuses_uncommitted_work(repo):
    (repo / "docs" / "changes" / "feat" / "plan.md").write_text(TEAM_PLAN + "\n")
    with pytest.raises(RuntimeError, match="commit plan.md"):
        orc.prepare("w1b1")


def test_prepare_then_finish_merges_owned_work(repo):
    info = orc.prepare("w1b1")
    worktree = Path(info["worktree"])
    assert (worktree / ".claude" / "PACKAGE").read_text() == "src/a.py\n"
    (worktree / "src").mkdir()
    (worktree / "src" / "a.py").write_text("A = 1\n")
    assert orc.finish("w1b1", info["started"]) == 0
    assert (repo / "src" / "a.py").read_text() == "A = 1\n"
    assert not worktree.exists()
    row = json.loads((repo / "reports" / "agent_runs.jsonl").read_text())
    assert row["builder"] == "w1b1" and row["points"] == 2


def test_finish_refuses_files_outside_the_package(repo):
    info = orc.prepare("w1b2")
    worktree = Path(info["worktree"])
    (worktree / "src").mkdir()
    (worktree / "src" / "b.py").write_text("B = 1\n")
    (worktree / "src" / "a.py").write_text("stray\n")
    assert orc.finish("w1b2", info["started"]) == 1
    assert not (repo / "src").exists()


def test_main_plan_only_prints_the_team(repo, capsys):
    assert orc.main(["--plan-only"]) == 0
    team = json.loads(capsys.readouterr().out)
    assert team["mode"] == "team" and team["peak_builders"] == 2
