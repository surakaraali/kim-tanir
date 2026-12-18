-- Toplu mail için işaretçi: en son hangi ağaca kadar mail gönderildi (trees.rowid). Eski ağaçlar için mail gitmesin diye şimdiki sondan başlar.
CREATE TABLE meta (key TEXT PRIMARY KEY, value INTEGER NOT NULL);
INSERT INTO meta (key, value) SELECT 'notified_tree', COALESCE(MAX(rowid), 0) FROM trees;
