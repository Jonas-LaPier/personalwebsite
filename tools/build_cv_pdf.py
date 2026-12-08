"""Build assets/files/LaPier_CV.pdf from _data/cv.yml, set in Cambria.

The website CV and the PDF both come from _data/cv.yml, so edit that file and
re-run this script to keep them matching:

    pip install reportlab pyyaml
    python tools/build_cv_pdf.py

Cambria ships with Microsoft Office; the script looks for it inside the Office
apps (or set CAMBRIA_DIR to a folder holding Cambria.ttc and Cambriab/i/z.ttf).
"""
import os
import re
from html import escape
from pathlib import Path

import yaml
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (HRFlowable, KeepTogether, ListFlowable,
                                ListItem, Paragraph, SimpleDocTemplate, Spacer)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/files/LaPier_CV.pdf"
NAME = "Jonas LaPier"
CONTACT = "Palo Alto, CA – jlapier@stanford.edu"
ME = "LaPier J"  # bolded in author lists

# ---- fonts -----------------------------------------------------------------
def font_dir():
    candidates = [os.environ.get("CAMBRIA_DIR")] + [
        f"/Applications/Microsoft {app}.app/Contents/Resources/DFonts"
        for app in ("Word", "PowerPoint", "Excel", "Outlook", "OneNote")
    ] + [str(Path.home() / "Library/Fonts"), "/Library/Fonts"]
    for d in filter(None, candidates):
        if (Path(d) / "Cambria.ttc").exists() and (Path(d) / "Cambriab.ttf").exists():
            return Path(d)
    raise SystemExit("Cambria not found; set CAMBRIA_DIR.")

d = font_dir()
pdfmetrics.registerFont(TTFont("Cambria", str(d / "Cambria.ttc"), subfontIndex=0))
pdfmetrics.registerFont(TTFont("Cambria-Bold", str(d / "Cambriab.ttf")))
pdfmetrics.registerFont(TTFont("Cambria-Italic", str(d / "Cambriai.ttf")))
pdfmetrics.registerFont(TTFont("Cambria-BoldItalic", str(d / "Cambriaz.ttf")))
pdfmetrics.registerFontFamily("Cambria", normal="Cambria", bold="Cambria-Bold",
                              italic="Cambria-Italic", boldItalic="Cambria-BoldItalic")

# ---- styles ----------------------------------------------------------------
INK, MUTED, ACCENT = HexColor("#18322f"), HexColor("#4f5f5b"), HexColor("#b4532f")
base = dict(fontName="Cambria", fontSize=10.25, leading=13.1, textColor=INK)
S = {
    "name": ParagraphStyle("name", **{**base, "fontName": "Cambria-Bold", "fontSize": 24,
                                      "leading": 28, "alignment": TA_CENTER}),
    "contact": ParagraphStyle("contact", **{**base, "textColor": MUTED, "alignment": TA_CENTER,
                                            "spaceAfter": 6}),
    "h": ParagraphStyle("h", **{**base, "fontName": "Cambria-Bold", "fontSize": 13,
                                "leading": 16, "textColor": ACCENT, "spaceBefore": 10}),
    "entry": ParagraphStyle("entry", **{**base, "leftIndent": 14, "firstLineIndent": -14,
                                        "spaceAfter": 4.5}),
    "job": ParagraphStyle("job", **{**base, "spaceAfter": 1}),
    "bullet": ParagraphStyle("bullet", **base),
}

def e(text):
    return escape(str(text or ""), quote=False)

def link(url, text=None):
    return f'<a href="{e(url)}" color="#18322f">{e(text or url)}</a>'

def when(item):
    start, end = str(item.get("start_date") or ""), str(item.get("end_date") or "")
    if start and end:
        return f"{start} – {end}"
    return start or end

def year_of(item):
    m = re.search(r"\d{4}", str(item.get("end_date") or ""))
    return m.group(0) if m else ""

# ---- section renderers -----------------------------------------------------
def education(item):
    parts = [f"<b>{e(item['title'])}</b>", e(item.get("organization"))]
    if item.get("location"):
        parts.append(e(item["location"]))
    dates = when(item).replace("– Present", "through present")
    parts.append(e(dates))
    if item.get("description"):
        parts.append(f"<i>{e(item['description'])}</i>")
    return [Paragraph(", ".join(p for p in parts if p), S["entry"])]

