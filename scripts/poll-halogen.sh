#!/usr/bin/env bash
set -euo pipefail

usage() {
    echo 'Usage: scripts/poll-halogen.sh [--watch [seconds]] (default: once; watch interval: 300 seconds)'
}

interval=0
case ${1-} in
    --help|-h) usage; exit 0 ;;
    --watch)
        interval=${2-300}
        if [[ ! $interval =~ ^[1-9][0-9]*$ || $# -gt 2 ]]; then usage >&2; exit 2; fi ;;
    '') ;;
    *) usage >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."
ref=.claude/references/halogen
remote=refs/remotes/upstream/main
export GIT_TERMINAL_PROMPT=0

poll() {
    if ! git fetch --quiet --no-tags --no-write-fetch-head upstream "refs/heads/main:$remote"; then
        echo 'Upstream fetch failed; reference unchanged.' >&2
        if [[ $interval == 0 ]]; then exit 1; fi
        return 0
    fi
    local old new changes
    new=$(git rev-parse --verify "$remote^{commit}")
    if [[ ! -e $ref ]]; then
        git worktree add --quiet --detach "$ref" "$new"
        echo "Created $ref at ${new:0:10}"
        return
    fi
    # Never let git -C fall back to the enclosing fork or advance a local branch.
    if [[ ! -f $ref/.git ]] || git -C "$ref" symbolic-ref -q HEAD >/dev/null; then
        echo "Expected a detached worktree at $ref; stopping." >&2
        exit 1
    fi
    changes=$(git -C "$ref" status --porcelain --untracked-files=normal)
    if [[ -n $changes ]]; then
        echo "Local changes in $ref; stopping without updating it." >&2
        exit 1
    fi
    old=$(git -C "$ref" rev-parse HEAD)
    if [[ $old == "$new" ]]; then
        echo "Up to date at ${new:0:10}"
        return
    fi
    if ! git merge-base --is-ancestor "$old" "$new"; then
        echo 'Reference cannot fast-forward; inspect upstream history before continuing.' >&2
        exit 1
    fi
    git -C "$ref" merge --quiet --ff-only "$new"
    echo "Updated ${old:0:10}..${new:0:10} ($(git rev-list --count "$old..$new") commits)"
    if git diff --quiet "$old" "$new" -- packages/vue; then
        echo 'No Vue changes.'
    else
        git log --oneline --no-merges "$old..$new" -- packages/vue
        git diff --stat "$old" "$new" -- packages/vue
    fi
}

while true; do
    printf '[%s] ' "$(date '+%Y-%m-%d %H:%M:%S')"
    poll
    if [[ $interval == 0 ]]; then break; fi
    sleep "$interval"
done
