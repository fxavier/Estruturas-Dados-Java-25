package eda;

/** Conjunto ordenado de int, auto-equilibrado (AVL). */
public final class AvlTree {
    private static final class Node {
        int key, height = 1;
        Node left, right;
        Node(int k) { key = k; }
    }
    private Node root;

    private static int h(Node n) { return n == null ? 0 : n.height; }
    private static void update(Node n) { n.height = 1 + Math.max(h(n.left), h(n.right)); }
    private static int balance(Node n) { return h(n.left) - h(n.right); }

    // >>> AvlTree.rotate
    private static Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;   // a subárvore do meio muda de pai
        x.right = y;
        update(y); update(x);  // primeiro o nó que desceu, depois o que subiu
        return x;
    }
    private static Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x); update(y);
        return y;
    }
    // <<<

    // >>> AvlTree.insert
    public void insert(int key) { root = insert(root, key); }

    private Node insert(Node n, int key) {
        if (n == null) return new Node(key);
        if (key < n.key) n.left = insert(n.left, key);
        else if (key > n.key) n.right = insert(n.right, key);
        else return n;                                   // sem duplicados
        update(n);
        int b = balance(n);
        if (b > 1) {                                     // pesado à esquerda
            if (balance(n.left) < 0) n.left = rotateLeft(n.left);   // caso esquerda-direita
            return rotateRight(n);
        }
        if (b < -1) {                                    // pesado à direita
            if (balance(n.right) > 0) n.right = rotateRight(n.right); // caso direita-esquerda
            return rotateLeft(n);
        }
        return n;
    }
    // <<<

    public boolean contains(int key) {
        Node n = root;
        while (n != null) { if (key == n.key) return true; n = key < n.key ? n.left : n.right; }
        return false;
    }
    public int height() { return h(root); }

    /** Verifica a invariante AVL e a ordenação (para testes). */
    public boolean isValid() { return valid(root, Long.MIN_VALUE, Long.MAX_VALUE) >= 0; }
    private int valid(Node n, long lo, long hi) {
        if (n == null) return 0;
        if (n.key <= lo || n.key >= hi) return -1;
        int l = valid(n.left, lo, n.key), r = valid(n.right, n.key, hi);
        if (l < 0 || r < 0 || Math.abs(l - r) > 1) return -1;
        return 1 + Math.max(l, r);
    }
}
