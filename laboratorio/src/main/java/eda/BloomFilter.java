package eda;

import java.nio.charset.StandardCharsets;
import java.util.BitSet;

public final class BloomFilter {
    private final BitSet bits;
    private final int m, k;

    /** Dimensiona para n elementos esperados e taxa de falsos positivos p. */
    public BloomFilter(int expected, double fpp) {
        this.m = (int) Math.ceil(-expected * Math.log(fpp) / (Math.log(2) * Math.log(2)));
        this.k = Math.max(1, (int) Math.round((double) m / expected * Math.log(2)));
        this.bits = new BitSet(m);
    }

    private static int fnv(byte[] d, int seed) {
        int h = seed;
        for (byte b : d) { h ^= (b & 0xff); h *= 16777619; }
        h ^= h >>> 15; h *= 0x2c1b3c6d; h ^= h >>> 12;   // avalanche final
        return h;
    }

    // >>> BloomFilter.core
    public void add(String s) {
        byte[] d = s.getBytes(StandardCharsets.UTF_8);
        int h1 = fnv(d, 0x811c9dc5), h2 = fnv(d, 0x01000193) | 1;   // h2 ímpar
        for (int i = 0; i < k; i++) bits.set(Math.floorMod(h1 + i * h2, m)); // double hashing (Kirsch–Mitzenmacher)
    }
    public boolean mightContain(String s) {
        byte[] d = s.getBytes(StandardCharsets.UTF_8);
        int h1 = fnv(d, 0x811c9dc5), h2 = fnv(d, 0x01000193) | 1;
        for (int i = 0; i < k; i++) if (!bits.get(Math.floorMod(h1 + i * h2, m))) return false;
        return true; // possivelmente presente
    }
    // <<<
    public int bitCount() { return m; }
    public int hashes() { return k; }
}