def publication(item):
    authors, _, venue = str(item.get("organization") or "").partition(" · ")
    authors = e(authors).replace(e(ME), f"<b>{e(ME)}</b>")
    title = e(item["title"]).rstrip(".")
    title += "" if title.endswith("?") else "."
    desc = str(item.get("description") or "")
    doi = desc[4:].strip() if desc.upper().startswith("DOI:") else ""
    date = e(item.get("end_date"))
    m = re.match(r"(.*?)\s+(\d.*)$", venue)  # "Journal 60(1), 1346–1356"
    if m:  # -> "Journal 2026, 60(1), 1346–1356."
        cite = f"<i>{e(m.group(1))}</i> {date}, {e(m.group(2))}"
    else:  # reports, op-eds: "Publisher, Place. Date."
        where = ", ".join(e(x) for x in (venue, item.get("location")) if x)
        cite = f"<i>{where}</i>. {date}"
    if desc and not doi:
        cite += f" ({e(desc)})"
    text = f"{authors}. {title} {cite}."
    if doi:
        text += " DOI: " + link(f"https://doi.org/{doi}", doi)
    elif item.get("link"):
        text += " " + link(item["link"])
    return [Paragraph(text, S["entry"])]

def presentation(item):
    where = ", ".join(e(x) for x in (item.get("organization"), item.get("location")) if x)
    return [Paragraph(f"“{e(item['title'])}.” {e(item.get('end_date'))}, {where}.", S["entry"])]

def job(item):
    head = f"<b>{e(item['title'])}</b>"
    if item.get("organization") and item["organization"] not in item["title"]:
        head += f", {e(item['organization'])}"
    if item.get("location"):
        head += f", {e(item['location'])}"
    head += f" <font color='#4f5f5b'>· {e(when(item))}</font>"
    flow = [Paragraph(head, S["job"])]
    if item.get("description"):
        flow.append(Paragraph(f"<i>{e(item['description'])}</i>", S["job"]))
    if item.get("details"):
        flow.append(ListFlowable(
            [ListItem(Paragraph(e(x), S["bullet"]), leftIndent=14) for x in item["details"]],
            bulletType="bullet", start="•", leftIndent=14, bulletFontName="Cambria",
            bulletFontSize=10, spaceBefore=1))
    flow.append(Spacer(1, 6))
    return flow

def honor(item):
    text = f"<b>{e(item['title'])}</b>"
    if item.get("organization"):
        text += f" ({e(item['organization'])})"
    return [Paragraph(f"{text}, {e(item.get('end_date'))}", S["entry"])]

RENDER = {"Education": education, "Articles and Publications": publication,
          "Presentations": presentation, "Work Experience": job, "Honors & Awards": honor}

# ---- build -----------------------------------------------------------------
def build():
    cv = yaml.safe_load((ROOT / "_data/cv.yml").read_text())
    story = [Paragraph(NAME, S["name"]), Paragraph(e(CONTACT), S["contact"])]
    for section in cv:
        render = RENDER.get(section["title"], honor)
        items = [render(item) for item in section["items"]]
        head = [Paragraph(e(section["title"]), S["h"]),
                HRFlowable(width="100%", thickness=0.6, color=ACCENT, spaceBefore=1, spaceAfter=5)]
        story.append(KeepTogether(head + items[0]))  # never strand a heading
        for flow in items[1:]:
            story.append(KeepTogether(flow))

    def footer(canvas, doc):
        canvas.saveState()
        canvas.setFont("Cambria", 8.5)
        canvas.setFillColor(MUTED)
        canvas.drawRightString(letter[0] - 0.75 * inch, 0.45 * inch, f"{NAME} · {doc.page}")
        canvas.restoreState()

    doc = SimpleDocTemplate(str(OUT), pagesize=letter, leftMargin=0.75 * inch,
                            rightMargin=0.75 * inch, topMargin=0.65 * inch, bottomMargin=0.7 * inch,
                            title=f"{NAME} — Curriculum Vitae", author=NAME)
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(f"Wrote {OUT.relative_to(ROOT)}")

if __name__ == "__main__":
    build()
