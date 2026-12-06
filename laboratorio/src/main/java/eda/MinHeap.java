package eda;

import java.util.Arrays;
import java.util.NoSuchElementException;

/** Min-heap binário sobre int[]; pai de i = (i-1)/2, filhos 2i+1 e 2i+2. */
public final class MinHeap {
    private int[] a = new int[16];
    private int n;

    // >>> MinHeap.offer
    public void offer(int x) {
        if (n == a.length) a = Arrays.copyOf(a, n * 2);
        a[n] = x;
        siftUp(n++);
    }
    private void siftUp(int i) {
        while (i > 0) {
            int p = (i - 1) >>> 1;
            if (a[p] <= a[i]) break;
            swap(p, i);
            i = p;
        }
    }
    // <<<

    // >>> MinHeap.poll
    public int poll() {
        if (n == 0) throw new NoSuchElementException();
        int min = a[0];
        a[0] = a[--n];          // último para a raiz
        siftDown(0);
        return min;
    }
    private void siftDown(int i) {
        for (;;) {
            int l = 2 * i + 1, r = l + 1, s = i;
            if (l < n && a[l] < a[s]) s = l;
            if (r < n && a[r] < a[s]) s = r;
            if (s == i) return;
            swap(i, s);
            i = s;
        }
    }
    // <<<

    public int peek() { if (n == 0) throw new NoSuchElementException(); return a[0]; }
    public int size() { return n; }
    private void swap(int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}
