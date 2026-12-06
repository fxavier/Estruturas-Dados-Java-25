package eda;

import java.util.LinkedHashMap;
import java.util.Map;

// >>> LruLinkedHashMap.all
/** LRU em 6 linhas: LinkedHashMap com ordem de acesso e despejo do mais antigo. Não é thread-safe. */
public final class LruLinkedHashMap<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;
    public LruLinkedHashMap(int capacity) {
        super(16, 0.75f, true);                    // accessOrder = true: get() move para o fim
        this.capacity = capacity;
    }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;                  // chamado após cada put
    }
}
// <<<
