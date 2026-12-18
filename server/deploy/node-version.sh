# shellcheck shell=bash
# Bản Node.js tối thiểu cho máy chủ Caro (nạp bằng `source` từ install.sh và update.sh, không chạy riêng).
#
# NODE_MIN là mức AN TOÀN, không chỉ mức chạy được (chạy được từ 22.13 vì cần node:sqlite):
#   22.24.0 – đợt vá bảo mật 09/12/2026 của Node.js, 17 CVE, 4 lỗi mức High (TLS, HTTP/2)
#   https://nodejs.org/en/blog/vulnerability/december-2026-security-releases
# Có đợt vá mới thì nâng số này; update.sh tự nâng Node trên máy chủ ở lần hẹn giờ kế tiếp.
NODE_MIN=22.24.0

# Lý do phải tự nâng: install.sh cài Node từ kho NodeSource, mà unattended-upgrades mặc định chỉ lấy bản vá từ kho
# Ubuntu, nên gói nodejs đứng yên ở bản cài lần đầu.

# node_ok [bản tối thiểu]: lệnh node có trong PATH và có bản >= bản tối thiểu (so đủ 3 số, theo sort -V).
node_ok() {
  local want="${1:-$NODE_MIN}" have
  have="$(node -p 'process.versions.node' 2>/dev/null)" || return 1
  [[ "$have" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || return 1
  printf '%s\n%s\n' "$want" "$have" | sort -V -C
}

# ensure_node: Node dưới NODE_MIN thì nâng gói nodejs bằng apt (chỉ nâng, không cài mới).
#   Trả 0  – Node đã đủ, không đổi gì.
#   Trả 10 – vừa nâng xong; tiến trình caro đang chạy vẫn là bản cũ, người gọi phải khởi động lại.
#   Trả 1  – vẫn thấp (kho chưa có bản mới, hoặc Node không cài bằng apt); đã báo ra stderr.
# Thử apt tối đa 1 tiếng một lần (dấu thời gian ở NODE_TRY_STAMP) để không gọi apt-get update mỗi 10 phút khi kho
# NodeSource chưa có bản mới.
ensure_node() {
  node_ok && return 0
  local stamp="${NODE_TRY_STAMP:-/var/lib/caro-update/node-try}" now last
  now="$(date +%s)"
  last="$(cat "$stamp" 2>/dev/null || echo 0)"
  [[ "$last" =~ ^[0-9]+$ ]] || last=0
  if [ $((now - last)) -lt 3600 ]; then
    echo "Node.js $(node -v 2>/dev/null || echo '(không có)') vẫn thấp hơn $NODE_MIN – chờ lần thử apt sau" >&2
    return 1
  fi
  install -d -m 700 "$(dirname "$stamp")"
  echo "$now" > "$stamp"
  echo "Node.js $(node -v 2>/dev/null || echo '(không có)') thấp hơn $NODE_MIN (bản vá bảo mật) – nâng gói nodejs"
  if command -v apt-get >/dev/null \
      && apt-get update -q >/dev/null \
      && DEBIAN_FRONTEND=noninteractive apt-get install -y -q --only-upgrade nodejs >/dev/null \
      && node_ok; then
    echo "Đã nâng Node.js lên $(node -v)"
    return 10
  fi
  echo "Chưa nâng được Node.js lên $NODE_MIN (kho chưa có bản mới, hoặc Node không cài bằng apt) – cần nâng tay" >&2
  return 1
}
