package eda;

import java.util.ArrayDeque;
import java.util.Deque;

public final class RangeMin {
    private RangeMin() {}

    // >>> RangeMin.sparseTable
    /** Sparse table: mínimo de intervalo em O(1) após O(n log n). Só para dados estáticos. */
    public static final class SparseTable {
        private final int[][] t;
        private final int[] log;
        public SparseTable(int[] a) {
            int n = a.length, k = 32 - Integer.numberOfLeadingZeros(n);
            t = new int[k][];
            t[0] = a.clone();
            for (int j = 1; j < k; j++) {
                t[j] = new int[n - (1 << j) + 1];
                for (int i = 0; i + (1 << j) <= n; i++)
                    t[j][i] = Math.min(t[j - 1][i], t[j - 1][i + (1 << (j - 1))]);   // dois blocos de 2^(j-1)
            }
            log = new int[n + 2];
            for (int i = 2; i <= n + 1; i++) log[i] = log[i >> 1] + 1;
        }
        public int min(int l, int r) {                                             // [l, r] inclusivo
            int j = log[r - l + 1];
            return Math.min(t[j][l], t[j][r - (1 << j) + 1]);                      // blocos que se sobrepõem: ok para o mínimo
        }
    }
    // <<<

    // >>> RangeMin.slidingMax
    /** Máximo de cada janela de tamanho k com deque monótono decrescente de índices. O(n). */
    public static int[] slidingMax(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();      // dominados nunca serão máximo
            dq.addLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();                           // saiu da janela
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }
    // <<<
}
