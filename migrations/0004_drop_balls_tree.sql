-- UNIQUE (tree_id, token) zaten tree_id ile aramayı karşılıyor; fazladan indeks her yeni topta bir satır daha yazdırıyordu.
DROP INDEX balls_tree;
