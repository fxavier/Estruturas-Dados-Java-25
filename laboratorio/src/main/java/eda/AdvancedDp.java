package eda;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.HashSet;

public final class AdvancedDp {
    private AdvancedDp() {}

    // >>> AdvancedDp.rob
    /** Não escolher elementos adjacentes (house robber): só preciso dos dois estados anteriores. O(n), O(1). */
    public static int rob(int[] a) {
        int take = 0, skip = 0;
        for (int x : a) {
            int newTake = skip + x;                                // levar x: o anterior não pode ter sido levado
            skip = Math.max(skip, take);
            take = newTake;
        }
        return Math.max(take, skip);
    }
    // <<<

    // >>> AdvancedDp.uniquePaths
    /** Caminhos numa grelha com obstáculos (1 = bloqueado), movendo só para a direita/baixo. */
    public static long uniquePaths(int[][] g) {
        int cols = g[0].length;
        long[] dp = new long[cols];
        dp[0] = g[0][0] == 1 ? 0 : 1;
        for (int[] row : g)
            for (int c = 0; c < cols; c++) {
                if (row[c] == 1) dp[c] = 0;
                else if (c > 0) dp[c] += dp[c - 1];                // dp[c] (cima) + dp[c-1] (esquerda)
            }
        return dp[cols - 1];
    }
    // <<<

    // >>> AdvancedDp.canPartition
    /** Partir em dois subconjuntos de soma igual = subset-sum até total/2. */
    public static boolean canPartition(int[] a) {
        int total = Arrays.stream(a).sum();
        if ((total & 1) == 1) return false;
        boolean[] dp = new boolean[total / 2 + 1];
        dp[0] = true;
        for (int x : a)
            for (int s = dp.length - 1; s >= x; s--) dp[s] |= dp[s - x];   // de trás para a frente: 0/1
        return dp[total / 2];
    }
    // <<<

    // >>> AdvancedDp.wordBreak
    /** dp[i] = o prefixo de tamanho i pode ser segmentado em palavras do dicionário. */
    public static boolean wordBreak(String s, List<String> dict) {
        Set<String> words = new HashSet<>(dict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i; j++)
                if (dp[j] && words.contains(s.substring(j, i))) { dp[i] = true; break; }
        return dp[s.length()];
    }
    // <<<

    // >>> AdvancedDp.tsp
    /** Caixeiro-viajante exacto (Held-Karp): dp[máscara][último]. O(2^n · n²), n <= ~20. */
    public static int tsp(int[][] d) {
        int n = d.length, FULL = 1 << n, INF = Integer.MAX_VALUE / 2;
        int[][] dp = new int[FULL][n];
        for (int[] r : dp) Arrays.fill(r, INF);
        dp[1][0] = 0;                                              // começa na cidade 0 com {0} visitado
        for (int mask = 1; mask < FULL; mask++)
            for (int last = 0; last < n; last++) {
                if (dp[mask][last] >= INF || (mask >> last & 1) == 0) continue;
                for (int nxt = 0; nxt < n; nxt++) {
                    if ((mask >> nxt & 1) == 1) continue;
                    int nm = mask | 1 << nxt;
                    dp[nm][nxt] = Math.min(dp[nm][nxt], dp[mask][last] + d[last][nxt]);
                }
            }
        int best = INF;
        for (int last = 1; last < n; last++) best = Math.min(best, dp[FULL - 1][last] + d[last][0]);
        return n == 1 ? 0 : best;
    }
    // <<<
}
