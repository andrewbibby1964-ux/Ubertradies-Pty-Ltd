from __future__ import annotations

import contextlib
import io
import os
import unittest
from unittest.mock import patch

from scripts import validate_deployment_secrets as validator


VALID_ENV = {
    "VERCEL_TOKEN": "fake-vercel-token",
    "VERCEL_ORG_ID": "fake-vercel-org",
    "VERCEL_PROJECT_ID": "fake-vercel-project",
}


class ValidateDeploymentSecretsTests(unittest.TestCase):
    def run_validator(self, values: dict[str, str]) -> tuple[int, str, str]:
        stdout = io.StringIO()
        stderr = io.StringIO()
        with patch.dict(os.environ, values, clear=True):
            with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
                result = validator.main()
        return result, stdout.getvalue(), stderr.getvalue()

    def test_complete_configuration_passes_without_optional_smtp_settings(self) -> None:
        result, stdout, stderr = self.run_validator(
            {
                **VALID_ENV,
                "SLACK_WEBHOOK_URL": "https://example.invalid/fake-webhook",
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
            }
        )
        self.assertEqual(result, 0)
        self.assertIn("Preflight passed", stdout)
        self.assertEqual(stderr, "")

    def test_deploy_only_configuration_passes(self) -> None:
        result, stdout, stderr = self.run_validator(VALID_ENV)
        self.assertEqual(result, 0)
        self.assertIn("optional alert channels configured: none", stdout)
        self.assertEqual(stderr, "")

    def test_complete_configuration_with_optional_alert_settings_passes(self) -> None:
        result, _, stderr = self.run_validator(
            {
                **VALID_ENV,
                "SLACK_WEBHOOK_URL": "https://example.invalid/fake-webhook",
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
            }
        )
        self.assertEqual(result, 0)
        self.assertEqual(stderr, "")

    def test_valid_https_webhook_urls_pass(self) -> None:
        for url in (
            "https://example.invalid/fake-webhook",
            "https://example.invalid:443/fake-webhook",
        ):
            with self.subTest(url=url):
                result, _, stderr = self.run_validator({**VALID_ENV, "SLACK_WEBHOOK_URL": url})
                self.assertEqual(result, 0)
                self.assertEqual(stderr, "")

    def test_malformed_webhook_urls_fail_without_echoing_values(self) -> None:
        invalid_urls = (
            "not-a-url",
            "http://example.invalid/fake-webhook",
            "https:///fake-webhook",
            "https://example.invalid",
            "https://user:password@example.invalid/fake-webhook",
            "https://example.invalid:444/fake-webhook",
            "https://example.invalid:not-a-port/fake-webhook",
            "https://example.invalid/fake-webhook?token=fake-token",
            "https://example.invalid/fake-webhook#fragment",
        )
        for url in invalid_urls:
            with self.subTest(url=url):
                result, stdout, stderr = self.run_validator(
                    {**VALID_ENV, "SLACK_WEBHOOK_URL": url}
                )
                self.assertEqual(result, 1)
                self.assertIn("SLACK_WEBHOOK_URL must be a valid HTTPS URL", stderr)
                self.assertNotIn(url, stdout + stderr)

    def test_valid_smtp_port_boundaries_pass(self) -> None:
        for port in ("1", "65535"):
            with self.subTest(port=port):
                result, _, stderr = self.run_validator(
                    {
                        **VALID_ENV,
                        "SMTP_HOST": "smtp.example.invalid",
                        "ALERT_FROM": "sender@example.invalid",
                        "ALERT_TO": "recipient@example.invalid",
                        "SMTP_PORT": port,
                    }
                )
                self.assertEqual(result, 0)
                self.assertEqual(stderr, "")

    def test_typical_smtp_port_passes(self) -> None:
        result, _, stderr = self.run_validator(
            {
                **VALID_ENV,
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
                "SMTP_PORT": "587",
            }
        )
        self.assertEqual(result, 0)
        self.assertEqual(stderr, "")

    def test_non_numeric_smtp_port_fails_without_echoing_value(self) -> None:
        result, stdout, stderr = self.run_validator(
            {
                **VALID_ENV,
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
                "SMTP_PORT": "not-a-port",
            }
        )
        self.assertEqual(result, 1)
        self.assertIn("SMTP_PORT must be an integer", stderr)
        self.assertNotIn("not-a-port", stdout + stderr)

    def test_smtp_ports_outside_range_fail(self) -> None:
        for port in ("0", "65536", "-1"):
            with self.subTest(port=port):
                result, _, stderr = self.run_validator(
                    {
                        **VALID_ENV,
                        "SMTP_HOST": "smtp.example.invalid",
                        "ALERT_FROM": "sender@example.invalid",
                        "ALERT_TO": "recipient@example.invalid",
                        "SMTP_PORT": port,
                    }
                )
                self.assertEqual(result, 1)
                self.assertIn("SMTP_PORT must be an integer", stderr)

    def test_missing_and_whitespace_only_secrets_fail_by_name_only(self) -> None:
        values = {**VALID_ENV, "VERCEL_TOKEN": "   "}
        result, stdout, stderr = self.run_validator(values)
        self.assertEqual(result, 1)
        self.assertIn("VERCEL_TOKEN", stderr)
        self.assertNotIn("fake-", stdout + stderr)
        self.assertNotIn("example.invalid", stdout + stderr)

    def test_smtp_authentication_credentials_must_be_paired(self) -> None:
        for values in (
            {
                **VALID_ENV,
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
                "SMTP_USER": "fake-user",
            },
            {
                **VALID_ENV,
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
                "SMTP_PASSWORD": "fake-password",
            },
        ):
            with self.subTest(keys=tuple(k for k in values if k.startswith("SMTP_"))):
                result, stdout, stderr = self.run_validator(values)
                self.assertEqual(result, 1)
                self.assertIn("SMTP_USER and SMTP_PASSWORD", stderr)
                self.assertNotIn("fake-", stdout + stderr)

    def test_both_smtp_authentication_credentials_pass(self) -> None:
        result, _, stderr = self.run_validator(
            {
                **VALID_ENV,
                "SMTP_HOST": "smtp.example.invalid",
                "ALERT_FROM": "sender@example.invalid",
                "ALERT_TO": "recipient@example.invalid",
                "SMTP_USER": "fake-user",
                "SMTP_PASSWORD": "fake-password",
            }
        )
        self.assertEqual(result, 0)
        self.assertEqual(stderr, "")

    def test_partial_email_alert_configuration_fails(self) -> None:
        result, _, stderr = self.run_validator(
            {**VALID_ENV, "ALERT_FROM": "sender@example.invalid", "ALERT_TO": "recipient@example.invalid"}
        )
        self.assertEqual(result, 1)
        self.assertIn("Email alerts require all of these secrets", stderr)
        self.assertIn("SMTP_HOST", stderr)

    def test_all_required_deploy_secrets_are_reported_when_absent(self) -> None:
        result, stdout, stderr = self.run_validator({})
        self.assertEqual(result, 1)
        for name in validator.REQUIRED_DEPLOYMENT_SECRETS:
            with self.subTest(name=name):
                self.assertIn(name, stderr)
        self.assertNotIn("fake-", stdout + stderr)

    def test_email_alert_fields_must_be_set_together_when_used(self) -> None:
        for values in (
            {**VALID_ENV, "SMTP_HOST": "smtp.example.invalid"},
            {**VALID_ENV, "ALERT_FROM": "sender@example.invalid"},
            {**VALID_ENV, "ALERT_TO": "recipient@example.invalid"},
            {**VALID_ENV, "SMTP_HOST": "smtp.example.invalid", "ALERT_FROM": "sender@example.invalid"},
        ):
            with self.subTest(keys=tuple(k for k in values if k in {"SMTP_HOST", "ALERT_FROM", "ALERT_TO"})):
                result, _, stderr = self.run_validator(values)
                self.assertEqual(result, 1)
                self.assertIn("SMTP_HOST, ALERT_FROM, and ALERT_TO must all be set together", stderr)


if __name__ == "__main__":
    unittest.main()
