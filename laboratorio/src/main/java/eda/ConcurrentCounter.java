package eda;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.LongAdder;

public final class ConcurrentCounter {
    private ConcurrentCounter() {}

    // >>> ConcurrentCounter.count
    /** Contagem concorrente por chave com ConcurrentHashMap + LongAdder, em threads virtuais. */
    public static Map<String, Long> count(List<List<String>> batches) throws InterruptedException {
        ConcurrentHashMap<String, LongAdder> counts = new ConcurrentHashMap<>();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {       // Java 21+: threads virtuais
            for (List<String> batch : batches)
                pool.submit(() -> {
                    for (String k : batch) counts.computeIfAbsent(k, x -> new LongAdder()).increment();
                });
        }                                                                      // close() espera pelas tarefas
        Map<String, Long> out = new java.util.TreeMap<>();
        counts.forEach((k, v) -> out.put(k, v.sum()));
        return out;
    }
    // <<<
}
