#!/usr/bin/env bash
# Dana Island. A complete release is verified before any setup commands run.
set -Eeuo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export LC_ALL=C
release='139eae8fae37f4ef716d18ccb8c4e86dbc602643'
expected='a813a48e3afccaec2d84afedc246a49c964c1d724d5c6e8c10a3830905318c93'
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
    echo 'Verified Dana Island v4.1.'
    if [[ "${1:-}" == '--verify-only' ]]; then return; fi
    export LC_ALL=C.UTF-8 LANG=C.UTF-8 LANGUAGE=C
    bash ./setup.sh "$@" </dev/null
}
main "$@"
