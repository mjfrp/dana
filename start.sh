#!/usr/bin/env bash
export LC_ALL=C.UTF-8 LANG=C.UTF-8 LANGUAGE=C
set -euo pipefail
cd "$(dirname "$0")"
docker compose version >/dev/null
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 120
printf '\nDana Island is ready. This is your private family registration code. Keep it private.\n'
docker compose exec -T dana cat /data/family.key
printf '\nSee README_FA.html to connect Caddy. Your reverse proxy was not changed.\n'
