package eda;

/** HyperLogLog (Flajolet et al., 2007): cardinalidade aproximada com m = 2^p registos de 1 byte. */
public final class HyperLogLog {
    private final int p, m;
    private final byte[] reg;

    public HyperLogLog(int p) {
        if (p < 4 || p > 16) throw new IllegalArgumentException("p em [4,16]");
        this.p = p; this.m = 1 << p; this.reg = new byte[m];
    }

    private static long mix(long z) { // splitmix64: boa difusão de bits
        z += 0x9E3779B97F4A7C15L;
        z = (z ^ (z >>> 30)) * 0xBF58476D1CE4E5B9L;
        z = (z ^ (z >>> 27)) * 0x94D049BB133111EBL;
        return z ^ (z >>> 31);
    }

    // >>> HyperLogLog.core
    public void add(long item) {
        long h = mix(item);
        int idx = (int) (h >>> (64 - p));                         // p bits altos escolhem o registo
        long rest = h << p;                                        // bits restantes alinhados à esquerda
        int rank = Long.numberOfLeadingZeros(rest | (1L << (p - 1))) + 1; // posição do primeiro 1
        if (rank > reg[idx]) reg[idx] = (byte) rank;
    }
    public double estimate() {
        double alpha = m == 16 ? 0.673 : m == 32 ? 0.697 : m == 64 ? 0.709 : 0.7213 / (1 + 1.079 / m);
        double sum = 0; int zeros = 0;
        for (byte r : reg) { sum += Math.pow(2, -r); if (r == 0) zeros++; }
        double e = alpha * m * (double) m / sum;
        if (e <= 2.5 * m && zeros > 0) return m * Math.log((double) m / zeros); // contagem linear para n pequeno
        return e;
    }
    // <<<
    public double standardError() { return 1.04 / Math.sqrt(m); }
}
