# Ubertradies domain monitor

`monitor_domain.py` is a read-only, dependency-free checker for the live website and official mail domain. It queries DNS over HTTPS and checks:

- root A/AAAA records and the `www` CNAME for `ubertradies.site`
- Microsoft 365 MX (`ubertradies-org.mail.protection.outlook.com`) on `ubertradies.org`
- exactly one SPF record on `ubertradies.org`, and that it includes `secureserver.net` (Microsoft 365 bought through GoDaddy) or `spf.protection.outlook.com`
- exactly one DMARC record on `ubertradies.org`
- HTTPS reachability for root and `www`
- TLS certificate validity and days remaining

Official public email uses `@ubertradies.org`. Website HTTPS stays on `ubertradies.site`.

It prints JSON and exits with `0` when healthy, `1` for warnings, and `2` for errors.

## Run locally

```sh
python3 scripts/monitor_domain.py
```

To detect web/DNS drift after the final custom-domain values are known, set the expected web records:

```sh
export EXPECTED_WWW_CNAME="exact-target-from-dns"
export EXPECTED_ROOT_A="203.0.113.10,203.0.113.11"
python3 scripts/monitor_domain.py
```

Do not use example IPs. Replace them with the exact live values.

If the mail provider changes, set `EXPECTED_MX` and `EXPECTED_SPF_INCLUDES` (comma-separated) to the new values.

## Run on a schedule

A Linux/macOS cron entry every six hours:

```cron
17 */6 * * * cd /path/to/ubertradies && /usr/bin/python3 scripts/monitor_domain.py >> /var/log/ubertradies-domain-monitor.json 2>&1
```

For alerting, run it from a CI system or monitoring host and notify when the process exits non-zero. Keep the script read-only; it never edits DNS, email, or certificates.

## GitHub Actions option

The repository workflow `.github/workflows/domain-monitor.yml` runs this checker on a schedule.

A failed job is the alert. Add a notification action only after choosing the destination (email, Slack, Teams, etc.).
