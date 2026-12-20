#!/usr/bin/env python3
"""Validate production deployment and optional alert secret configuration.

The GitHub Actions workflow passes secrets through environment variables. This
checker reports names and configuration errors only; it never prints values.
Alerting secrets are optional, but validated when present.
"""

from __future__ import annotations

import os
import sys
from urllib.parse import urlsplit

REQUIRED_DEPLOYMENT_SECRETS = (
    "VERCEL_TOKEN",
    "VERCEL_ORG_ID",
    "VERCEL_PROJECT_ID",
)

OPTIONAL_EMAIL_ALERT_SECRETS = (
    "SMTP_HOST",
    "ALERT_FROM",
    "ALERT_TO",
)


def is_valid_webhook_url(value: str) -> bool:
    """Return whether a webhook target is a well-formed HTTPS URL."""
    try:
        parsed = urlsplit(value)
        return (
            parsed.scheme.lower() == "https"
            and bool(parsed.hostname)
            and bool(parsed.path.strip("/"))
            and parsed.username is None
            and parsed.password is None
            and parsed.port in (None, 443)
            and not parsed.query
            and not parsed.fragment
        )
    except ValueError:
        return False


def main() -> int:
    missing = [name for name in REQUIRED_DEPLOYMENT_SECRETS if not os.environ.get(name, "").strip()]
    errors: list[str] = []

    if missing:
        errors.append("Missing required deployment secrets: " + ", ".join(missing))

    slack_webhook_url = os.environ.get("SLACK_WEBHOOK_URL", "").strip()
    if slack_webhook_url and not is_valid_webhook_url(slack_webhook_url):
        errors.append(
            "SLACK_WEBHOOK_URL must be a valid HTTPS URL with a hostname and non-empty path."
        )

    email_values = {
        name: os.environ.get(name, "").strip() for name in OPTIONAL_EMAIL_ALERT_SECRETS
    }
    if any(email_values.values()):
        missing_email = [name for name, value in email_values.items() if not value]
        if missing_email:
            errors.append(
                "SMTP_HOST, ALERT_FROM, and ALERT_TO must all be set together for email alerts. "
                "Email alerts require all of these secrets when enabled: "
                + ", ".join(OPTIONAL_EMAIL_ALERT_SECRETS)
                + f". Missing: {', '.join(missing_email)}."
            )

    smtp_port = os.environ.get("SMTP_PORT", "").strip()
    if smtp_port:
        try:
            port_number = int(smtp_port)
        except ValueError:
            errors.append("SMTP_PORT must be an integer between 1 and 65535.")
        else:
            if not 1 <= port_number <= 65535:
                errors.append("SMTP_PORT must be an integer between 1 and 65535.")

    smtp_user = bool(os.environ.get("SMTP_USER", "").strip())
    smtp_password = bool(os.environ.get("SMTP_PASSWORD", "").strip())
    if smtp_user != smtp_password:
        errors.append("SMTP_USER and SMTP_PASSWORD must either both be set or both be omitted.")

    if errors:
        for error in errors:
            print(f"::error::{error}", file=sys.stderr)
        return 1

    enabled_alert_channels: list[str] = []
    if slack_webhook_url:
        enabled_alert_channels.append("Slack")
    if any(email_values.values()):
        enabled_alert_channels.append("email")
    channels_text = ", ".join(enabled_alert_channels) if enabled_alert_channels else "none"

    print(
        "Preflight passed: required Vercel deployment secrets are present, optional alert channels configured: "
        f"{channels_text}. Secret values were not displayed."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
