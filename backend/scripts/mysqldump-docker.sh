#!/usr/bin/env sh
# Chạy mysqldump bên trong container MySQL, dùng khi máy không cài mysqldump bản MySQL 8.
# Cách dùng: trong backend/.env đặt MYSQLDUMP_PATH=./scripts/mysqldump-docker.sh (chạy backend từ thư mục backend/)
# Mật khẩu vẫn đi qua file cấu hình (đưa vào container bằng stdin), không hiện trên dòng lệnh.
set -eu
CONTAINER="${MYSQL_CONTAINER:-records-retention-mysql}"
cnf=""
out=""
n=$#
i=0
while [ "$i" -lt "$n" ]; do
  a="$1"; shift; i=$((i + 1))
  case "$a" in
    --defaults-extra-file=*) cnf="${a#*=}" ;;
    --result-file=*) out="${a#*=}" ;;
    --host|--port) shift; i=$((i + 1)) ;;            # trong container luôn nối 127.0.0.1:3306
    --host=*|--port=*) ;;
    *) set -- "$@" "$a" ;;
  esac
done
[ -n "$cnf" ] || { echo "Thiếu --defaults-extra-file" >&2; exit 2; }
[ -n "$out" ] || { echo "Thiếu --result-file" >&2; exit 2; }
docker exec -i "$CONTAINER" sh -c '
  f=/tmp/.dump-$$.cnf
  umask 077
  cat > "$f"
  mysqldump --defaults-extra-file="$f" --host 127.0.0.1 --port 3306 "$@"
  rc=$?
  rm -f "$f"
  exit $rc' sh "$@" < "$cnf" > "$out"
