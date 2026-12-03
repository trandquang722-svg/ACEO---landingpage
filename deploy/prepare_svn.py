#!/usr/bin/env python3
"""Prepare the static site and a self-contained Razor home view in an existing SVN checkout.

This helper only changes the local working copy. It never authenticates or commits.
Existing ASP.NET configuration, controllers, shared views and legacy pages are preserved.
"""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def prepare(source, working_copy, backup):
    metadata = json.loads((backup / "deployment.json").read_text())
    old_view = working_copy / "Views/Home/Index.cshtml"
    assert sha256(old_view.read_bytes()) == metadata["old_home_view_sha256"], "Home view changed since backup"
    root_entries = {entry["name"] for entry in json.loads((backup / "root-listing.json").read_text())}
    pages = sorted(p.name for p in source.glob("*.html"))
    assert len(pages) == 7 and "index.html" in pages
    assert not ({"assets", *pages} & root_entries), "Deployment would overwrite existing site resources"
    tracked_assets = subprocess.check_output(["git", "ls-files", "-z", "assets"], cwd=source).decode().split("\0")
    files = [name for name in tracked_assets if name and (source / name).is_file()]
    assert files and all(not (working_copy / name).exists() for name in files)
    hashes = {}

    def write(relative, data):
        target = working_copy / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        hashes[relative] = sha256(data)

    for relative in files:
        write(relative, (source / relative).read_bytes())

    adapter = b'''/* Existing ACEO ASP.NET contact service, with its original captcha. */
Object.assign(window.ACEO_CONFIG, {
  formEndpoint: "/Home/SendLienHe",
  formAdapter: "aspnet-mvc",
  captchaEndpoint: "/Captcha/generateCaptchaLienHe"
});
'''
    adapter_version = sha256(adapter)[:12]
    write("assets/js/aspnet-config.js", adapter)
    rendered_home = None
    for page in pages:
        html = (source / page).read_text()
        assert html.count("<head>") == 1 and html.count('<script src="assets/js/data.js" defer></script>') == 1
        html = html.replace("<head>", '<head>\n  <base href="/" />', 1)
        html = html.replace('<script src="assets/js/data.js" defer></script>',
            '<script src="assets/js/data.js" defer></script>\n'
            '  <script src="assets/js/aspnet-config.js?v=' + adapter_version + '" defer></script>', 1)
        write(page, html.encode())
        if page == "index.html":
            rendered_home = html

    view = '@{ Layout = null; }\n' + rendered_home.replace('@', '@@')
    write("Views/Home/Index.cshtml", view.encode())
    assert view.split('\n', 1)[1].replace('@@', '@') == (working_copy / 'index.html').read_text()
    manifest = {"base_revision": metadata["base_revision"],
        "commit_targets": ["Views/Home/Index.cshtml", "assets", *pages],
        "sha256": hashes,
        "preserved": ["Web.config", "Views/Shared/_Layout.cshtml", "Views/DangKy", "robots.txt", "sitemap.xml"],
        "source_commit": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=source, text=True).strip()}
    (backup / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({"prepared_files": len(hashes), "total_bytes": sum((working_copy / p).stat().st_size for p in hashes),
        "commit_targets": manifest["commit_targets"], "manifest": str(backup / "manifest.json")}, ensure_ascii=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--working-copy', required=True, type=Path)
    parser.add_argument('--backup', required=True, type=Path)
    args = parser.parse_args()
    prepare(Path(__file__).resolve().parents[1], args.working_copy.resolve(), args.backup.resolve())
