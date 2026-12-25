-- Ağacın kimin için kurulduğu: friends, love ya da family. Soruları bu belirler; eski ağaçların hepsi arkadaş ağacı.
ALTER TABLE trees ADD COLUMN kind TEXT NOT NULL DEFAULT 'friends';
