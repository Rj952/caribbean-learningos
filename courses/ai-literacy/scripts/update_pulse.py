#!/usr/bin/env python3
"""Daily Live Pulse updater for AI Literacy, Pedagogy & Leadership.

Created by Dr. Rohan Jowallah. Runs every 24 hours from GitHub Actions
(.github/workflows/daily-pulse.yml) and rewrites data/pulse.json.

Sources (no API keys needed):
  * Google News RSS searches  -> news, policy & legislation, practice
  * OpenAlex works API        -> new peer-reviewed research
Items older than each category's window are dropped, so the site never shows
stale news. Python standard library only.

Optional: set a repository variable PULSE_CONTACT (an email) so OpenAlex
can route requests to its faster "polite pool".
"""
from __future__ import annotations

import datetime as dt
import email.utils
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "pulse.json")
UA = "AILiteracyPedagogyLeadership-Pulse/1.0"
CONTACT = os.environ.get("PULSE_CONTACT", "").strip()

# Days an item stays visible, per category (the site applies the same rule).
MAX_AGE = {"news": 21, "policy": 60, "practice": 60, "research": 180}
CAP = {"news": 45, "policy": 35, "practice": 30, "research": 45}

# Google News searches: (category, query). Global first, then regional.
NEWS_QUERIES = [
    ("news", '"generative AI" (university OR "higher education")'),
    ("news", '"artificial intelligence" teachers classroom'),
    ("news", 'AI education Caribbean'),
    ("news", 'AI education Africa universities'),
    ("news", 'AI education India OR Asia universities'),
    ("news", 'AI education "Latin America"'),
    ("policy", '"AI Act" education OR schools OR universities'),
    ("policy", 'AI legislation education students'),
    ("policy", 'ministry of education artificial intelligence policy'),
    ("policy", 'UNESCO OR OECD artificial intelligence education guidance'),
    ("policy", 'AI "data protection" students privacy'),
    ("practice", 'AI assessment redesign university'),
    ("practice", '"AI literacy" faculty training'),
    ("practice", 'AI teaching innovation pilot university course'),
]
# OpenAlex searches for recent research.
RESEARCH_QUERIES = [
    "generative artificial intelligence higher education",
    "AI literacy teachers",
    "large language models assessment academic integrity",
    "artificial intelligence inclusive education universal design",
    "artificial intelligence education policy",
]

# Tags link items to course weeks (see course-data.js "tags").
TAG_RULES = {
    "prompting": r"\bprompt",
    "bias": r"\bbias|fairness|discriminat|stereotyp",
    "privacy": r"privacy|data protection|gdpr|ferpa|surveillance",
    "evaluation": r"hallucin|accura|misinformation|fact-check|evaluat",
    "ethics": r"ethic|responsib|trust|environment|energy|labou?r",
    "integrity": r"cheat|plagiar|integrity|misconduct|detector|detection",
    "assessment": r"assess|exam|grading|marking|assignment|feedback",
    "pedagogy": r"teach|pedagog|classroom|lesson|curricul|course design",
    "udl": r"universal design|\budl\b",
    "inclusion": r"inclusi|disab|equit|divide|multilingual",
    "accessibility": r"accessib|screen reader|caption",
    "policy": r"policy|guidance|guideline|framework|ministry|government|regulat",
    "legislation": r"\blaw\b|\bact\b|\bbill\b|legislat|regulat|court|\bban\b",
    "leadership": r"leader|governance|strategy|institution|change management|adopt",
    "literacy": r"literacy|competenc|skills",
    "practice": r"pilot|case study|launch|programme|program|initiative",
}
REGIONS = {
    "Caribbean": r"caribbean|jamaica|trinidad|barbados|bahamas|guyana|belize|haiti|dominican|grenada|st\.? lucia|antigua|cayman|caricom|\buwi\b",
    "Africa": r"africa|nigeria|kenya|ghana|ethiopia|rwanda|uganda|tanzania|egypt|morocco",
    "Asia": r"\basia|india|china|japan|korea|singapore|malaysia|indonesia|philippines|vietnam|pakistan|bangladesh",
    "Latin America": r"latin america|brazil|mexico|chile|colombia|argentina|peru",
    "Europe": r"europe|\beu\b|\buk\b|united kingdom|england|ireland|germany|france|spain|italy",
    "North America": r"united states|\bu\.s\.|canada",
    "Oceania": r"australia|new zealand|pacific",
}


