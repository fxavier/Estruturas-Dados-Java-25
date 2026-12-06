package eda;

import java.util.Arrays;

public final class Dp {
    private Dp() {}

    // >>> Dp.knapsack
    /** Mochila 0/1 com 1 dimensão: percorrer a capacidade de trás para a frente. */
    public static int knapsack(int[] w, int[] v, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < w.length; i++)
            for (int c = cap; c >= w[i]; c--)               // para trás: cada item usado no máximo uma vez
                dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
        return dp[cap];
    }
    // <<<

    // >>> Dp.coinChange
    /** Menor número de moedas para o montante; -1 se impossível. */
    public static int coinChange(int[] coins, int amount) {
        int INF = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        return dp[amount] >= INF ? -1 : dp[amount];
    }
    // <<<

    // >>> Dp.lcs
    public static int lcs(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                        ? dp[i - 1][j - 1] + 1
                        : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[a.length()][b.length()];
    }
    // <<<

    // >>> Dp.editDistance
    public static int editDistance(String a, String b) {
        int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) prev[j] = j;           // apagar/inserir tudo
        for (int i = 1; i <= a.length(); i++) {
            cur[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int sub = prev[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1);
                cur[j] = Math.min(sub, Math.min(prev[j] + 1, cur[j - 1] + 1));
            }
            int[] t = prev; prev = cur; cur = t;                     // duas linhas bastam: O(min) espaço
        }
        return prev[b.length()];
    }
    // <<<

    // >>> Dp.lis
    /** Maior subsequência crescente em O(n log n): tails[k] = menor cauda de uma LIS de tamanho k+1. */
    public static int lis(int[] a) {
        int[] tails = new int[a.length];
        int size = 0;
        for (int x : a) {
            int i = Arrays.binarySearch(tails, 0, size, x);
            if (i < 0) i = -(i + 1);                        // ponto de inserção
            tails[i] = x;
            if (i == size) size++;
        }
        return size;
    }
    // <<<
}
