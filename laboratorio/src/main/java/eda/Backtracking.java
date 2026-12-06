package eda;

import java.util.ArrayList;
import java.util.List;

public final class Backtracking {
    private Backtracking() {}

    // >>> Backtracking.nQueens
    /** Nº de soluções das N rainhas. Colunas e diagonais em arrays de booleanos: poda O(1). */
    public static int nQueens(int n) { return place(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]); }
    private static int place(int row, int n, boolean[] col, boolean[] d1, boolean[] d2) {
        if (row == n) return 1;
        int count = 0;
        for (int c = 0; c < n; c++) {
            if (col[c] || d1[row + c] || d2[row - c + n]) continue; // ataque: podar este ramo
            col[c] = d1[row + c] = d2[row - c + n] = true;          // escolher
            count += place(row + 1, n, col, d1, d2);                // explorar
            col[c] = d1[row + c] = d2[row - c + n] = false;         // desfazer
        }
        return count;
    }
    // <<<

    // >>> Backtracking.combinationSum
    /** Combinações (com repetição) que somam alvo. Ordenar permite parar cedo; índice evita permutações repetidas. */
    public static List<List<Integer>> combinationSum(int[] cand, int target) {
        int[] c = cand.clone();
        java.util.Arrays.sort(c);
        List<List<Integer>> out = new ArrayList<>();
        dfs(c, 0, target, new ArrayList<>(), out);
        return out;
    }
    private static void dfs(int[] c, int start, int left, List<Integer> cur, List<List<Integer>> out) {
        if (left == 0) { out.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < c.length && c[i] <= left; i++) {   // c[i] > left: todos os seguintes também (ordenado)
            cur.add(c[i]);
            dfs(c, i, left - c[i], cur, out);                      // i (não i+1): pode repetir o mesmo valor
            cur.remove(cur.size() - 1);
        }
    }
    // <<<
}
