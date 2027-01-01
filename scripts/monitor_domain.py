#!/usr/bin/env python3
"""Read-only monitoring for ubertradies.site.

Uses DNS-over-HTTPS and Python's standard library. Exit codes:
  0 = healthy
  1 = warnings (for example, certificate expiry below threshold)
  2 = errors (DNS/auth/HTTPS failure)

Optional environment variables:
  DOMAIN=ubertradies.site
  WEB_HOSTS=ubertradies.site,www.ubertradies.site
  EXPECTED_WWW_CNAME=the-exact-target-from-Manus
  EXPECTED_ROOT_A=1.2.3.4,5.6.7.8
  MAIL_DOMAIN=ubertradies.org
  EXPECTED_MX=ubertradies-org.mail.protection.outlook.com
  EXPECTED_SPF_INCLUDES=secureserver.net,spf.protection.outlook.com
  CERT_WARN_DAYS=30
  DNS_RESOLVER=https://dns.google/resolve
"""
from __future__ import annotations

import json
import os
import re
import socket
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any

DOMAIN = os.getenv("DOMAIN", "ubertradies.site").strip().lower().rstrip(".")
MAIL_DOMAIN = os.getenv("MAIL_DOMAIN", "ubertradies.org").strip().lower().rstrip(".")
WEB_HOSTS = [x.strip().lower().rstrip(".") for x in os.getenv(
    "WEB_HOSTS", f"{DOMAIN},www.{DOMAIN}"
).split(",") if x.strip()]
EXPECTED_WWW_CNAME = os.getenv("EXPECTED_WWW_CNAME", "").strip().lower().rstrip(".")
EXPECTED_ROOT_A = {x.strip() for x in os.getenv("EXPECTED_ROOT_A", "").split(",") if x.strip()}
EXPECTED_MX = {x.strip().lower().rstrip(".") for x in os.getenv(
    "EXPECTED_MX", "ubertradies-org.mail.protection.outlook.com"
).split(",") if x.strip()}
# Microsoft 365 mail bought through GoDaddy uses include:secureserver.net.
EXPECTED_SPF_INCLUDES = {x.strip().lower().rstrip(".") for x in os.getenv(
    "EXPECTED_SPF_INCLUDES", "secureserver.net,spf.protection.outlook.com"
).split(",") if x.strip()}
CERT_WARN_DAYS = int(os.getenv("CERT_WARN_DAYS", "30"))
DNS_RESOLVER = os.getenv("DNS_RESOLVER", "https://dns.google/resolve")

results: list[dict[str, Any]] = []


def add(check: str, status: str, detail: str, **extra: Any) -> None:
    results.append({"check": check, "status": status, "detail": detail, **extra})


def txt_value(data: str) -> str:
    """Some resolvers quote TXT answers, and split long ones into several quoted parts."""
    parts = re.findall(r'"((?:[^"\\]|\\.)*)"', data)
    return "".join(parts) if data.lstrip().startswith('"') and parts else data


def dns(name: str, record_type: str) -> list[str]:
    query = urllib.parse.urlencode({"name": name, "type": record_type})
    req = urllib.request.Request(f"{DNS_RESOLVER}?{query}", headers={"User-Agent": "ubertradies-domain-monitor/1.0"})
    with urllib.request.urlopen(req, timeout=15) as response:
        payload = json.load(response)
    values = [str(item["data"]) for item in payload.get("Answer", []) if "data" in item]
    if record_type == "TXT":
        values = [txt_value(value) for value in values]
    return [value.rstrip(".").lower() for value in values]


def spf_authorizes_mail_host(record: str) -> bool:
    includes = {
        token.split(":", 1)[1].strip().lower().rstrip(".")
        for token in record.split()
        if token.lower().startswith(("include:", "+include:"))
    }
    return bool(includes & EXPECTED_SPF_INCLUDES)


