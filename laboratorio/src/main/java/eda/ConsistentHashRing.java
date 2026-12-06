package eda;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;

public final class ConsistentHashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    private final int vnodes;

    public ConsistentHashRing(int vnodes) { this.vnodes = vnodes; }

    private static int hash(String s) {
        int h = 0x811c9dc5;
        for (byte b : s.getBytes(StandardCharsets.UTF_8)) { h ^= (b & 0xff); h *= 16777619; }
        h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35; h ^= h >>> 16; // mistura final
        return h;
    }

    // >>> ConsistentHashRing.core
    public void addNode(String node) {
        for (int v = 0; v < vnodes; v++) ring.put(hash(node + "#" + v), node);
    }
    public void removeNode(String node) {
        for (int v = 0; v < vnodes; v++) ring.remove(hash(node + "#" + v));
    }
    public String nodeFor(String key) {
        if (ring.isEmpty()) throw new IllegalStateException("anel vazio");
        Map.Entry<Integer, String> e = ring.ceilingEntry(hash(key)); // primeiro vnode no sentido horário
        return (e != null ? e : ring.firstEntry()).getValue();        // dá a volta ao anel
    }
    // <<<
}
