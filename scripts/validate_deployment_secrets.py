#!/usr/bin/env python3
"""Fail fast when required production deployment or alert secrets are absent.

The GitHub Actions workflow passes secrets through environment variables. This
checker reports names and configuration errors only; it never prints values.
"""

from __future__ import annotations

import os
import sys

REQUIRED_SECRETS = (
    "VERCEL_TOKEN",
    "VERCEL_ORG_ID",
    "VERCEL_PROJECT_ID",
    "SLACK_WEBHOOK_URL",
    "SMTP_HOST",
    "ALERT_FROM",
    "ALERT_TO",
)


def main() -> int:
    missing = [name for name in REQUIRED_SECRETS if not os.environ.get(name, "").strip()]
    errors: list[str] = []

    if missing:
        errors.append("Missing required GitHub Actions secrets: " + ", ".join(missing))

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

    print(
        "Preflight passed: required Vercel, Slack, and email settings are present. "
        "Secret values were not displayed."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
