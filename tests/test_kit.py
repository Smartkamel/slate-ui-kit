"""Validate Slate UI Kit HTML structure, CSS token integrity, and zero external CDN deps."""

from __future__ import annotations

import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class _TagChecker(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.stack: list[str] = []
        self.void = {"meta", "input", "br", "hr", "img", "link"}
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag not in self.void:
            self.stack.append(tag)

    def handle_endtag(self, tag: str) -> None:
        if tag in self.void:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f"Unexpected closing </{tag}>")
        else:
            self.stack.pop()


def test_index_html_valid_and_zero_external_deps() -> None:
    html_text = (ROOT / "index.html").read_text(encoding="utf-8")
    checker = _TagChecker()
    checker.feed(html_text)
    assert not checker.errors, f"HTML parse errors: {checker.errors}"
    assert not checker.stack, f"Unclosed tags: {checker.stack}"
    assert "http://" not in html_text and "https://" not in html_text


def test_every_css_var_reference_is_defined_in_tokens() -> None:
    tokens_css = (ROOT / "src" / "slate-tokens.css").read_text(encoding="utf-8")
    comps_css = (ROOT / "src" / "slate-components.css").read_text(encoding="utf-8")

    defined = set(re.findall(r"(--[a-z0-9-]+)\s*:", tokens_css))
    used = set(re.findall(r"var\((--[a-z0-9-]+)\)", comps_css))
    missing = used - defined
    assert not missing, f"Undefined CSS custom properties referenced: {sorted(missing)}"
    assert len(defined) >= 35


def test_js_bundle_contains_public_api_and_no_eval() -> None:
    js_text = (ROOT / "src" / "slate-components.js").read_text(encoding="utf-8")
    assert "global.SlateUI" in js_text
    assert "toggleTheme" in js_text
    assert "initCommandPalette" in js_text
    assert "eval(" not in js_text
