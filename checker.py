#!/usr/bin/env python3
"""
Ticket availability checker.
Reads shows from shows.json, checks each URL for ticket availability,
and sends an email report if tickets are found.

Required environment variables:
  EMAIL_FROM     - sender email address
  EMAIL_TO       - recipient email address (comma-separated for multiple)
  EMAIL_PASSWORD - sender account password (or app-specific password)
  SMTP_HOST      - SMTP server host (default: smtp.gmail.com)
  SMTP_PORT      - SMTP server port (default: 587)
"""

import json
import logging
import os
import smtplib
import sys
import time
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
log = logging.getLogger(__name__)

SHOWS_FILE = Path(__file__).parent / "shows.json"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7",
}

REQUEST_TIMEOUT = 20  # seconds
DELAY_BETWEEN_REQUESTS = 2  # seconds


def build_session() -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=3,
        backoff_factor=1,
        status_forcelist=[429, 500, 502, 503, 504],
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    session.headers.update(HEADERS)
    return session


def load_shows() -> list[dict]:
    if not SHOWS_FILE.exists():
        log.error("shows.json not found at %s", SHOWS_FILE)
        sys.exit(1)
    with open(SHOWS_FILE, encoding="utf-8") as f:
        shows = json.load(f)
    log.info("Loaded %d shows from shows.json", len(shows))
    return shows


def check_url(session: requests.Session, show: dict) -> dict:
    """
    Fetch the show URL and determine ticket availability.

    Returns a result dict with keys:
      name, url, available (bool), reason (str), error (str|None)
    """
    name = show.get("name", show.get("url", "Unknown"))
    url = show["url"]
    keywords = [k.lower() for k in show.get("keywords", [])]
    sold_out_kw = [k.lower() for k in show.get("sold_out_keywords", [])]

    result = {"name": name, "url": url, "available": False, "reason": "", "error": None}

    try:
        log.info("Checking: %s", name)
        resp = session.get(url, timeout=REQUEST_TIMEOUT)
        resp.raise_for_status()
        body = resp.text.lower()

        # Check sold-out signals first (higher priority)
        for kw in sold_out_kw:
            if kw in body:
                result["reason"] = f"Sold-out keyword found: '{kw}'"
                log.info("  -> SOLD OUT (%s)", result["reason"])
                return result

        # Check availability keywords
        for kw in keywords:
            if kw in body:
                result["available"] = True
                result["reason"] = f"Availability keyword found: '{kw}'"
                log.info("  -> AVAILABLE (%s)", result["reason"])
                return result

        result["reason"] = "No matching keywords found on the page"
        log.info("  -> UNKNOWN (no keywords matched)")

    except requests.exceptions.RequestException as exc:
        result["error"] = str(exc)
        log.warning("  -> ERROR fetching %s: %s", url, exc)

    return result


def build_email_body(available: list[dict], errors: list[dict]) -> tuple[str, str]:
    """Build plain-text and HTML email bodies."""

    lines_plain = ["=== Ticket Checker Report ===\n"]
    lines_html = [
        "<html><body>",
        "<h2>Ticket Checker Report</h2>",
    ]

    if available:
        lines_plain.append("TICKETS AVAILABLE:")
        lines_html.append("<h3 style='color:green'>Tickets Available</h3><ul>")
        for r in available:
            lines_plain.append(f"  - {r['name']}: {r['url']}")
            lines_plain.append(f"    Reason: {r['reason']}")
            lines_html.append(
                f"<li><strong>{r['name']}</strong><br>"
                f"<a href='{r['url']}'>{r['url']}</a><br>"
                f"<em>{r['reason']}</em></li>"
            )
        lines_html.append("</ul>")
    else:
        lines_plain.append("No tickets available at this time.")
        lines_html.append("<p>No tickets available at this time.</p>")

    if errors:
        lines_plain.append("\nERRORS:")
        lines_html.append("<h3 style='color:red'>Errors</h3><ul>")
        for r in errors:
            lines_plain.append(f"  - {r['name']}: {r['error']}")
            lines_html.append(f"<li><strong>{r['name']}</strong>: {r['error']}</li>")
        lines_html.append("</ul>")

    lines_html.append("</body></html>")
    return "\n".join(lines_plain), "\n".join(lines_html)


def send_email(subject: str, body_plain: str, body_html: str) -> None:
    email_from = os.environ["EMAIL_FROM"]
    email_to_raw = os.environ["EMAIL_TO"]
    password = os.environ["EMAIL_PASSWORD"]
    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.environ.get("SMTP_PORT", "587"))

    recipients = [e.strip() for e in email_to_raw.split(",") if e.strip()]

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = email_from
    msg["To"] = ", ".join(recipients)
    msg.attach(MIMEText(body_plain, "plain", "utf-8"))
    msg.attach(MIMEText(body_html, "html", "utf-8"))

    log.info("Sending email via %s:%d to %s", smtp_host, smtp_port, recipients)
    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.ehlo()
        server.starttls()
        server.login(email_from, password)
        server.sendmail(email_from, recipients, msg.as_bytes())
    log.info("Email sent successfully.")


def main() -> None:
    # Validate required env vars early
    missing = [v for v in ("EMAIL_FROM", "EMAIL_TO", "EMAIL_PASSWORD") if not os.environ.get(v)]
    if missing:
        log.error("Missing required environment variables: %s", ", ".join(missing))
        sys.exit(1)

    shows = load_shows()
    session = build_session()

    results = []
    for i, show in enumerate(shows):
        results.append(check_url(session, show))
        if i < len(shows) - 1:
            time.sleep(DELAY_BETWEEN_REQUESTS)

    available = [r for r in results if r["available"]]
    errors = [r for r in results if r["error"]]
    unavailable = [r for r in results if not r["available"] and not r["error"]]

    log.info(
        "Summary: %d available, %d unavailable, %d errors",
        len(available),
        len(unavailable),
        len(errors),
    )

    if not available and not errors:
        log.info("Nothing to report — skipping email.")
        return

    subject_parts = []
    if available:
        subject_parts.append(f"TICKETS FOUND ({len(available)})")
    if errors:
        subject_parts.append(f"errors: {len(errors)}")
    subject = "Ticket Checker: " + ", ".join(subject_parts)

    body_plain, body_html = build_email_body(available, errors)
    send_email(subject, body_plain, body_html)


if __name__ == "__main__":
    main()
