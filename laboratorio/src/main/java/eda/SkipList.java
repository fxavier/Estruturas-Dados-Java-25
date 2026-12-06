package eda;

import java.util.concurrent.ThreadLocalRandom;

/** Skip list (Pugh, 1990) de int: pesquisa/inserção O(log n) esperado. */
public final class SkipList {
    private static final int MAX_LEVEL = 16;
    private static final class Node {
        final int key; final Node[] next;
        Node(int key, int level) { this.key = key; this.next = new Node[level]; }
    }
    private final Node head = new Node(Integer.MIN_VALUE, MAX_LEVEL);
    private int level = 1;

    private static int randomLevel() {
        int l = 1;
        while (l < MAX_LEVEL && ThreadLocalRandom.current().nextBoolean()) l++; // p = 1/2
        return l;
    }

    // >>> SkipList.core
    public boolean contains(int key) {
        Node x = head;
        for (int i = level - 1; i >= 0; i--)
            while (x.next[i] != null && x.next[i].key < key) x = x.next[i]; // avançar no nível i
        x = x.next[0];
        return x != null && x.key == key;
    }
    public void insert(int key) {
        Node[] update = new Node[MAX_LEVEL];
        Node x = head;
        for (int i = level - 1; i >= 0; i--) {
            while (x.next[i] != null && x.next[i].key < key) x = x.next[i];
            update[i] = x;                                   // último nó antes da chave em cada nível
        }
        Node nx = x.next[0];
        if (nx != null && nx.key == key) return;
        int lvl = randomLevel();
        for (int i = level; i < lvl; i++) update[i] = head;
        level = Math.max(level, lvl);
        Node n = new Node(key, lvl);
        for (int i = 0; i < lvl; i++) { n.next[i] = update[i].next[i]; update[i].next[i] = n; }
    }
    // <<<
}
