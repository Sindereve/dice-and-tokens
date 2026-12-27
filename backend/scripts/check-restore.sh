#!/usr/bin/env bash
# Run only in an isolated test cluster after migrations and before opening test connections.
set -euo pipefail
umask 077
workdir=$(mktemp -d)
archive="$workdir/test.dump"
source_db="fami_source_${workdir##*.}"
target_db="fami_restore_${workdir##*.}"
source_created=false
target_created=false

cleanup() {
    if "$target_created"; then dropdb "$target_db"; fi
    if "$source_created"; then dropdb "$source_db"; fi
    if [[ -f "$archive" ]]; then unlink "$archive"; fi
    rmdir "$workdir"
}
trap cleanup EXIT

query() {
    psql -X --set ON_ERROR_STOP=on -Atq -d "$1" -c "$2"
}

createdb --template=fami_test "$source_db"
source_created=true
query "$source_db" "CREATE TABLE restore_probe (id integer PRIMARY KEY, title text NOT NULL);
    INSERT INTO restore_probe VALUES (1, 'Кино'), (2, 'Парк');"
revision=$(query "$source_db" 'SELECT version_num FROM alembic_version ORDER BY version_num')
[[ -n "$revision" ]] || { echo 'Missing Alembic revision' >&2; exit 1; }
pg_dump --format=custom --file="$archive" "$source_db"
createdb --template=template0 "$target_db"
target_created=true
pg_restore --exit-on-error --single-transaction --dbname="$target_db" "$archive"
restored=$(query "$target_db" 'SELECT version_num FROM alembic_version ORDER BY version_num')
rows=$(query "$target_db" 'SELECT id, title FROM restore_probe ORDER BY id')
[[ "$restored" == "$revision" && "$rows" == $'1|Кино\n2|Парк' ]] || {
    echo 'Restored schema revision or fixture differs' >&2
    exit 1
}
echo "Restore verified: Alembic $revision, two fixture rows"
