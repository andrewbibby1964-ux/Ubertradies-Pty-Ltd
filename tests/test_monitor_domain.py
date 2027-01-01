from __future__ import annotations

import io
import json
import unittest
from unittest.mock import patch

from scripts import monitor_domain as monitor


def statuses(mx: str, spf: str) -> dict[str, str]:
    answers = {"MX": [mx], "TXT": [spf], "A": [], "AAAA": [], "CNAME": []}

    def fake_dns(name: str, record_type: str) -> list[str]:
        return ["v=dmarc1; p=none"] if name.startswith("_dmarc.") else answers[record_type]

    with patch.object(monitor, "dns", fake_dns), patch.object(monitor, "results", []):
        monitor.check_dns_records()
        return {item["check"]: item["status"] for item in monitor.results}


class MonitorDomainMailTests(unittest.TestCase):
    def test_microsoft_mail_through_godaddy_is_healthy(self) -> None:
        result = statuses("0 ubertradies-org.mail.protection.outlook.com", "v=spf1 include:secureserver.net -all")
        self.assertEqual((result["MX"], result["SPF"]), ("OK", "OK"))

    def test_unexpected_mail_host_is_still_reported(self) -> None:
        result = statuses("10 mail.attacker.example", "v=spf1 include:attacker.example -all")
        self.assertEqual((result["MX"], result["SPF"]), ("ERROR", "ERROR"))

    def test_lookalike_spf_include_is_rejected(self) -> None:
        self.assertFalse(monitor.spf_authorizes_mail_host("v=spf1 include:secureserver.net.attacker.example -all"))

    def test_quoted_resolver_answers_are_decoded(self) -> None:
        for data, expected in (
            ("v=spf1 include:secureserver.net -all", "v=spf1 include:secureserver.net -all"),
            ('"v=spf1 include:secureserver.net -all"', "v=spf1 include:secureserver.net -all"),
            ('"v=spf1 include:secure" "server.net -all"', "v=spf1 include:secureserver.net -all"),
            ('"v=DMARC1; p=none"', "v=dmarc1; p=none"),
        ):
            reply = io.BytesIO(json.dumps({"Answer": [{"data": data}]}).encode())
            with self.subTest(data=data), patch.object(monitor.urllib.request, "urlopen", return_value=reply):
                self.assertEqual(monitor.dns("example.com", "TXT"), [expected])


if __name__ == "__main__":
    unittest.main()
