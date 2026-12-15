#!/usr/bin/env bash
export LC_ALL=C.UTF-8 LANG=C.UTF-8 LANGUAGE=C
# Consistent, live SQLite backup. Keep the output off the public web root.
set -Eeuo pipefail
umask 077
cd -- "$(dirname -- "$0")"
dir=${1:-/var/backups/dana-island}
mkdir -p "$dir"
out=$(mktemp -d "$dir/save-$(date -u +%Y%m%d-%H%M%S)-XXXXXX")
file="/tmp/$(basename "$out").sqlite3"
dc=(docker compose -p dana-island)
trap '"${dc[@]}" exec -T dana rm -f "$file" >/dev/null 2>&1 || true' EXIT
"${dc[@]}" exec -T dana node --input-type=module -e '
import { DatabaseSync, backup } from "node:sqlite";
const db = new DatabaseSync("/data/progress.sqlite3", {readOnly: true});
await backup(db,process.argv[1]);
db.close();
const copy=new DatabaseSync(process.argv[1],{readOnly:true});
if (copy.prepare("PRAGMA quick_check").get().quick_check!=="ok") process.exit(1);
copy.close();' "$file"
"${dc[@]}" exec -T dana cat "$file" > "$out/progress.sqlite3"
"${dc[@]}" exec -T dana cat /data/family.key > "$out/family.key"
test -s "$out/progress.sqlite3" && test -s "$out/family.key" || exit 1
echo "Backup saved in $out"
