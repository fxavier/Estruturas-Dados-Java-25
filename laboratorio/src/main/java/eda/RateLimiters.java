package eda;

import java.util.function.LongSupplier;

public final class RateLimiters {
    private RateLimiters() {}

    // >>> RateLimiters.tokenBucket
    /** Token bucket: permite rajadas até `capacity` e depois ritmo médio `refillPerSec`. Relógio injectado (testável). */
    public static final class TokenBucket {
        private final double capacity, refillPerNano;
        private final LongSupplier nanos;
        private double tokens;
        private long last;
        public TokenBucket(double capacity, double refillPerSec, LongSupplier nanos) {
            this.capacity = capacity; this.refillPerNano = refillPerSec / 1e9; this.nanos = nanos;
            this.tokens = capacity; this.last = nanos.getAsLong();
        }
        public synchronized boolean tryAcquire() {
            long now = nanos.getAsLong();
            tokens = Math.min(capacity, tokens + (now - last) * refillPerNano);   // reabastecer em lazy, sem thread
            last = now;
            if (tokens < 1) return false;
            tokens -= 1;
            return true;
        }
    }
    // <<<

    // >>> RateLimiters.slidingWindow
    /** Janela deslizante aproximada: pondera a janela anterior pela fracção que ainda se sobrepõe. O(1) memória. */
    public static final class SlidingWindowCounter {
        private final int limit;
        private final long windowMs;
        private final LongSupplier millis;
        private long windowStart, prev, cur;
        public SlidingWindowCounter(int limit, long windowMs, LongSupplier millis) {
            this.limit = limit; this.windowMs = windowMs; this.millis = millis;
            this.windowStart = millis.getAsLong() / windowMs * windowMs;
        }
        public synchronized boolean tryAcquire() {
            long now = millis.getAsLong(), start = now / windowMs * windowMs;
            if (start != windowStart) {                                            // avançou de janela
                prev = (start - windowStart == windowMs) ? cur : 0;                // saltou 2+ janelas: anterior vazia
                cur = 0; windowStart = start;
            }
            double overlap = 1.0 - (double) (now - windowStart) / windowMs;        // fracção da janela anterior ainda visível
            if (prev * overlap + cur + 1 > limit) return false;
            cur++;
            return true;
        }
    }
    // <<<
}
