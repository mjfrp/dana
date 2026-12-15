#!/usr/bin/env bash
# Dana Island. A complete release is verified before any setup commands run.
set -Eeuo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export LC_ALL=C
release='c2fab1f978921081575298a45f81a85a7ac777e1'
expected='dc844b7e0d13b80a2789cfc96b330859e60bacc641f0bd73b9114c13270697f1'
main() {
    umask 022
    work=$(mktemp -d)
    trap 'rm -rf -- "$work"' EXIT
    echo "Downloading Dana Island $release"
    curl -fsSL --retry 3 --connect-timeout 20 --max-time 180 --proto '=https' --proto-redir '=https' \
        "https://codeload.github.com/mjfrp/dana/tar.gz/$release" -o "$work/dana.tgz"
    mkdir "$work/src"
    tar -xzf "$work/dana.tgz" --strip-components=1 --no-same-owner -C "$work/src"
    cd "$work/src"
    got=$(find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1)
    if [[ "$got" != "$expected" || -n "$(find . -type l -print -quit)" ]]; then
        echo 'Release verification failed. Installation stopped.' >&2
        exit 1
    fi
    echo 'Verified Dana Island v4.2.'
    if [[ "${1:-}" == '--verify-only' ]]; then return; fi
    export LC_ALL=C.UTF-8 LANG=C.UTF-8 LANGUAGE=C
    bash ./setup.sh "$@" </dev/null
}
main "$@"
