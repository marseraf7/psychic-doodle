#!/usr/bin/env bash
# Cập nhật máy chủ Caro x Gomoku lên code mới nhất của nhánh đang dùng.
#   sudo bash /opt/caro/server/deploy/update.sh          – cập nhật ngay (và bật tự cập nhật nếu chưa cài)
#   sudo bash /opt/caro/server/deploy/update.sh --auto   – do bộ hẹn giờ caro-update.timer gọi 10 phút / lần:
#       không có code mới thì thoát lặng lẽ; đang có ván đấu thì hoãn (tối đa 60 phút) để không cắt ngang người chơi.
# Sao lưu dữ liệu trước khi cập nhật; nếu bản mới không chạy được thì tự quay lại bản cũ.
# Tắt tự cập nhật: sudo systemctl disable --now caro-update.timer   (chạy tay lần sau không bật lại)
set -euo pipefail
say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31m[x] %s\033[0m\n' "$*" >&2; exit 1; }

# Cả script nằm trong main: bash đọc hết trước khi chạy, git thay file này giữa chừng cũng không sao
main() {
  [ "$(id -u)" -eq 0 ] || die "Cần chạy bằng sudo."
  local AUTO=0
  [ "${1:-}" = --auto ] && AUTO=1
  local REPO
  REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
  cd "$REPO"
  local PENDING=/var/lib/caro-update/pending # lúc thấy code mới mà phải hoãn vì đang có ván (giây)

  [ "$AUTO" = 1 ] || install_timer "$REPO"
  ensure_nets "$REPO"
  # Node dưới mức có vá bảo mật thì nâng gói nodejs (node-version.sh); nâng xong thì đánh dấu cần khởi động lại caro,
  # dấu này còn đến khi khởi động lại thành công (kể cả khi phải hoãn vì đang có ván).
  # shellcheck source=server/deploy/node-version.sh
  . "$REPO/server/deploy/node-version.sh"
  local NODE_RESTART=/var/lib/caro-update/node-restart rc=0
  ensure_node || rc=$?
  if [ "$rc" = 10 ]; then install -d -m 700 "$(dirname "$NODE_RESTART")"; : > "$NODE_RESTART"; fi

  git fetch --quiet origin
  local OLD TARGET
  OLD="$(git rev-parse HEAD)"
  TARGET="$(git rev-parse '@{u}')"
  if [ "$OLD" = "$TARGET" ]; then
    if [ -e "$NODE_RESTART" ]; then
      if [ "$AUTO" = 1 ] && hold_for_games "$PENDING" "Đã nâng Node.js"; then return 0; fi
      say "Khởi động lại với Node.js $(node -v)"
      systemctl restart caro
      healthy || die "Máy chủ không chạy sau khi nâng Node.js – xem: journalctl -u caro -n 100"
      rm -f "$NODE_RESTART"
      echo "Xong: máy chủ chạy Node.js $(node -v)."
    fi
    rm -f "$PENDING"
    [ "$AUTO" = 1 ] || echo "Đã là bản mới nhất ($OLD)."
    return 0
  fi
  git merge-base --is-ancestor "$OLD" "$TARGET" || die "Không cập nhật được (nhánh trên máy đã bị sửa tay?). Không thay đổi gì."

  if [ "$AUTO" = 1 ] && hold_for_games "$PENDING" "Có code mới"; then return 0; fi

  say "Sao lưu dữ liệu"
  install -d -o root -g root -m 700 /var/backups/caro
  local BK
  BK="/var/backups/caro/truoc-cap-nhat-$(date +%F-%H%M).db"
  sqlite3 /var/lib/caro/caro.db ".backup '$BK'"
  chmod 600 "$BK"
  find /var/backups/caro -name 'truoc-cap-nhat-*.db' -mtime +14 -delete
  echo "$BK"

  say "Tải code mới"
  git merge --ff-only --quiet "$TARGET"
  rm -f "$PENDING"
  git log --oneline "$OLD..$TARGET" | head -20

  say "Cài thư viện và khởi động lại"
  chown -R root:root "$REPO" && chmod -R go-w "$REPO"
  (cd server && npm ci --omit=dev --no-audit --no-fund)
  systemctl restart caro
  if healthy; then
    rm -f "$NODE_RESTART"
    say "Xong: $(git log -1 --format='%h %s')"
    return 0
  fi

  say "Bản mới không chạy được – quay lại bản cũ $OLD"
  journalctl -u caro -n 30 --no-pager || true
  git reset --quiet --hard "$OLD"
  (cd server && npm ci --omit=dev --no-audit --no-fund)
  systemctl restart caro
  if healthy; then rm -f "$NODE_RESTART"; echo "Đã quay lại bản cũ, máy chủ chạy bình thường."; else die "Bản cũ cũng không chạy – xem: journalctl -u caro -n 100"; fi
  return 1
}

# hold_for_games <tệp hẹn> <lý do>: đang có ván thì trả 0 (= hoãn, chờ lần hẹn sau), vì khởi động lại sẽ làm người chơi mất
# kết nối giữa ván. Hoãn tối đa 60 phút tính từ lần đầu thấy việc cần làm, quá thì trả 1 (làm luôn).
hold_for_games() {
  local pending="$1" why="$2" games now first
  games="$(curl -fsS --max-time 5 http://127.0.0.1:8080/api/stats 2>/dev/null | sed -n 's/.*"games":\([0-9]*\).*/\1/p')"
  [ "${games:-0}" -gt 0 ] || return 1
  now="$(date +%s)"
  install -d -m 700 "$(dirname "$pending")"
  [ -s "$pending" ] || echo "$now" > "$pending"
  first="$(cat "$pending")"
  if [ $((now - first)) -lt 3600 ]; then
    echo "$why nhưng đang có $games ván – hoãn khởi động lại."
    return 0
  fi
  echo "Đã hoãn 60 phút mà vẫn còn $games ván – làm luôn."
  return 1
}

healthy() {
  for _ in $(seq 1 20); do
    curl -fsS http://127.0.0.1:8080/healthz >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

# Mạng NNUE của Rapfi (~40 MB, không commit – caro/rapfi/SOURCE.md) đặt sẵn trên máy chủ: worker.js thử máy chủ trước
# jsDelivr / GitHub raw, mà hai nơi này hay bị chặn ở một số nước (vd. Nga). Thiếu file nào thì tải file đó; lỗi mạng
# thì bỏ qua (lần hẹn giờ sau thử lại), không làm hỏng việc cập nhật. Chỉ nhận đúng tệp nén lz4 (4 byte đầu 04 22 4d 18)
# VÀ đúng SHA-256 ghim kèm commit (I-7, rà soát 20/11/2026 – trùng SPEC trong caro/rapfi/worker.js; test
# server/test/update-nets.test.js báo đỏ nếu lệch). File đã có từ trước khi có kiểm băm: kiểm một lần, sai thì tải lại;
# đúng thì ghi dấu .<tên>.ok (chứa mã băm) để các lần hẹn giờ sau không phải băm lại 40 MB.
NETS_COMMIT=e32ad77a5364363b3e3a02b3f9e8610ade19ea98
declare -A NETS_SHA256=(
  [mix9svqfreestyle_bsmix]=6bc0d1b0ff8e1d857f7f412923cd458f38f1a435087c91ae71fec3676c23ef62
  [mix9svqstandard_bs15]=84334f5db96f45b3e36ebdde06d2259d878ae1eb347b7cf74574ac908b8d9e7d
  [mix9svqrenju_bs15_black]=7ab8c974c30da07717ce6a504616a62ac8c981500503f0ced0fadefd3f46c5ec
  [mix9svqrenju_bs15_white]=a31f318518d3b5630489054d9eb013fd5353c553999640c2bcfd8d95e6fe4e4e
)
sha_of() { sha256sum "$1" | cut -d' ' -f1; }
ensure_nets() {
  local DIR="$1/caro/rapfi/nets" BASE="${NETS_BASE:-https://raw.githubusercontent.com/marseraf7/rapfi-networks/$NETS_COMMIT/mix9svq}"
  local f tmp want
  install -d -m 755 "$DIR"
  for f in "${!NETS_SHA256[@]}"; do
    want="${NETS_SHA256[$f]}"
    if [ -s "$DIR/$f.bin.lz4" ]; then
      [ "$(cat "$DIR/.$f.ok" 2>/dev/null)" = "$want" ] && continue
      if [ "$(sha_of "$DIR/$f.bin.lz4")" = "$want" ]; then echo "$want" > "$DIR/.$f.ok"; continue; fi
      echo "Mạng Rapfi $f sai mã băm SHA-256 – xoá, tải lại"; rm -f "$DIR/$f.bin.lz4" "$DIR/.$f.ok"
    fi
    tmp="$DIR/.$f.tmp"
    if curl -fsSL --max-time 300 -o "$tmp" "$BASE/$f.bin.lz4" && [ "$(head -c 4 "$tmp" | od -An -tx1 | tr -d ' \n')" = 04224d18 ] \
        && [ "$(sha_of "$tmp")" = "$want" ]; then
      chmod 644 "$tmp" && mv "$tmp" "$DIR/$f.bin.lz4" && echo "$want" > "$DIR/.$f.ok" && echo "Đã tải mạng Rapfi $f"
    else
      rm -f "$tmp"; echo "Chưa tải được mạng Rapfi $f (lỗi mạng hoặc sai mã băm – lần sau thử lại)"
    fi
  done
}

# Tự cập nhật (caro-update.timer): cài một lần; đã có file (kể cả khi người quản trị đã tắt) thì giữ nguyên
install_timer() {
  local REPO="$1"
  [ -f /etc/systemd/system/caro-update.timer ] && return 0
  sed "s#/opt/caro/server#$REPO/server#g" "$REPO/server/deploy/caro-update.service" > /etc/systemd/system/caro-update.service
  cp "$REPO/server/deploy/caro-update.timer" /etc/systemd/system/caro-update.timer
  systemctl daemon-reload
  systemctl enable --now caro-update.timer >/dev/null
  say "Đã bật tự cập nhật: 10 phút kiểm một lần (xem: systemctl list-timers caro-update)"
}

main "$@"
exit $?
