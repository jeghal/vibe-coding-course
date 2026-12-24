#!/usr/bin/env python3
"""Build the course site from its parts.

Joins template/page.html, template/style.css, template/app.js, template/hero.html
and every lesson listed in course.json into one self-contained index.html, and
copies the app files beside it.

    python3 build.py            # writes _site/
    python3 build.py --out DIR  # writes DIR/
"""
import argparse
import html
import json
import re
import hashlib
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STATIC = ["sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", ".nojekyll"]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def fail(msg):
    sys.exit(f"build.py: {msg}")


REVIEW_PICK = 10


def lesson_mcqs(lid, body):
    """Multiple-choice questions of a lesson, each with its answer and a link back to the lesson."""
    num = re.match(r"lesson-(\d+)", lid).group(1)
    out = []
    for m in re.finditer(r'<ol class="quiz"[^>]*>(.*?)</ol>\s*(<details class="details">.*?</details>)?', body, re.S):
        qs = re.findall(r"<li data-choices=.*?</li>", m.group(1), re.S)
        if not qs:
            continue
        ans = re.findall(r"<li>(.*?)</li>", re.search(r"<ol>(.*?)</ol>", m.group(2), re.S).group(1), re.S) if m.group(2) else []
        for i, q in enumerate(qs):
            a = ans[i] if i < len(ans) else ""
            out.append((q, f'{a} <a href="#{lid}">راجع الدرس {num}</a>'))
    return out


def review_section(rid, group, nums, mcqs, prev_id, next_id):
    qs = "\n".join(q for q, _ in mcqs)
    ans = "\n".join(f"<li>{a}</li>" for _, a in mcqs)
    nav = ""
    if prev_id:
        nav += f'<a class="nav-btn nav-next" href="#{prev_id}">الدرس السابق</a>\n'
    if next_id:
        nav += f'<a class="nav-btn nav-next" href="#{next_id}">الدرس التالي</a>\n'
    return (f'<section class="lesson review" id="{rid}">\n<h1>مراجعة المرحلة: {group["title"]}</h1>\n'
            f'<p>أسئلة من الدروس {min(nums)}–{max(nums)}. في كل محاولة {REVIEW_PICK} أسئلة مختلفة، '
            f'وعند الخطأ تجد رابطًا إلى الدرس الذي جاء منه السؤال.</p>\n'
            f'<ol class="quiz" data-pick="{REVIEW_PICK}">\n{qs}\n</ol>\n'
            f'<details class="details">\n<summary><strong>إظهار الأجوبة</strong></summary>\n<ol>\n{ans}\n</ol>\n</details>\n'
            f'<div class="lesson-nav">\n{nav}</div>\n</section>')


def build(out):
    course = json.loads(read("course.json"))
    groups, lessons, seen = [], [], set()

    order = [i["id"] for g in course["groups"] for i in g["lessons"]]
    reviews = 0
    for group in course["groups"]:
        links, mcqs, nums = [], [], []
        for item in group["lessons"]:
            lid, path = item["id"], f"lessons/{item['file']}"
            if lid in seen:
                fail(f"duplicate id '{lid}' in course.json")
            seen.add(lid)
            if not (ROOT / path).exists():
                fail(f"{path} is listed in course.json but does not exist")
            body = read(path).strip()
            opening = re.match(r'<(article|section) class="lesson" id="([^"]+)">', body)
            if not opening or opening.group(2) != lid:
                fail(f"{path} must start with <article class=\"lesson\" id=\"{lid}\">")
            if not body.endswith(f"</{opening.group(1)}>"):
                fail(f"{path} must end with </{opening.group(1)}>")
            lessons.append(body)
            links.append(f'<a href="#{lid}" data-id="{lid}"><span class="ck"></span>{item["nav"]}</a>')
            if re.fullmatch(r"lesson-\d+", lid):
                mcqs += lesson_mcqs(lid, body)
                nums.append(int(lid.split("-")[1]))
        if len(mcqs) >= REVIEW_PICK and not group.get("appendix"):
            reviews += 1
            rid = f"review-{reviews}"
            last = group["lessons"][-1]["id"]
            nxt = order[order.index(last) + 1] if order.index(last) + 1 < len(order) else None
            # the last lesson's own "next" button leads to the review first
            lessons[-1] = re.sub(r'(<div class="lesson-nav">.*<a class="nav-btn nav-next" href=")#' + re.escape(str(nxt)) + r'(">)[^<]*',
                                 lambda m: m.group(1) + f"#{rid}" + m.group(2) + "التالي: مراجعة المرحلة", lessons[-1], count=1, flags=re.S)
            lessons.append(review_section(rid, group, nums, mcqs, last, nxt))
            group["lessons"].append({"id": rid, "nav": "مراجعة المرحلة"})
            links.append(f'<a href="#{rid}" data-id="{rid}" class="sb-review"><span class="ck"></span>مراجعة المرحلة</a>')
        groups.append(f'<div class="sb-group"><h3>{group["title"]}<span class="gc"></span></h3>{"".join(links)}</div>')

    on_disk = {p.name for p in (ROOT / "lessons").glob("*.html")}
    listed = {i["file"] for g in course["groups"] for i in g["lessons"] if "file" in i}
    for extra in sorted(on_disk - listed):
        print(f"build.py: warning: lessons/{extra} is not in course.json and was left out", file=sys.stderr)

    count = sum(1 for lid in seen if re.fullmatch(r"lesson-\d+[a-z]?", lid))
    phases, extras = [], []
    for group in course["groups"]:
        ids = [i["id"] for i in group["lessons"]]
        nums = [int(re.match(r"\d+", i.split("-")[1]).group()) for i in ids if re.fullmatch(r"lesson-\d+[a-z]?", i)]
        if group.get("appendix"):
            extras += [f'<a href="#{i["id"]}">{i["nav"].split(": ", 1)[-1]}</a>' for i in group["lessons"]]
            continue
        sub = f"الدروس {min(nums)}–{max(nums)}" if len(nums) > 1 else group.get("note", "")
        phases.append(
            f'<a class="phase" href="#{ids[0]}" data-ids="{" ".join(ids)}">'
            f'<b>{group["title"]}</b><small>{sub}</small><em></em><span class="pbar"><i></i></span></a>')
    if extras:
        phases.append(f'<p class="extras">ملاحق: {" · ".join(extras)}</p>')
    parts = {
        "TITLE": html.escape(course["title"], quote=False),
        "SHORT": html.escape(course.get("short", course["title"]), quote=False),
        "SEARCH": html.escape(course["search"]),
        "COUNT": str(count),
        "STYLE": read("template/style.css"),
        "SCRIPT": read("template/app.js"),
        "HERO": read("template/hero.html").strip().replace("{{PHASES}}", "\n".join(phases)),
        "SIDEBAR": "\n".join(groups),
        "LESSONS": "\n\n\n".join(lessons),
    }
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: parts[m.group(1)], read("template/page.html"))

    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")
    for name in STATIC:
        if name == "sw.js":
            version = hashlib.sha256(page.encode("utf-8")).hexdigest()[:10]
            (out / name).write_text(read(name).replace("{{VERSION}}", version), encoding="utf-8")
        else:
            shutil.copyfile(ROOT / name, out / name)
    print(f"built {out / 'index.html'}: {len(lessons)} sections, {count} lessons, {len(page.encode()) // 1024} KB")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", default="_site", help="output folder (default: _site)")
    build(ROOT / ap.parse_args().out)
