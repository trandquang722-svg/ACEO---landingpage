#!/usr/bin/env python3
"""Chép bộ icon, header và footer dùng chung từ index.html sang các trang con.

Trang chủ là nguồn gốc. Trong mỗi trang con, các khối nằm giữa
<!-- shared:NAME:start --> và <!-- shared:NAME:end --> sẽ được thay bằng bản của index.html.
Liên kết neo "#id" trỏ tới phần chỉ có ở trang chủ được đổi thành "index.html#id".

Chạy từ gốc repo:  python3 tools/sync_layout.py          (ghi file)
                   python3 tools/sync_layout.py --check  (chỉ kiểm tra, lỗi nếu lệch)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "index.html"
PAGES = [
    "gioi-thieu.html", "bang-gia.html", "cau-chuyen-trien-khai.html",
    "giai-phap.html", "san-pham.html", "tu-van-trien-khai.html", "lien-he.html",
    "chinh-sach-bao-mat.html", "dieu-khoan-su-dung.html",
]
BLOCKS = ["sprite", "header", "footer"]


def block(html: str, name: str) -> str:
    m = re.search(rf"<!-- shared:{name}:start -->\n(.*?)\n<!-- shared:{name}:end -->", html, re.S)
    if not m:
        raise SystemExit(f"Thiếu khối shared:{name}")
    return m.group(1)


def localize(fragment: str, page_html: str, page_name: str) -> str:
    ids = set(re.findall(r'\sid="([^"]+)"', page_html))

    def fix(m: re.Match) -> str:
        target = m.group(1)
        if target.startswith("i-") or target in ids or target == "main":
            return m.group(0)
        return f'href="index.html#{target}"'

    fragment = re.sub(r'href="#([^"]+)"', fix, fragment)
    # đánh dấu mục điều hướng của trang hiện tại
    fragment = fragment.replace(f'href="{page_name}"', f'href="{page_name}" aria-current="page"')
    return fragment


def main() -> int:
    check = "--check" in sys.argv
    home = HOME.read_text(encoding="utf-8")
    shared = {name: block(home, name) for name in BLOCKS}
    drift = []
    for page in PAGES:
        path = ROOT / page
        if not path.exists():
            continue
        html = path.read_text(encoding="utf-8")
        new = html
        for name in BLOCKS:
            pattern = re.compile(rf"(<!-- shared:{name}:start -->\n).*?(\n<!-- shared:{name}:end -->)", re.S)
            if not pattern.search(new):
                raise SystemExit(f"{page}: thiếu dấu shared:{name}")
            frag = localize(shared[name], new, page)
            new = pattern.sub(lambda m: m.group(1) + frag + m.group(2), new, count=1)
        if new != html:
            drift.append(page)
            if not check:
                path.write_text(new, encoding="utf-8")
    if check and drift:
        print("Lệch layout:", ", ".join(drift))
        return 1
    print(("Đã đồng bộ: " if drift else "Không có thay đổi: ") + ", ".join(drift or PAGES))
    return 0


if __name__ == "__main__":
    sys.exit(main())
