#!/usr/bin/env bash
export LC_ALL=C.UTF-8 LANG=C.UTF-8 LANGUAGE=C
# Runs from a complete, verified release directory. Domain is requested on /dev/tty.
set -Eeuo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
cd -- "$(dirname -- "$0")"
if [[ $EUID != 0 ]]; then
  echo 'Run sudo bash setup.sh' >&2
  exit 1
fi
. /etc/os-release
if [[ "$ID" != ubuntu || ! "$VERSION_ID" =~ ^(22\.04|24\.04|26\.04)$ ]]; then
  echo 'This installer supports Ubuntu Server 22.04, 24.04 or 26.04 LTS.' >&2
  exit 1
fi
export DEBIAN_FRONTEND=noninteractive
if ! command -v python3 >/dev/null || ! command -v curl >/dev/null || [[ ! -s /etc/ssl/certs/ca-certificates.crt ]]; then
  apt-get update
  apt-get install -y --no-install-recommends python3 curl ca-certificates
fi
exec python3 -IB deploy.py "$@"
