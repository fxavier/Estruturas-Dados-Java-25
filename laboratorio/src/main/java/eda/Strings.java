package eda;

public final class Strings {
    private Strings() {}

    // >>> Strings.kmp
    /** Tabela de prefixo (failure function): pi[i] = maior borda própria de p[0..i]. */
    static int[] prefixTable(String p) {
        int[] pi = new int[p.length()];
        for (int i = 1, k = 0; i < p.length(); i++) {
            while (k > 0 && p.charAt(i) != p.charAt(k)) k = pi[k - 1];   // recuar na borda anterior
            if (p.charAt(i) == p.charAt(k)) k++;
            pi[i] = k;
        }
        return pi;
    }
    /** KMP: primeira ocorrência de pat em text, ou -1. O(n + m): o texto nunca recua. */
    public static int indexOfKmp(String text, String pat) {
        if (pat.isEmpty()) return 0;
        int[] pi = prefixTable(pat);
        for (int i = 0, k = 0; i < text.length(); i++) {
            while (k > 0 && text.charAt(i) != pat.charAt(k)) k = pi[k - 1];
            if (text.charAt(i) == pat.charAt(k)) k++;
            if (k == pat.length()) return i - k + 1;
        }
        return -1;
    }
    // <<<

    // >>> Strings.rabinKarp
    /** Rabin-Karp com hash rolante; confirma por comparação (hash igual não implica texto igual). */
    public static int indexOfRabinKarp(String text, String pat) {
        int n = text.length(), m = pat.length();
        if (m == 0) return 0;
        if (m > n) return -1;
        final long MOD = 1_000_000_007L, B = 257;
        long pow = 1, hp = 0, ht = 0;
        for (int i = 0; i < m; i++) {
            if (i > 0) pow = pow * B % MOD;                      // B^(m-1)
            hp = (hp * B + pat.charAt(i)) % MOD;
            ht = (ht * B + text.charAt(i)) % MOD;
        }
        for (int i = 0; ; i++) {
            if (hp == ht && text.regionMatches(i, pat, 0, m)) return i;
            if (i + m >= n) return -1;
            ht = ((ht - text.charAt(i) * pow % MOD + MOD) * B + text.charAt(i + m)) % MOD; // janela desliza
        }
    }
    // <<<

    // >>> Strings.longestPalindrome
    /** Maior substring palíndroma: expandir a partir de cada centro (2n-1 centros). O(n²). */
    public static String longestPalindrome(String s) {
        int start = 0, len = 0;
        for (int c = 0; c < s.length(); c++) {
            for (int w = 0; w < 2; w++) {                        // w=0: centro ímpar; w=1: centro par
                int l = c, r = c + w;
                while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
                if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
            }
        }
        return s.substring(start, start + len);
    }
    // <<<
}
