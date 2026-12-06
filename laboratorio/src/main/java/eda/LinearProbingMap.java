package eda;

/** Mapa com endereçamento aberto (sondagem linear). Chaves e valores genéricos. */
public final class LinearProbingMap<K, V> {
    private Object[] keys = new Object[8];
    private Object[] vals = new Object[8];
    private int size;

    private int index(Object k, int cap) {
        int h = k.hashCode();
        h ^= (h >>> 16);                 // espalhar os bits altos (como o HashMap do JDK)
        return h & (cap - 1);            // capacidade potência de 2: máscara em vez de módulo
    }

    // >>> LinearProbingMap.put
    public void put(K k, V v) {
        if (size * 2 >= keys.length) resize(keys.length * 2); // carga máxima 0,5
        int i = index(k, keys.length);
        while (keys[i] != null) {
            if (keys[i].equals(k)) { vals[i] = v; return; }
            i = (i + 1) & (keys.length - 1);                  // sondagem linear
        }
        keys[i] = k; vals[i] = v; size++;
    }
    @SuppressWarnings("unchecked")
    public V get(K k) {
        for (int i = index(k, keys.length); keys[i] != null; i = (i + 1) & (keys.length - 1))
            if (keys[i].equals(k)) return (V) vals[i];
        return null;
    }
    // <<<

    // >>> LinearProbingMap.remove
    /** Remoção sem tombstones: reinserir o resto do cluster (Sedgewick, Algorithms 4e). */
    @SuppressWarnings("unchecked")
    public void remove(K k) {
        int mask = keys.length - 1, i = index(k, keys.length);
        while (keys[i] != null && !keys[i].equals(k)) i = (i + 1) & mask;
        if (keys[i] == null) return;
        keys[i] = null; vals[i] = null; size--;
        for (i = (i + 1) & mask; keys[i] != null; i = (i + 1) & mask) {
            K rk = (K) keys[i]; V rv = (V) vals[i];
            keys[i] = null; vals[i] = null; size--;
            put(rk, rv);
        }
    }
    // <<<

    @SuppressWarnings("unchecked")
    private void resize(int cap) {
        Object[] ok = keys, ov = vals;
        keys = new Object[cap]; vals = new Object[cap]; size = 0;
        for (int i = 0; i < ok.length; i++) if (ok[i] != null) put((K) ok[i], (V) ov[i]);
    }
    public int size() { return size; }
}
