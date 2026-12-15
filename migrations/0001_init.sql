-- Bir ağaç: kuran kişinin adı ve 20 soruya verdiği cevaplar (yalnızca sunucuda kalır).
CREATE TABLE trees (
  id TEXT PRIMARY KEY,
  owner_name TEXT NOT NULL,
  answers TEXT NOT NULL,          -- JSON dizi: her soru için doğru şıkkın sırası
  created_at INTEGER NOT NULL
);

-- Ağaca asılan her top bir arkadaş. token arkadaşın tarayıcısında saklanır, ilerlemeyi ona bağlar.
CREATE TABLE balls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tree_id TEXT NOT NULL REFERENCES trees(id),
  token TEXT NOT NULL,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL,         -- küçük harfli ad, aynı ağaçta tekrar etmesin
  answered INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  UNIQUE (tree_id, token),
  UNIQUE (tree_id, name_key)
);
CREATE INDEX balls_tree ON balls (tree_id);
