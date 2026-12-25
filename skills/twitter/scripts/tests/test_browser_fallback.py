"""Unit tests for cookie handoff to agent-browser, against a stub binary."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest

from lib import browser_fallback

COOKIES = {"auth_token": "FAKE-AUTH-TOKEN", "ct0": "FAKE-CT0"}


@pytest.fixture
def stub(tmp_path, monkeypatch):
    def install(exit_code: int) -> Path:
        binary = tmp_path / "agent-browser"
        binary.write_text(
            "#!/bin/sh\n"
            f'printf "%s\\n" "$@" >> "{tmp_path}/argv"\n'
            f'tee "{tmp_path}/stdin" >&2\n'
            f"exit {exit_code}\n"
        )
        binary.chmod(0o755)
        monkeypatch.setenv("PATH", str(tmp_path), prepend=":")
        monkeypatch.setattr(browser_fallback.auth, "read_cookies", lambda: COOKIES)
        return tmp_path

    return install


def test_cookies_travel_on_stdin_not_argv(stub):
    out = stub(0)
    browser_fallback._inject_cookies()
    argv = (out / "argv").read_text()
    assert "batch" in argv.split()
    assert not any(value in argv for value in COOKIES.values())
    commands = json.loads((out / "stdin").read_text())
    assert [c[:4] for c in commands] == [["cookies", "set", name, value] for name, value in COOKIES.items()]


def test_cookie_failure_never_carries_a_value(stub):
    stub(3)
    with pytest.raises(browser_fallback.BrowserUnavailable) as err:
        browser_fallback._inject_cookies()
    assert "exit 3" in str(err.value)
    assert not any(value in str(err.value) for value in COOKIES.values())
