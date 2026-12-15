-- Soru soru karşılaştırma için: her topun seçimleri sırayla ("0110…") ve ağacın sahibine ait gizli anahtar.
ALTER TABLE balls ADD COLUMN choices TEXT NOT NULL DEFAULT '';
ALTER TABLE trees ADD COLUMN owner_key TEXT;
