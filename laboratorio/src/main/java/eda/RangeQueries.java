package eda;

public final class RangeQueries {
    private RangeQueries() {}

    // >>> Fenwick
    /** Árvore de Fenwick (BIT): soma de prefixo e actualização pontual em O(log n). */
    public static final class Fenwick {
        private final long[] bit;
        public Fenwick(int n) { bit = new long[n + 1]; }       // índices 1..n
        public void add(int i, long delta) {                    // i em base 1
            for (; i < bit.length; i += i & -i) bit[i] += delta;
        }
        public long prefix(int i) {
            long s = 0;
            for (; i > 0; i -= i & -i) s += bit[i];
            return s;
        }
        public long range(int l, int r) { return prefix(r) - prefix(l - 1); }
    }
    // <<<

    // >>> SegmentTree
    /** Árvore de segmentos iterativa (soma). Consulta em [l, r) e update pontual, O(log n). */
    public static final class SegmentTree {
        private final int n;
        private final long[] t;
        public SegmentTree(int[] a) {
            n = a.length; t = new long[2 * n];
            for (int i = 0; i < n; i++) t[n + i] = a[i];
            for (int i = n - 1; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1];
        }
        public void set(int i, long v) {
            for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = t[i] + t[i ^ 1];
        }
        public long query(int l, int r) {                       // [l, r)
            long s = 0;
            for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
                if ((l & 1) == 1) s += t[l++];
                if ((r & 1) == 1) s += t[--r];
            }
            return s;
        }
    }
    // <<<
}
