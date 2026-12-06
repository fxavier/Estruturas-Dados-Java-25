package eda;

import java.util.HashMap;
import java.util.Map;

public final class Sketches {
    private Sketches() {}

    // >>> Sketches.countMin
    /** Count-Min Sketch: estimativa de frequência com sobrestimação limitada, nunca subestima. */
    public static final class CountMin {
        private final int w, d;
        private final long[][] t;
        public CountMin(double epsilon, double delta) {
            this.w = (int) Math.ceil(Math.E / epsilon);               // erro <= epsilon·N
            this.d = (int) Math.ceil(Math.log(1 / delta));            // com probabilidade >= 1 - delta
            this.t = new long[d][w];
        }
        private int idx(String s, int row) {
            long h = s.hashCode() * 0x9E3779B97F4A7C15L + row * 0xC2B2AE3D27D4EB4FL;
            h ^= h >>> 33; h *= 0xFF51AFD7ED558CCDL; h ^= h >>> 33;
            return (int) Long.remainderUnsigned(h, w);
        }
        public void add(String s) { for (int r = 0; r < d; r++) t[r][idx(s, r)]++; }
        public long estimate(String s) {
            long m = Long.MAX_VALUE;
            for (int r = 0; r < d; r++) m = Math.min(m, t[r][idx(s, r)]);  // o mínimo sofre menos colisões
            return m;
        }
    }
    // <<<

    // >>> Sketches.misraGries
    /** Misra-Gries: com k-1 contadores, todo o elemento com frequência > n/k fica garantidamente nos candidatos. */
    public static Map<String, Integer> misraGries(Iterable<String> stream, int k) {
        Map<String, Integer> c = new HashMap<>();
        for (String x : stream) {
            if (c.containsKey(x)) c.merge(x, 1, Integer::sum);
            else if (c.size() < k - 1) c.put(x, 1);
            else {                                                    // sem espaço: decrementar todos
                c.replaceAll((key, v) -> v - 1);
                c.values().removeIf(v -> v == 0);
            }
        }
        return c;
    }
    // <<<
}