def check_dns_records() -> None:
    try:
        root_a = set(dns(DOMAIN, "A"))
        root_aaaa = set(dns(DOMAIN, "AAAA"))
        www_cname = set(dns(f"www.{DOMAIN}", "CNAME"))
        mx = {
            item.split(maxsplit=1)[1] if " " in item else item
            for item in dns(MAIL_DOMAIN, "MX")
        }
        txt = dns(MAIL_DOMAIN, "TXT")
        dmarc = dns(f"_dmarc.{MAIL_DOMAIN}", "TXT")
    except Exception as exc:
        add("dns-query", "ERROR", f"DNS-over-HTTPS query failed: {exc}")
        return

    if EXPECTED_ROOT_A:
        missing = sorted(EXPECTED_ROOT_A - root_a)
        unexpected = sorted(root_a - EXPECTED_ROOT_A)
        if not missing and not unexpected:
            add("root-A", "OK", f"{sorted(root_a)}")
        else:
            add("root-A", "ERROR", f"actual={sorted(root_a)} expected={sorted(EXPECTED_ROOT_A)}")
    else:
        add("root-A", "INFO", f"actual={sorted(root_a) or 'none'}")

    add("root-AAAA", "INFO", f"actual={sorted(root_aaaa) or 'none'}")

    if EXPECTED_WWW_CNAME:
        if EXPECTED_WWW_CNAME in www_cname and len(www_cname) == 1:
            add("www-CNAME", "OK", f"{sorted(www_cname)}")
        else:
            add("www-CNAME", "ERROR", f"actual={sorted(www_cname)} expected={[EXPECTED_WWW_CNAME]}")
    else:
        add("www-CNAME", "INFO", f"actual={sorted(www_cname) or 'none'}")

    if mx & EXPECTED_MX:
        missing = sorted(EXPECTED_MX - mx)
        add("MX", "OK" if not missing else "WARN", f"actual={sorted(mx)} missing_expected={missing}")
    else:
        add("MX", "ERROR", f"actual={sorted(mx)} expected_at_least_one_of={sorted(EXPECTED_MX)}")

    spf = [record for record in txt if record.startswith("v=spf1")]
    if len(spf) > 1:
        add("SPF", "ERROR", f"multiple SPF records: {spf}")
    elif len(spf) == 1 and spf_authorizes_mail_host(spf[0]):
        add("SPF", "OK", spf[0])
    else:
        add("SPF", "ERROR", f"expected mail host not in SPF: {spf or 'none'} expected_one_of={sorted(EXPECTED_SPF_INCLUDES)}")

    dmarc_records = [record for record in dmarc if record.lower().startswith("v=dmarc1")]
    if len(dmarc_records) == 1:
        add("DMARC", "OK", dmarc_records[0])
    elif len(dmarc_records) > 1:
        add("DMARC", "ERROR", f"multiple DMARC records: {dmarc_records}")
    else:
        add("DMARC", "ERROR", "no DMARC record found")


def check_https(host: str) -> None:
    try:
        request = urllib.request.Request(
            f"https://{host}/",
            method="GET",
            headers={"User-Agent": "ubertradies-domain-monitor/1.0"},
        )
        with urllib.request.urlopen(request, timeout=20) as response:
            status = response.status
            final_url = response.geturl()
        if 200 <= status < 400:
            add("HTTPS", "OK", f"{host} returned HTTP {status}", final_url=final_url)
        else:
            add("HTTPS", "ERROR", f"{host} returned HTTP {status}", final_url=final_url)
    except urllib.error.HTTPError as exc:
        add("HTTPS", "ERROR", f"{host} returned HTTP {exc.code}")
    except Exception as exc:
        add("HTTPS", "ERROR", f"{host} failed: {exc}")


def check_certificate(host: str) -> None:
    try:
        context = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=20) as raw:
            with context.wrap_socket(raw, server_hostname=host) as tls:
                cert = tls.getpeercert()
        expires = datetime.strptime(cert["notAfter"], "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
        days = (expires - datetime.now(timezone.utc)).total_seconds() / 86400
        status = "OK" if days >= CERT_WARN_DAYS else "WARN" if days >= 0 else "ERROR"
        add("TLS-certificate", status, f"{host} expires {expires.isoformat()} ({days:.1f} days)", expires=expires.isoformat(), days_remaining=round(days, 1))
    except Exception as exc:
        add("TLS-certificate", "ERROR", f"{host} certificate check failed: {exc}")


def main() -> int:
    check_dns_records()
    for host in WEB_HOSTS:
        check_https(host)
        check_certificate(host)

    errors = sum(item["status"] == "ERROR" for item in results)
    warnings = sum(item["status"] == "WARN" for item in results)
    payload = {
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "domain": DOMAIN,
        "summary": {"errors": errors, "warnings": warnings},
        "checks": results,
    }
    print(json.dumps(payload, indent=2))
    return 2 if errors else 1 if warnings else 0


if __name__ == "__main__":
    sys.exit(main())
