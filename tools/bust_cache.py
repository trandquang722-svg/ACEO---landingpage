#!/usr/bin/env python3
"""Gắn ?v=<mã nội dung> vào link CSS/JS trong assets/redesign để trình duyệt tải bản mới sau mỗi lần deploy
(nginx cache /assets/ 7 ngày). Chạy từ gốc repo trước khi commit: python3 tools/bust_cache.py"""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
pat = re.compile(r'((?:href|src)=")(assets/(?:redesign|hrm|hrm-app)/[\w/.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')

def ver(rel: str) -> str:
    f = ROOT / rel
    return hashlib.sha1(f.read_bytes()).hexdigest()[:8] if f.exists() else ""

changed = []
for page in sorted(ROOT.glob("*.html")):
    html = page.read_text(encoding="utf-8")
    new = pat.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={ver(m.group(2))}{m.group(3)}" if ver(m.group(2)) else m.group(0), html)
    if new != html:
        page.write_text(new, encoding="utf-8"); changed.append(page.name)
print("Đã gắn phiên bản:", ", ".join(changed) or "không có thay đổi")