def fetch(url: str, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def tags_for(text: str) -> list[str]:
    t = text.lower()
    out = [k for k, rx in TAG_RULES.items() if re.search(rx, t)]
    return out or ["general"]


def region_for(text: str) -> str:
    t = text.lower()
    for name, rx in REGIONS.items():
        if re.search(rx, t):
            return name
    return "Global"


def norm(title: str) -> str:
    return re.sub(r"[^a-z0-9 ]", "", title.lower())[:90]


def parse_google_news(xml_bytes: bytes, category: str) -> list[dict]:
    items = []
    root = ET.fromstring(xml_bytes)
    for it in root.iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        pub = it.findtext("pubDate")
        src_el = it.find("source")
        source = (src_el.text or "").strip() if src_el is not None and src_el.text else ""
        if source and title.endswith(" - " + source):
            title = title[: -len(" - " + source)]
        if not (title and link and pub):
            continue
        try:
            date = email.utils.parsedate_to_datetime(pub).astimezone(dt.timezone.utc)
        except (TypeError, ValueError):
            continue
        items.append({
            "title": title, "url": link, "source": source or "Google News",
            "date": date.isoformat(), "category": category,
            "tags": tags_for(title), "region": region_for(title + " " + source),
        })
    return items


def parse_openalex(json_bytes: bytes) -> list[dict]:
    items = []
    data = json.loads(json_bytes)
    for w in data.get("results", []):
        title = (w.get("title") or w.get("display_name") or "").strip()
        date = w.get("publication_date")
        if not title or not date:
            continue
        loc = w.get("primary_location") or {}
        src = (loc.get("source") or {}).get("display_name") or "OpenAlex"
        url = w.get("doi") or loc.get("landing_page_url") or w.get("id")
        if not url:
            continue
        authors = w.get("authorships") or []
        first = (authors[0].get("author") or {}).get("display_name", "") if authors else ""
        by = (first.split()[-1] + (" et al." if len(authors) > 1 else "")) if first else ""
        items.append({
            "title": title, "url": url, "source": src + (" · " + by if by else ""),
            "date": dt.datetime.fromisoformat(date).replace(tzinfo=dt.timezone.utc).isoformat(),
            "category": "research", "tags": tags_for(title), "region": region_for(title),
        })
    return items


def google_news_url(q: str) -> str:
    return "https://news.google.com/rss/search?" + urllib.parse.urlencode(
        {"q": q + " when:21d", "hl": "en", "gl": "US", "ceid": "US:en"})


def openalex_url(q: str, since: dt.date) -> str:
    params = {
        "search": q,
        "filter": f"from_publication_date:{since.isoformat()},type:article,is_retracted:false",
        "sort": "publication_date:desc", "per-page": "25",
    }
    if CONTACT:
        params["mailto"] = CONTACT
    return "https://api.openalex.org/works?" + urllib.parse.urlencode(params)


def keep(items: list[dict], now: dt.datetime) -> list[dict]:
    seen, out = set(), []
    for it in sorted(items, key=lambda x: x["date"], reverse=True):
        age = (now - dt.datetime.fromisoformat(it["date"])).total_seconds() / 86400
        if age < -1 or age > MAX_AGE.get(it["category"], 30):
            continue
        k = norm(it["title"])
        if k in seen:
            continue
        seen.add(k)
        out.append(it)
    final, counts = [], {}
    for it in out:
        c = it["category"]
        if counts.get(c, 0) < CAP.get(c, 30):
            final.append(it)
            counts[c] = counts.get(c, 0) + 1
    return final


def main() -> int:
    now = dt.datetime.now(dt.timezone.utc)
    collected, errors = [], []
    for cat, q in NEWS_QUERIES:
        try:
            collected += parse_google_news(fetch(google_news_url(q)), cat)
        except Exception as e:  # keep going if one source fails
            errors.append(f"news:{q}: {e}")
    since = (now - dt.timedelta(days=MAX_AGE["research"])).date()
    for q in RESEARCH_QUERIES:
        try:
            collected += parse_openalex(fetch(openalex_url(q, since)))
        except Exception as e:
            errors.append(f"research:{q}: {e}")

    # Carry over still-valid items from the previous run, so one failed source
    # does not empty a category for a day.
    try:
        with open(OUT, encoding="utf-8") as f:
            collected += json.load(f).get("items", [])
    except (OSError, ValueError):
        pass

    items = keep(collected, now)
    payload = {
        "generated_at": now.isoformat(timespec="seconds"),
        "counts": {c: sum(1 for i in items if i["category"] == c) for c in CAP},
        "source_errors": len(errors),
        "items": items,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=1, ensure_ascii=False)
    print(f"Wrote {len(items)} items {payload['counts']}; {len(errors)} source errors.")
    for e in errors:
        print("  ", e, file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
