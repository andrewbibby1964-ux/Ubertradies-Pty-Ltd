#!/usr/bin/env bash
# Print true when the repository contains application source, otherwise false.
# Reads the full git file list so pipefail cannot treat an early grep exit as
# "no project files".
set -Eeuo pipefail

sources="$(
  git ls-files \
    | grep -Ev '^(.github/|scripts/check_ubertradies_dns\.py$|scripts/check_ubertradies_https\.py$|scripts/validate_deployment_secrets\.py$|scripts/monitor_domain\.py$|scripts/has_project_source\.sh$|scripts/README-domain-monitor\.md$|tests/|README[^/]*$|LICENSE[^/]*$|\.gitignore$|\.gitattributes$|\.editorconfig$)' \
    || true
)"

if [[ -n "${sources}" ]]; then
  echo true
else
  echo false
fi
