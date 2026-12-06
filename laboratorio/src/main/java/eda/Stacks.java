package eda;

import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public final class Stacks {
    private Stacks() {}

    // >>> Stacks.isValid
    public static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>(); // ArrayDeque, não Stack (legado, sincronizado)
        for (char c : s.toCharArray()) {
            switch (c) {
                case '(' -> st.push(')');
                case '[' -> st.push(']');
                case '{' -> st.push('}');
                default -> { if (st.isEmpty() || st.pop() != c) return false; }
            }
        }
        return st.isEmpty();
    }
    // <<<

    // >>> Stacks.nextGreater
    /** Para cada i, índice do próximo elemento maior à direita (ou -1). Pilha monótona: O(n). */
    public static int[] nextGreater(int[] a) {
        int[] res = new int[a.length];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>(); // índices com valores decrescentes
        for (int i = 0; i < a.length; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = i;
            st.push(i);
        }
        return res;
    }
    // <<<

    // >>> Stacks.MinStack
    public static final class MinStack {
        private final Deque<int[]> st = new ArrayDeque<>(); // {valor, mínimo até aqui}
        public void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }
        public int pop() { return st.pop()[0]; }
        public int min() { return st.peek()[1]; } // O(1)
    }
    // <<<

    // >>> Stacks.largestRectangle
    /** Maior rectângulo num histograma. Pilha monótona crescente de índices: O(n). */
    public static int largestRectangle(int[] h) {
        Deque<Integer> st = new ArrayDeque<>();
        int best = 0;
        for (int i = 0; i <= h.length; i++) {
            int cur = (i == h.length) ? 0 : h[i];            // sentinela final força o esvaziamento
            while (!st.isEmpty() && h[st.peek()] >= cur) {
                int height = h[st.pop()];
                int left = st.isEmpty() ? -1 : st.peek();    // primeira barra à esquerda mais baixa
                best = Math.max(best, height * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
    // <<<
}
