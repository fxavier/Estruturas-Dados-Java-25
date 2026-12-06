package eda;

import java.util.ArrayList;
import java.util.List;

public final class Bits {
    private Bits() {}

    // >>> Bits.basics
    public static boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; } // n&(n-1) apaga o bit mais baixo a 1

    /** Todos os elementos aparecem 2 vezes menos um: XOR cancela os pares (a^a=0, a^0=a). */
    public static int singleNumber(int[] a) {
        int x = 0;
        for (int v : a) x ^= v;
        return x;
    }
    /** Número em falta em 0..n: XOR de índices e valores. Evita overflow da soma. */
    public static int missingNumber(int[] a) {
        int x = a.length;
        for (int i = 0; i < a.length; i++) x ^= i ^ a[i];
        return x;
    }
    /** bits[i] = nº de bits a 1 em i, por DP: bits[i] = bits[i >> 1] + (i & 1). */
    public static int[] countBits(int n) {
        int[] bits = new int[n + 1];
        for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
        return bits;
    }
    // <<<

    // >>> Bits.subsets
    /** Todos os subconjuntos por máscara: cada máscara de 0 a 2^n-1 é um subconjunto. n <= 20 na prática. */
    public static List<List<Integer>> subsets(int[] a) {
        List<List<Integer>> out = new ArrayList<>();
        for (int mask = 0; mask < (1 << a.length); mask++) {
            List<Integer> s = new ArrayList<>();
            for (int i = 0; i < a.length; i++) if ((mask >> i & 1) == 1) s.add(a[i]);
            out.add(s);
        }
        return out;
    }
    // <<<
}
