from __future__ import annotations

import subprocess
import unittest
from pathlib import Path

from scripts import check_ubertradies_dns as dns_check

ROOT = Path(__file__).resolve().parents[1]


class CheckUbertradiesDnsTests(unittest.TestCase):
    def test_current_vercel_apex_records_pass(self) -> None:
        self.assertTrue(dns_check.records_match({"216.150.1.1", "216.150.16.1"}))

    def test_vercel_anycast_variation_passes(self) -> None:
        self.assertTrue(dns_check.records_match({"216.150.1.65", "216.150.16.193"}))

    def test_legacy_shared_record_passes(self) -> None:
        self.assertTrue(dns_check.records_match({"76.76.21.21"}))

    def test_old_manus_or_parking_records_fail(self) -> None:
        self.assertFalse(dns_check.records_match({"15.197.225.128", "3.33.251.168"}))

    def test_mixed_vercel_and_parking_records_fail(self) -> None:
        self.assertFalse(dns_check.records_match({"216.150.1.1", "15.197.225.128"}))

    def test_empty_records_fail(self) -> None:
        self.assertFalse(dns_check.records_match(set()))


class ProjectSourceDetectionTests(unittest.TestCase):
    def test_repository_with_application_source_is_detected(self) -> None:
        result = subprocess.run(
            ["bash", "scripts/has_project_source.sh"],
            cwd=ROOT,
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.stdout.strip(), "true")
