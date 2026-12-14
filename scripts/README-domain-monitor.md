# Ubertradies domain monitor

`monitor_domain.py` is a read-only, dependency-free checker for `ubertradies.online`. It queries DNS over HTTPS and checks:

- root A/AAAA records and the `www` CNAME
- Zoho MX records
- exactly one Zoho SPF record
- exactly one DMARC record
- HTTPS reachability for root and `www`
- TLS certificate validity and days remaining

It prints JSON and exits with `0` when healthy, `1` for warnings, and `2` for errors.

## Run locally

```sh
python3 scripts/monitor_domain.py
```

To detect web/DNS drift after Manus gives you the final custom-domain values, set the expected web records:

```sh
export EXPECTED_WWW_CNAME="exact-target-from-Manus"
export EXPECTED_ROOT_A="203.0.113.10,203.0.113.11"
python3 scripts/monitor_domain.py
```

Do not use example IPs. Replace them with the exact values supplied by Manus.

## Run on a schedule

A Linux/macOS cron entry every six hours:

```cron
17 */6 * * * cd /path/to/ubertradies && /usr/bin/python3 scripts/monitor_domain.py >> /var/log/ubertradies-domain-monitor.json 2>&1
```

For alerting, run it from a CI system or monitoring host and notify when the process exits non-zero. Keep the script read-only; it never edits DNS, email, or certificates.

## GitHub Actions option

Copy the following into `.github/workflows/domain-monitor.yml` in the repository that should own the automation:

```yaml
name: Monitor Ubertradies domain
on:
  schedule:
    - cron: "17 */6 * * *"
  workflow_dispatch:
jobs:
  monitor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run DNS and TLS monitor
        env:
          EXPECTED_WWW_CNAME: ${{ secrets.EXPECTED_WWW_CNAME }}
          EXPECTED_ROOT_A: ${{ secrets.EXPECTED_ROOT_A }}
        run: python3 scripts/monitor_domain.py
```

A failed job is the alert. Add a notification action only after choosing the destination (email, Slack, Teams, etc.).
