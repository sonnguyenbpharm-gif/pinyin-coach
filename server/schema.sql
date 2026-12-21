-- Pinyin Coach: tài khoản người dùng + dữ liệu học đồng bộ
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  username    TEXT NOT NULL UNIQUE,          -- chữ thường
  display     TEXT NOT NULL DEFAULT '',
  note        TEXT NOT NULL DEFAULT '',      -- lời nhắn khi đăng ký
  pass_hash   TEXT NOT NULL,                 -- pbkdf2$iter$salt$hash (base64)
  role        TEXT NOT NULL DEFAULT 'user',  -- user | admin
  status      TEXT NOT NULL DEFAULT 'pending', -- pending | active | disabled
  must_change INTEGER NOT NULL DEFAULT 0,    -- 1 = admin vừa đặt lại mật khẩu
  created_at  INTEGER NOT NULL,
  approved_at INTEGER,
  last_login  INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,               -- sha256(token), không lưu token gốc
  user_id    INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  device     TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- mỗi bản ghi IndexedDB của app = 1 dòng; upd do máy chủ cấp (ms, tăng dần) để kéo dữ liệu mới
CREATE TABLE IF NOT EXISTS records (
  user_id INTEGER NOT NULL,
  store   TEXT NOT NULL,
  k       TEXT NOT NULL,
  v       TEXT,                              -- JSON đã mã hóa; NULL khi đã xóa
  del     INTEGER NOT NULL DEFAULT 0,
  upd     INTEGER NOT NULL,
  PRIMARY KEY (user_id, store, k)
);
CREATE INDEX IF NOT EXISTS records_upd ON records(user_id, upd);
