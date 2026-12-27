#!/usr/bin/env bash
set -euo pipefail

tag=${1:?Missing release tag}
number='(0|[1-9][0-9]*)'
version="v$number\\.$number\\.$number"
[[ $tag =~ ^([a-z][a-z0-9-]*/)?$version$ ]] || { echo "Invalid release tag" >&2; exit 1; }
prefix=${BASH_REMATCH[1]}
paths=()
if [[ -n $prefix ]]; then
    git cat-file -e "$tag:${prefix%/}"
    paths=("$prefix")
fi

range=$tag
declare -A releases=()
while read -r object name peeled; do
    if [[ $name =~ ^$prefix$version$ ]]; then
        releases[${peeled:-$object}]=1
    fi
done < <(git for-each-ref --format='%(objectname) %(refname:strip=2) %(*objectname)' refs/tags)
while read -r commit; do
    if [[ -n ${releases[$commit]:-} ]]; then
        range="$commit..$tag"
        break
    fi
done < <(git rev-list --first-parent --skip=1 "$tag")

printf '## CHANGELOG — %s\n\n' "$tag"
git log --no-merges --topo-order --format='- %s (%h)' "$range" -- "${paths[@]}"
