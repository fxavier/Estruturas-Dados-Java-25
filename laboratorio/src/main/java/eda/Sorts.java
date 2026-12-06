package eda;

import java.util.Arrays;

public final class Sorts {
    private Sorts() {}

    // >>> Sorts.mergeSort
    /** Merge sort estável: O(n log n) sempre, O(n) espaço. */
    public static void mergeSort(int[] a) { sort(a, new int[a.length], 0, a.length - 1); }
    private static void sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + ((hi - lo) >>> 1);          // evita overflow de (lo+hi)/2
        sort(a, tmp, lo, mid); sort(a, tmp, mid + 1, hi);
        System.arraycopy(a, lo, tmp, lo, hi - lo + 1);
        int i = lo, j = mid + 1;
        for (int k = lo; k <= hi; k++) {
            if (i > mid) a[k] = tmp[j++];
            else if (j > hi) a[k] = tmp[i++];
            else a[k] = tmp[i] <= tmp[j] ? tmp[i++] : tmp[j++];   // <= => estável
        }
    }
    // <<<

    // >>> Sorts.quickselect
    /** k-ésimo menor (k a partir de 0) em O(n) esperado. */
    public static int quickselect(int[] a, int k) {
        int[] b = a.clone();
        int lo = 0, hi = b.length - 1;
        var rnd = java.util.concurrent.ThreadLocalRandom.current();
        while (lo < hi) {
            int p = b[lo + rnd.nextInt(hi - lo + 1)];   // pivô aleatório evita o pior caso previsível
            int i = lo, j = hi;
            while (i <= j) {
                while (b[i] < p) i++;
                while (b[j] > p) j--;
                if (i <= j) { int t = b[i]; b[i] = b[j]; b[j] = t; i++; j--; }
            }
            if (k <= j) hi = j; else if (k >= i) lo = i; else return b[k];
        }
        return b[k];
    }
    // <<<

    // >>> Sorts.binarySearch
    /** Primeira posição com a[i] >= x (lower bound). Base de todas as variantes. */
    public static int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;                   // intervalo [lo, hi)
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    // <<<

    public static boolean isSorted(int[] a) { return Arrays.equals(a, Arrays.stream(a).sorted().toArray()); }

    // >>> Sorts.minCapacity
    /** Pesquisa binária na resposta: menor capacidade que entrega tudo em `days` dias. */
    public static int minCapacity(int[] w, int days) {
        int lo = 0, hi = 0;
        for (int x : w) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (daysNeeded(w, mid) <= days) hi = mid;   // funciona: tentar menor
            else lo = mid + 1;
        }
        return lo;
    }
    private static int daysNeeded(int[] w, int cap) {
        int days = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { days++; load = 0; }
            load += x;
        }
        return days;
    }
    // <<<
}
