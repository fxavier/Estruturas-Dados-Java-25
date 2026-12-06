package eda;

import java.util.HashMap;
import java.util.Map;

/** LRU O(1): HashMap para localizar + lista duplamente ligada para a ordem de uso. */
public final class LruCache<K, V> {
    private final class Node {
        K key; V val; Node prev, next;
        Node(K k, V v) { key = k; val = v; }
    }
    private final int capacity;
    private final Map<K, Node> index = new HashMap<>();
    private final Node head = new Node(null, null), tail = new Node(null, null); // sentinelas

    public LruCache(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("capacity");
        this.capacity = capacity;
        head.next = tail; tail.prev = head;
    }

    // >>> LruCache.core
    public V get(K key) {
        Node n = index.get(key);
        if (n == null) return null;
        unlink(n); pushFront(n);           // passa a mais recente
        return n.val;
    }
    public void put(K key, V val) {
        Node n = index.get(key);
        if (n != null) { n.val = val; unlink(n); pushFront(n); return; }
        if (index.size() == capacity) {
            Node lru = tail.prev;          // o menos recente está antes da sentinela final
            unlink(lru);
            index.remove(lru.key);         // por isso o nó guarda a chave
        }
        n = new Node(key, val);
        index.put(key, n);
        pushFront(n);
    }
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void pushFront(Node n) {
        n.next = head.next; n.prev = head;
        head.next.prev = n; head.next = n;
    }
    // <<<
    public int size() { return index.size(); }
}
