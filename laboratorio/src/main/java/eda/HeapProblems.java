package eda;

import java.util.*;

public final class HeapProblems {
    private HeapProblems() {}

    // >>> HeapProblems.kLargest
    /** Os k maiores de um fluxo: min-heap de tamanho k. O(n log k) tempo, O(k) espaço. */
    public static int[] kLargest(int[] a, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(k); // min-heap: a raiz é o k-ésimo maior
        for (int x : a) {
            if (pq.size() < k) pq.offer(x);
            else if (x > pq.peek()) { pq.poll(); pq.offer(x); }
        }
        int[] out = new int[pq.size()];
        for (int i = out.length - 1; i >= 0; i--) out[i] = pq.poll(); // decrescente
        return out;
    }
    // <<<

    // >>> HeapProblems.MedianFinder
    /** Mediana em fluxo: duas heaps. add O(log n), mediana O(1). */
    public static final class MedianFinder {
        private final PriorityQueue<Integer> lo = new PriorityQueue<>(Comparator.reverseOrder()); // max-heap
        private final PriorityQueue<Integer> hi = new PriorityQueue<>();                          // min-heap
        public void add(int x) {
            lo.offer(x);
            hi.offer(lo.poll());                  // garante max(lo) <= min(hi)
            if (hi.size() > lo.size()) lo.offer(hi.poll()); // lo tem o mesmo ou mais um
        }
        public double median() {
            return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;
        }
    }
    // <<<

    // >>> HeapProblems.mergeK
    /** Fusão de k listas ordenadas: heap com k cabeças. O(N log k). */
    public static int[] mergeK(int[][] lists) {
        record Head(int val, int list, int idx) {}
        PriorityQueue<Head> pq = new PriorityQueue<>(Comparator.comparingInt(Head::val));
        int total = 0;
        for (int i = 0; i < lists.length; i++) {
            total += lists[i].length;
            if (lists[i].length > 0) pq.offer(new Head(lists[i][0], i, 0));
        }
        int[] out = new int[total];
        for (int p = 0; p < total; p++) {
            Head h = pq.poll();
            out[p] = h.val();
            if (h.idx() + 1 < lists[h.list()].length)
                pq.offer(new Head(lists[h.list()][h.idx() + 1], h.list(), h.idx() + 1));
        }
        return out;
    }
    // <<<
}
