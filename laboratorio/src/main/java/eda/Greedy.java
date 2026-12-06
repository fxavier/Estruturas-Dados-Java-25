package eda;

import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

public final class Greedy {
    private Greedy() {}

    // >>> Greedy.intervals
    /** Máximo de intervalos sem sobreposição: ordenar pelo FIM e escolher o que acaba primeiro. */
    public static int maxNonOverlapping(int[][] iv) {
        int[][] s = iv.clone();
        Arrays.sort(s, Comparator.comparingInt(x -> x[1]));
        int count = 0, end = Integer.MIN_VALUE;
        for (int[] x : s) if (x[0] >= end) { count++; end = x[1]; }
        return count;
    }
    // <<<

    // >>> Greedy.huffman
    /** Custo total de Huffman: juntar sempre os dois menores pesos (min-heap). O(n log n). */
    public static long huffmanCost(int[] freq) {
        PriorityQueue<Long> pq = new PriorityQueue<>();
        for (int f : freq) pq.add((long) f);
        long cost = 0;
        while (pq.size() > 1) {
            long m = pq.poll() + pq.poll();
            cost += m;                                            // cada fusão soma um bit a todos os símbolos abaixo
            pq.add(m);
        }
        return cost;
    }
    // <<<

    // >>> Greedy.jump
    /** Alcançar o fim saltando até a[i]: guardar o alcance máximo. O(n). */
    public static boolean canJump(int[] a) {
        int reach = 0;
        for (int i = 0; i < a.length; i++) {
            if (i > reach) return false;                          // buraco inalcançável
            reach = Math.max(reach, i + a[i]);
        }
        return true;
    }
    // <<<
}
